export async function identity(req, client) {
  const token = req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) return null;
  const { data: { user }, error } = await client.auth.getUser(token);
  if (error || !user) return null;
  const { data: membership, error: lookupError } = await client.from('portfolio_access')
    .select('role').eq('user_id', user.id).eq('role', 'admin').limit(1).maybeSingle();
  if (lookupError) throw lookupError;
  return { id: user.id, role: membership?.role || 'member' };
}

export async function requireAdmin(req, res, client) {
  const actor = await identity(req, client);
  if (!actor || actor.role !== 'admin') {
    res.status(actor ? 403 : 401).json({ error: actor ? 'Administrator access required.' : 'Sign in again to continue.' });
    return false;
  }
  return true;
}

export function fail(res, error) {
  if (error?.name === 'ZodError') {
    const issue = error.issues[0];
    return res.status(400).json({ error: `${issue.path.join(' ').replaceAll('_', ' ') || 'Input'}: ${issue.message}` });
  }
  console.error('Portfolio request error:', error?.code || error?.message);
  return res.status(500).json({ error: 'The request could not be completed. Please try again.' });
}
