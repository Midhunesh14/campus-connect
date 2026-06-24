import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { supabaseAdmin } from '../lib/supabase.js';

const router = express.Router();

// POST /api/applications — apply to join a project
router.post('/', requireAuth, async (req, res) => {
  const { project_id, message } = req.body;
  if (!project_id) return res.status(400).json({ error: 'project_id is required.' });

  // Check project exists and is open
  const { data: project } = await supabaseAdmin
    .from('projects')
    .select('id, status, creator_id, slots_total, slots_filled')
    .eq('id', project_id)
    .single();

  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (project.status !== 'Open') return res.status(400).json({ error: 'This project is no longer accepting applications.' });
  if (project.creator_id === req.user.id) return res.status(400).json({ error: 'You cannot apply to your own project.' });
  if (project.slots_filled >= project.slots_total) return res.status(400).json({ error: 'This project has no open slots.' });

  // Check for duplicate application
  const { data: existing } = await supabaseAdmin
    .from('applications')
    .select('id, status')
    .eq('project_id', project_id)
    .eq('applicant_id', req.user.id)
    .single();

  if (existing) return res.status(400).json({ error: `You already applied. Status: ${existing.status}.` });

  const { data: application, error } = await supabaseAdmin
    .from('applications')
    .insert({ project_id, applicant_id: req.user.id, message: message || '', status: 'pending' })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json({ application, message: 'Application submitted!' });
});

// GET /api/applications/project/:projectId — get all applicants (creator only)
router.get('/project/:projectId', requireAuth, async (req, res) => {
  const { projectId } = req.params;

  const { data: project } = await supabaseAdmin
    .from('projects')
    .select('creator_id')
    .eq('id', projectId)
    .single();

  if (!project || project.creator_id !== req.user.id) {
    return res.status(403).json({ error: 'Only the project creator can view applications.' });
  }

  const { data: applications, error } = await supabaseAdmin
    .from('applications')
    .select(`
      id, status, message, created_at,
      profiles!applications_applicant_id_fkey (
        id, name, avatar_url, college, branch, year,
        user_skills ( skill_tags ( id, name ) )
      )
    `)
    .eq('project_id', projectId)
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json({ applications });
});

// PATCH /api/applications/:id — approve or reject (creator only)
router.patch('/:id', requireAuth, async (req, res) => {
  const { status } = req.body; // 'approved' or 'rejected'
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: "Status must be 'approved' or 'rejected'." });
  }

  // Get application with project info
  const { data: application } = await supabaseAdmin
    .from('applications')
    .select('*, projects!inner ( creator_id, slots_total, slots_filled, id )')
    .eq('id', req.params.id)
    .single();

  if (!application) return res.status(404).json({ error: 'Application not found.' });
  if (application.projects.creator_id !== req.user.id) {
    return res.status(403).json({ error: 'Only the project creator can review applications.' });
  }

  // Update application status
  const { error } = await supabaseAdmin
    .from('applications')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', req.params.id);

  if (error) return res.status(500).json({ error: error.message });

  // If approved: add to team_members + increment slots_filled
  if (status === 'approved') {
    await supabaseAdmin.from('team_members').upsert({
      project_id: application.project_id,
      user_id: application.applicant_id,
      role: 'member'
    });

    await supabaseAdmin
      .from('projects')
      .update({ slots_filled: application.projects.slots_filled + 1 })
      .eq('id', application.project_id);
  }

  res.json({ message: `Application ${status}.` });
});

// GET /api/applications/mine — my applications
router.get('/mine', requireAuth, async (req, res) => {
  const { data: applications, error } = await supabaseAdmin
    .from('applications')
    .select(`
      id, status, message, created_at,
      projects ( id, title, category, status, creator_id,
        profiles!projects_creator_id_fkey ( name ) )
    `)
    .eq('applicant_id', req.user.id)
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json({ applications });
});

export default router;