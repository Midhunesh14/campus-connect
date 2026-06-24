import express from 'express';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { supabaseAdmin } from '../lib/supabase.js';

const router = express.Router();

// GET /api/profiles/:userId — public profile view
router.get('/:userId', optionalAuth, async (req, res) => {
  const { userId } = req.params;

  const { data: profile, error } = await supabaseAdmin
    .from('profiles')
    .select(`
      *,
      user_skills ( skill_tags ( id, name, category ) ),
      projects!projects_creator_id_fkey (
        id, title, description, category, status, created_at,
        project_skills ( skill_tags ( name ) )
      ),
      team_members (
        projects ( id, title, status )
      )
    `)
    .eq('id', userId)
    .single();

  if (error || !profile) {
    return res.status(404).json({ error: 'Profile not found.' });
  }

  res.json({ profile });
});

// GET /api/profiles — browse/search students
router.get('/', optionalAuth, async (req, res) => {
  const { skill, college, year, q, page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  let query = supabaseAdmin
    .from('profiles')
    .select(`
      id, name, college, branch, year, bio, avatar_url,
      user_skills ( skill_tags ( id, name ) )
    `, { count: 'exact' })
    .range(offset, offset + limit - 1);

  if (college) query = query.ilike('college', `%${college}%`);
  if (year) query = query.eq('year', year);
  if (q) query = query.or(`name.ilike.%${q}%,bio.ilike.%${q}%`);

  const { data: profiles, error, count } = await query;
  if (error) return res.status(500).json({ error: error.message });

  // Filter by skill tag if provided
  let filtered = profiles;
  if (skill) {
    filtered = profiles.filter(p =>
      p.user_skills?.some(us =>
        us.skill_tags?.name?.toLowerCase().includes(skill.toLowerCase())
      )
    );
  }

  res.json({ profiles: filtered, total: count, page: Number(page), limit: Number(limit) });
});

// PUT /api/profiles/me — update own profile
router.put('/me', requireAuth, async (req, res) => {
  const { name, college, branch, year, bio, github_url, linkedin_url, portfolio_url, skills } = req.body;
  const userId = req.user.id;

  // Upsert profile
  const { error: profileError } = await supabaseAdmin
    .from('profiles')
    .upsert({
      id: userId,
      name, college, branch, year, bio,
      github_url, linkedin_url, portfolio_url,
      updated_at: new Date().toISOString()
    });

  if (profileError) return res.status(500).json({ error: profileError.message });

  // Update skills if provided
  if (Array.isArray(skills)) {
    // Remove existing skills
    await supabaseAdmin.from('user_skills').delete().eq('user_id', userId);

    if (skills.length > 0) {
      // Upsert skill tags and get IDs
      const skillRows = await Promise.all(skills.map(async (skillName) => {
        const { data } = await supabaseAdmin
          .from('skill_tags')
          .upsert({ name: skillName.trim() }, { onConflict: 'name' })
          .select('id')
          .single();
        return data?.id;
      }));

      const validSkills = skillRows.filter(Boolean).map(skillId => ({
        user_id: userId,
        skill_id: skillId
      }));

      if (validSkills.length > 0) {
        await supabaseAdmin.from('user_skills').insert(validSkills);
      }
    }
  }

  res.json({ message: 'Profile updated successfully.' });
});

// GET /api/profiles/me — get own full profile
router.get('/me/data', requireAuth, async (req, res) => {
  const { data: profile, error } = await supabaseAdmin
    .from('profiles')
    .select(`
      *,
      user_skills ( skill_tags ( id, name, category ) )
    `)
    .eq('id', req.user.id)
    .single();

  if (error) return res.status(404).json({ error: 'Profile not found. Please complete your setup.' });
  res.json({ profile });
});

export default router;