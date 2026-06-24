import { getUserFromRequest } from '../lib/supabase.js';

export async function requireAuth(req, res, next) {
  const user = await getUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized. Please sign in.' });
  }
  req.user = user;
  next();
}

export async function optionalAuth(req, res, next) {
  const user = await getUserFromRequest(req);
  req.user = user || null;
  next();
}