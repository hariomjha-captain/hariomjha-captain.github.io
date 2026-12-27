import supabase from './db-client.js';
import { createHash } from 'node:crypto';
import { identity, fail } from '../server/access.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    const account = await identity(req, supabase);
    if (!account) return res.status(401).json({ error: 'Please sign in again.' });
    if (req.method === 'GET') return res.status(200).json({ role: account.role });
    if (req.method === 'POST') {
      const code = req.body?.code;
      if (account.role === 'admin') return res.status(200).json({ role: account.role });
      if (typeof code !== 'string' || code.length < 20 || code.length > 128) return res.status(400).json({ error: 'Enter your full invitation code.' });
      const digest = createHash('sha256').update(code.trim()).digest('hex');
      const { data, error } = await supabase.from('portfolio_access').update({ user_id: account.id, invite_digest: null })
        .eq('invite_digest', digest).eq('role', 'admin').is('user_id', null).select('role').maybeSingle();
      if (error) throw error;
      if (!data) return res.status(403).json({ error: 'This invitation is not valid or has already been used.' });
      return res.status(200).json({ role: data.role });
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { return fail(res, err); }
}
