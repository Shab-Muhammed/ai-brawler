// Runs on Vercel, so the Gemini key never reaches the browser.
const PROMPT = `You are a practical Brawl Stars coach who writes plainly, without hype. 
Analyze the player's profile data and deliver a crisp, actionable, high-impact coaching report formatted in clean Markdown.
Structure your report with these exact sections:
## Account Diagnosis & Playstyle
Briefly assess their 3v3 vs Showdown ratio, trophy-per-brawler efficiency, and overall roster health.
## Top Upgrade & Build Priorities
Identify 2-3 specific brawlers from their roster they should prioritize upgrading (or buying Star Powers/Gears for) and explain why.
## Tilt Recovery & Tier Max Push Plan
Give concrete advice on recovering their specific tilted brawlers and which brawlers on their account are primed for an easy push.
## Recent Momentum & Quick Wins
Analyze their recent battle log (if present) or give immediate tactical habits to boost win rate.`;;

const used = new Set(); // one report per IP, until the server instance restarts

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only.' });
  const summary = req.body?.summary;
  if (typeof summary !== 'string' || !summary.startsWith('PLAYER PROFILE DATA:') || summary.length > 14000)
    return res.status(400).json({ error: 'Invalid request.' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0];
  if (used.has(ip)) return res.status(429).json({ error: 'You have already used your one free report.' });

  const key = process.env.GEMINI_KEY;
  if (!key) return res.status(500).json({ error: 'GEMINI_KEY is not set in Vercel.' });
  used.add(ip); // reserve now so parallel requests can't slip through
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: summary }] }]
      })
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      used.delete(ip);
      console.error(data.error?.message);
      return res.status(r.status).json({ error: r.status === 429 ? 'AI limit reached. Try later.' : 'AI request failed.' });
    }
    const text = (data.candidates?.[0]?.content?.parts || []).filter(p => p.text && !p.thought).map(p => p.text).join('');
    if (!text) used.delete(ip);
    res.status(200).json({ text });
  } catch {
    used.delete(ip);
    res.status(502).json({ error: 'Could not reach Gemini.' });
  }
}
