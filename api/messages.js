import supabase from './db-client.js';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { requireAdmin, fail } from '../server/access.js';

const contact = z.object({
  name: z.string().trim().min(2).max(100), email: z.string().trim().max(254).email().toLowerCase(),
  subject: z.string().trim().min(3).max(160), message: z.string().trim().min(10).max(5000),
  website: z.literal('').default('')
});
const columns = 'id,name,email,subject,message,created_at,seen';
const table = 'portfolio_messages';
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    if (req.method === 'POST') {
      const { name, email, subject, message } = contact.parse(req.body);
      const ip = String(req.headers['x-real-ip'] || req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
      const fingerprint = createHash('sha256').update(`${new Date().toISOString().slice(0, 10)}:${ip}`).digest('hex');
      const since = new Date(Date.now() - 15 * 60 * 1000).toISOString();
      const [byNetwork, bySender] = await Promise.all([
        supabase.from(table).select('id', { head: true, count: 'exact' }).eq('fingerprint', fingerprint).gte('created_at', since),
        supabase.from(table).select('id', { head: true, count: 'exact' }).eq('email', email).gte('created_at', since)
      ]);
      if (byNetwork.error || bySender.error) throw byNetwork.error || bySender.error;
      if (byNetwork.count >= 7 || bySender.count >= 3) return res.status(429).json({ error: 'Too many messages. Please try again in 15 minutes.' });
      const { data, error } = await supabase.from(table).insert({ name, email, subject, message, fingerprint, seen: false }).select('id').single();
      if (error) throw error;
      return res.status(201).json({ id: data.id, destination: 'inbox', emailed: false });
    }
    if (req.method === 'GET' && req.query?.receipt) {
      const receipt = z.string().uuid().parse(req.query.receipt);
      const { data, error } = await supabase.from(table).select('id,created_at').eq('id', receipt).maybeSingle();
      if (error) throw error;
      if (!data) return res.status(404).json({ error: 'Could not verify this message.' });
      return res.status(200).json(data);
    }
    if (!(await requireAdmin(req, res, supabase))) return;
    if (req.method === 'GET') {
      const page = z.coerce.number().int().nonnegative().max(100000).parse(req.query?.page || 0);
      const [list, unread] = await Promise.all([
        supabase.from(table).select(columns, { count: 'exact' }).order('created_at', { ascending: false }).range(page * 20, page * 20 + 19),
        supabase.from(table).select('id', { head: true, count: 'exact' }).eq('seen', false)
      ]);
      if (list.error || unread.error) throw list.error || unread.error;
      return res.status(200).json({ messages: list.data, total: list.count, unread: unread.count });
    }
    if (req.method === 'PUT') {
      const { id, seen } = z.object({ id: z.string().uuid(), seen: z.boolean() }).parse(req.body);
      const { data, error } = await supabase.from(table).update({ seen }).eq('id', id).select(columns).single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const id = z.string().uuid().parse(req.body?.id);
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { return fail(res, err); }
}
