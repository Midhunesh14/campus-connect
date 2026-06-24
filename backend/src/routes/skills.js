import express from 'express';
import { supabaseAdmin } from '../lib/supabase.js';

const router = express.Router();

// GET /api/skills — list all skill tags (for autocomplete)
router.get('/', async (req, res) => {
  const { q } = req.query;

  let query = supabaseAdmin
    .from('skill_tags')
    .select('id, name, category')
    .order('name');

  if (q) query = query.ilike('name', `%${q}%`);

  const { data: skills, error } = await query.limit(50);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ skills });
});

export default router;