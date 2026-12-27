import supabase from './db-client.js';
import { fail } from '../server/access.js';

let cached;
async function github(path) {
  const response = await fetch(`https://api.github.com/users/${path}`, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'HJ-Public-Portfolio' }, signal: AbortSignal.timeout(6500)
  });
  if (!response.ok) throw Object.assign(new Error('GitHub unavailable'), { status: response.status });
  return response.json();
}
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { data, error } = await supabase.from('portfolio_profile').select('github_user').eq('id', 1).single();
    if (error) throw error;
    const login = data.github_user;
    if (!login) return res.status(200).json({ configured: false });
    if (!/^[a-z0-9-]{1,39}$/i.test(login)) return res.status(400).json({ error: 'Invalid username.' });
    if (cached?.login === login && Date.now() - cached.time < 900000) return res.status(200).json(cached.result);
    try {
      const [user, repos, events] = await Promise.all([
        github(login), github(`${login}/repos?sort=updated&per_page=6&type=owner`), github(`${login}/events/public?per_page=100`).catch(() => null)
      ]);
      const activity = events ? {} : null;
      if (activity) for (const event of events) {
        const date = event.created_at?.slice(0, 10);
        if (date) activity[date] = (activity[date] || 0) + 1;
      }
      const result = {
        configured: true, login: user.login, bio: user.bio, avatar: user.avatar_url, url: user.html_url,
        publicRepos: user.public_repos, activity, asOf: Date.now(),
        repos: repos.map(r => ({ id: r.id, name: r.name, url: r.html_url, description: r.description, language: r.language, stars: r.stargazers_count }))
      };
      cached = { login, result, time: Date.now() };
      res.setHeader('Cache-Control', 'public, max-age=120, s-maxage=900, stale-while-revalidate=3600');
      return res.status(200).json(result);
    } catch (e) {
      if (cached?.login === login && Date.now() - cached.time < 86400000) return res.status(200).json({ ...cached.result, stale: true });
      return res.status(503).json({ error: e.status === 404 ? 'This GitHub profile could not be found.' : 'Public GitHub activity is temporarily unavailable.' });
    }
  } catch (err) { return fail(res, err); }
}
