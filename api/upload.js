import supabase from './db-client.js';
import { randomUUID } from 'node:crypto';
import { requireAdmin, fail } from '../server/access.js';

function detect(data) {
  if (data.subarray(0, 5).toString('ascii') === '%PDF-') return ['application/pdf', 'pdf'];
  if (data.subarray(0, 3).toString('hex') === 'ffd8ff') return ['image/jpeg', 'jpg'];
  if (data.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return ['image/png', 'png'];
  if (data.subarray(0, 4).toString('ascii') === 'RIFF' && data.subarray(8, 12).toString('ascii') === 'WEBP') return ['image/webp', 'webp'];
  return [];
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (!(await requireAdmin(req, res, supabase))) return;
    const { fileBase64, contentType, kind } = req.body || {};
    if (!['image', 'resume'].includes(kind) || typeof fileBase64 !== 'string' || fileBase64.length > 4000000) return res.status(400).json({ error: 'Choose a file smaller than 3 MB.' });
    const bytes = Buffer.from(fileBase64, 'base64');
    const [mime, extension] = detect(bytes);
    if (!mime || mime !== contentType || (kind === 'resume') !== (extension === 'pdf')) return res.status(400).json({ error: 'Use a valid PDF for a resume or a JPG, PNG or WebP for an image.' });
    const path = `${kind}/${randomUUID()}.${extension}`;
    const bucket = supabase.storage.from('portfolio-assets');
    const { error } = await bucket.upload(path, bytes, { contentType: mime, upsert: false, cacheControl: '3600' });
    if (error) throw error;
    const { data } = bucket.getPublicUrl(path);
    return res.status(201).json({ url: data.publicUrl });
  } catch (err) { return fail(res, err); }
}
