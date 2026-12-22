// Runs on Vercel, so the Brawl Stars token never reaches the browser.
export default async function handler(req, res) {
  const tag = String(req.query.tag || '').toUpperCase().replace('#', '');
  if (!/^[A-Z0-9]{3,15}$/.test(tag)) return res.status(400).json({ error: 'Invalid player tag.' });
  const token = process.env.BRAWL_TOKEN;
  if (!token) return res.status(500).json({ error: 'BRAWL_TOKEN is not set in Vercel.' });

  const base = `https://bsproxy.royaleapi.dev/v1/players/%23${tag}`;
  const headers = { Authorization: `Bearer ${token}` };
  try {
    const r = await fetch(base, { headers });
    if (!r.ok) {
      const msg = r.status === 404 ? 'Player not found.' : r.status === 403 ? 'Token rejected. Check the whitelisted IP.' : `Brawl Stars API error ${r.status}`;
      return res.status(r.status).json({ error: msg });
    }
    const player = await r.json();
    // Extras are optional: a failure just leaves that section out.
    const extra = async url => {
      try { const x = await fetch(url, { headers }); return x.ok ? await x.json() : null; } catch { return null; }
    };
    const api = 'https://bsproxy.royaleapi.dev/v1';
    const club = player.club?.tag?.replace('#', '');
    const [log, members, events] = await Promise.all([
      extra(`${base}/battlelog`),
      club ? extra(`${api}/clubs/%23${club}/members`) : null,
      extra(`${api}/events/rotation`)
    ]);
    res.status(200).json({ player, battles: log?.items || [], members: members?.items || [], events: events || [] });
  } catch {
    res.status(502).json({ error: 'Could not reach the Brawl Stars API.' });
  }
}
