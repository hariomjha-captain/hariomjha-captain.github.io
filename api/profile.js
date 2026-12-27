import supabase from './db-client.js';
import { profileSchema, retireAsset } from '../server/resources.js';
import { fail, requireAdmin } from '../server/access.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    if (req.method !== 'GET' && req.method !== 'PUT') return res.status(405).json({ error: 'Method not allowed' });
    if (req.method === 'PUT' && !(await requireAdmin(req, res, supabase))) return;
    const { data: previous, error } = await supabase.from('portfolio_profile').select('*').eq('id', 1).single();
    if (error) throw error;
    if (req.method === 'GET') return res.status(200).json(previous);
    const changes = profileSchema.parse(req.body);
    if (!Object.keys(changes).length) return res.status(400).json({ error: 'No valid changes received.' });
    const { data, error: updateError } = await supabase.from('portfolio_profile').update(changes).eq('id', 1).select('*').single();
    if (updateError) throw updateError;
    for (const key of ['portrait_url', 'resume_url']) {
      if (data[key] !== previous[key]) await retireAsset(supabase, previous[key]).catch(() => {});
    }
    return res.status(200).json(data);
  } catch (err) { return fail(res, err); }
}
