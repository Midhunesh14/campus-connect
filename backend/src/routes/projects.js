import express from 'express';
import Joi from 'joi';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { supabaseAdmin } from '../lib/supabase.js';

const router = express.Router();

const projectSchema = Joi.object({
  title: Joi.string().min(3).max(120).required(),
  description: Joi.string().min(10).max(2000).required(),
  category: Joi.string().valid('Hackathon', 'Academic', 'Personal', 'Open Source').required(),
  slots_total: Joi.number().integer().min(1).max(20).required(),
  deadline: Joi.string().isoDate().allow(null, ''),
  github_url: Joi.string().uri().allow(null, ''),
  external_url: Joi.string().uri().allow(null, ''),
  skills: Joi.array().items(Joi.string()).min(1).required()
});

// GET /api/projects — browse/filter projects
router.get('/', optionalAuth, async (req, res) => {
  const { skill, category, status, q, page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  let query = supabaseAdmin
    .from('projects')
    .select(`
      *,
      profiles!projects_creator_id_fkey ( id, name, avatar_url, college ),
      project_skills ( skill_tags ( id, name ) ),
      team_members ( user_id )
    `, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (category) query = query.eq('category', category);
  if (status) query = query.eq('status', status);
  else query = query.eq('status', 'Open'); // default: show open projects
  if (q) query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`);

  const { data: projects, error, count } = await query;
  if (error) return res.status(500).json({ error: error.message });

  let filtered = projects;
  if (skill) {
    filtered = projects.filter(p =>
      p.project_skills?.some(ps =>
        ps.skill_tags?.name?.toLowerCase().includes(skill.toLowerCase())
      )
    );
  }

  res.json({ projects: filtered, total: count, page: Number(page), limit: Number(limit) });
});

// GET /api/projects/:id — single project detail
router.get('/:id', optionalAuth, async (req, res) => {
  const { data: project, error } = await supabaseAdmin
    .from('projects')
    .select(`
      *,
      profiles!projects_creator_id_fkey ( id, name, avatar_url, college, branch ),
      project_skills ( skill_tags ( id, name ) ),
      team_members (
        role,
        profiles ( id, name, avatar_url, college )
      )
    `)
    .eq('id', req.params.id)
    .single();

  if (error || !project) return res.status(404).json({ error: 'Project not found.' });

  // If logged in, attach application status
  let myApplication = null;
  if (req.user) {
    const { data } = await supabaseAdmin
      .from('applications')
      .select('id, status, message, created_at')
      .eq('project_id', req.params.id)
      .eq('applicant_id', req.user.id)
      .single();
    myApplication = data;
  }

  res.json({ project, myApplication });
});

// POST /api/projects — create project
router.post('/', requireAuth, async (req, res) => {
  const { error: validationError, value } = projectSchema.validate(req.body);
  if (validationError) return res.status(400).json({ error: validationError.details[0].message });

  const { skills, ...projectData } = value;

  const { data: project, error } = await supabaseAdmin
    .from('projects')
    .insert({
      ...projectData,
      creator_id: req.user.id,
      slots_filled: 0,
      status: 'Open'
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });

  // Add creator as owner in team_members
  await supabaseAdmin.from('team_members').insert({
    project_id: project.id,
    user_id: req.user.id,
    role: 'owner'
  });

  // Upsert skill tags
  const skillRows = await Promise.all(skills.map(async (skillName) => {
    const { data } = await supabaseAdmin
      .from('skill_tags')
      .upsert({ name: skillName.trim() }, { onConflict: 'name' })
      .select('id')
      .single();
    return data?.id;
  }));

  const projectSkills = skillRows.filter(Boolean).map(skillId => ({
    project_id: project.id,
    skill_id: skillId
  }));

  if (projectSkills.length > 0) {
    await supabaseAdmin.from('project_skills').insert(projectSkills);
  }

  res.status(201).json({ project, message: 'Project created successfully!' });
});

// PUT /api/projects/:id — update project (creator only)
router.put('/:id', requireAuth, async (req, res) => {
  const { id } = req.params;

  // Verify ownership
  const { data: existing } = await supabaseAdmin
    .from('projects')
    .select('creator_id')
    .eq('id', id)
    .single();

  if (!existing || existing.creator_id !== req.user.id) {
    return res.status(403).json({ error: 'Only the project creator can edit this project.' });
  }

  const { skills, ...updateData } = req.body;
  delete updateData.creator_id; // Prevent reassignment

  const { data: project, error } = await supabaseAdmin
    .from('projects')
    .update({ ...updateData, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });

  // Update skills if provided
  if (Array.isArray(skills)) {
    await supabaseAdmin.from('project_skills').delete().eq('project_id', id);
    const skillRows = await Promise.all(skills.map(async (skillName) => {
      const { data } = await supabaseAdmin
        .from('skill_tags')
        .upsert({ name: skillName.trim() }, { onConflict: 'name' })
        .select('id')
        .single();
      return data?.id;
    }));
    const projectSkills = skillRows.filter(Boolean).map(skillId => ({ project_id: id, skill_id: skillId }));
    if (projectSkills.length > 0) await supabaseAdmin.from('project_skills').insert(projectSkills);
  }

  res.json({ project, message: 'Project updated.' });
});

export default router;