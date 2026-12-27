import { z } from 'zod';
import { fail, requireAdmin } from './access.js';

const text = (size = 160) => z.string().trim().min(1, 'This field is required.').max(size);
const optional = (size = 160) => z.string().trim().max(size).default('');
const count = z.number().int().min(0).max(1000000000).nullable();
const web = (host, local = false) => z.string().trim().max(1800).refine(value => {
  if (!value) return true;
  if (local && /^\/(?:images|files)\/[a-z0-9_.-]+$/i.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && (!host || url.hostname === host || url.hostname.endsWith('.' + host));
  } catch { return false; }
}, 'Enter a valid HTTPS URL' + (host ? ' on ' + host : '') + '.');
const order = z.number().int().min(0).max(1000000).default(0);
export const profileSchema = z.object({
  name: text(80), tagline: text(240), location: text(80), intro: text(500), bio: text(2600),
  role_list: text(350).refine(value => value.split(',').every(t => t.trim().length > 0 && t.trim().length <= 42), 'Use comma-separated roles of up to 42 characters each.'), objective: text(700), philosophy: text(700), available: z.boolean(),
  headline_one: text(35), headline_two: text(35), headline_accent: text(35),
  portrait_url: web(null, true).refine(Boolean, 'A portrait is required.'), resume_url: web(null, true),
  github_user: z.string().trim().max(39).refine(v => !v || /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(v), 'Use a valid GitHub username, not a URL.'),
  instagram_url: web('instagram.com'), linkedin_url: web('linkedin.com'),
  email: z.union([z.literal(''), z.string().trim().max(254).email()]),
  projects_count: count, tech_count: count, years_count: count, contributions_count: count
}).partial();
export const schemas = {
  projects: z.object({ title: text(90), category: text(60), description: text(500), stack: optional(350), brief: text(4000), approach: text(5000), image_url: web(null, true).refine(Boolean, 'Upload a cover or paste an image URL.'), demo_url: web().default(''), github_url: web('github.com').default(''), concept: z.boolean().default(true), sort_order: order }),
  skills: z.object({ name: text(70), category: text(50), level: optional(45), sort_order: order }),
  journey: z.object({ title: text(160), kind: text(60), period: text(80), organisation: optional(150), description: text(2000), sort_order: order }),
  services: z.object({ title: text(100), icon: z.enum(['layers','monitor','server','sparkles','box','pen']), description: text(250), detail: text(2500), sort_order: order }),
  brands: z.object({
    name: text(90),
    category: text(80),
    description: text(600),
    theme: optional(80),
    logo_url: web(null, true).default(''),
    status: z.enum(['active', 'coming_soon', 'inactive']).default('coming_soon'),
    facebook_url: web().default(''),
    instagram_url: web().default(''),
    youtube_url: web().default(''),
    website_url: web().default(''),
    sort_order: order
  })
};

export async function allRows(client, resource) {
  const { data, error } = await client.from('portfolio_' + resource).select('*').order('sort_order', { ascending: true }).order('id', { ascending: true });
  if (error) throw error;
  return data;
}

export async function retireAsset(client, url) {
  if (!url) return;
  const bucket = client.storage.from('portfolio-assets');
  const prefix = bucket.getPublicUrl('x').data.publicUrl.slice(0, -1);
  if (!url.startsWith(prefix)) return;
  const path = url.slice(prefix.length);
  if (!/^(image|resume)\/[0-9a-f-]+\.(pdf|png|jpg|webp)$/.test(path)) return;
  const refs = await Promise.all([
    client.from('portfolio_projects').select('id').eq('image_url', url).limit(1),
    client.from('portfolio_profile').select('id').eq('resume_url', url).limit(1),
    client.from('portfolio_profile').select('id').eq('portrait_url', url).limit(1),
    client.from('portfolio_brands').select('id').eq('logo_url', url).limit(1).then(r => r, () => ({ data: [] }))
  ]);
  if (!refs.some(r => r.error || r.data?.length)) await bucket.remove([path]);
}

export async function collection(req, res, client, key) {
  try {
    if (req.method === 'GET') return res.status(200).json(await allRows(client, key));
    if (!(await requireAdmin(req, res, client))) return;
    const table = 'portfolio_' + key;
    if (req.method === 'POST') {
      const payload = schemas[key].parse(req.body);
      const { data, error } = await client.from(table).insert(payload).select('*').single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT' || req.method === 'DELETE') {
      const id = z.number().int().positive().parse(req.body?.id);
      const { data: old, error: lookup } = await client.from(table).select('*').eq('id', id).maybeSingle();
      if (lookup) throw lookup;
      if (!old) return res.status(404).json({ error: 'This item no longer exists.' });
      const query = req.method === 'DELETE' ? client.from(table).delete() : client.from(table).update(schemas[key].parse(req.body));
      const { data, error } = await query.eq('id', id).select('*').single();
      if (error) throw error;
      if (old.image_url && (req.method === 'DELETE' || old.image_url !== data.image_url)) await retireAsset(client, old.image_url).catch(() => {});
      if (old.logo_url && (req.method === 'DELETE' || old.logo_url !== data.logo_url)) await retireAsset(client, old.logo_url).catch(() => {});
      return res.status(200).json(req.method === 'DELETE' ? { ok: true } : data);
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { return fail(res, err); }
}
