import supabase from './db-client.js';
import { allRows } from '../server/resources.js';
import { fail } from '../server/access.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const [profile, projects, skills, journey, services, brands] = await Promise.all([
      supabase.from('portfolio_profile').select('*').eq('id', 1).single(),
      allRows(supabase, 'projects'), allRows(supabase, 'skills'), allRows(supabase, 'journey'), allRows(supabase, 'services'),
      allRows(supabase, 'brands').catch(() => [])
    ]);
    if (profile.error) throw profile.error;
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    return res.status(200).json({ profile: profile.data, projects, skills, journey, services, brands });
  } catch (err) { return fail(res, err); }
}
