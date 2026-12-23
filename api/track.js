import { randomUUID } from 'node:crypto';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const MAX_PLAYERS = 50;   // keeps you inside Firestore's free quota
const MAX_GAMES = 1500;   // one document is limited to 1 MiB

function players() {
  if (!getApps().length) initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
  return getFirestore().collection('tracked');
}

// reuse the site's own player endpoint
async function fetchPlayer(tag) {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const r = await fetch(`https://${host}/api/player?tag=${encodeURIComponent(tag)}`);
  const body = await r.json();
  if (!r.ok || !body.player) throw new Error(body.error || `Player request failed (${r.status}).`);
  return body;
}

function merge(games, tag, battles = []) {
  for (const item of battles) {
    const b = item.battle || {}, mode = item.event?.mode || b.mode || 'unknown';
    const me = [...(b.teams || []).flat(), ...(b.players || [])].find(q => q.tag === '#' + tag);
    if (!item.battleTime || !me) continue;
    let result = b.result || '';
    if (!result && b.rank) result = b.rank <= (mode.toLowerCase().includes('solo') ? 4 : 2) ? 'victory' : 'defeat';
    const br = me.brawler || me.brawlers?.[0] || {};
    const everyone = [...(b.teams || []).flat(), ...(b.players || [])];
    const s = me.stats;
    // match stats: kills, deaths, damage, healing, damage taken, and whether it was the most damage
    const match = s && { k: s.kills || 0, d: s.deaths || 0, dmg: s.damageDealt || 0, heal: s.healing || 0,
      tkn: s.damageTaken || 0, top: (s.damageDealt || 0) >= Math.max(...everyone.map(q => q.stats?.damageDealt || 0)) };
    games[item.battleTime] = { mode, map: item.event?.map || '', result, rank: b.rank || 0,
      change: b.trophyChange || 0, star: b.starPlayer?.tag === '#' + tag, name: br.name || 'Unknown', id: br.id || 0, match };
  }
  Object.keys(games).sort().slice(0, -MAX_GAMES).forEach(k => delete games[k]);
  return games;
}

// a transaction, so a stop or delete during a check is not overwritten
function record(ref, tag, battles) {
  return ref.firestore.runTransaction(async t => {
    const d = (await t.get(ref)).data();
    if (!d?.on) return;
    t.update(ref, { games: JSON.stringify(merge(JSON.parse(d.games), tag, battles)), checked: Date.now() });
  });
}

const view = d => d && { on: d.on, since: d.since, checked: d.checked, games: JSON.parse(d.games) };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const col = players();

    // the scheduler calls this
    if (req.query.run) {
      const secret = process.env.CRON_SECRET;
      if (!secret || req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ error: 'Not allowed.' });
      const docs = (await col.where('on', '==', true).get()).docs;
      let failed = 0;
      for (let i = 0; i < docs.length; i += 5) {
        await Promise.all(docs.slice(i, i + 5).map(async doc => {
          try { await record(doc.ref, doc.id, (await fetchPlayer(doc.id)).battles); }
          catch (e) { failed++; console.error(doc.id, e.message); }
        }));
      }
      return res.json({ checked: docs.length - failed, failed });
    }

    const input = (req.method === 'POST' ? req.body : req.query) || {};
    const tag = String(input.tag || '').toUpperCase().replace('#', '');
    if (!/^[0289PYLQGRJCUV]{3,14}$/.test(tag)) return res.status(400).json({ error: 'Invalid player tag.' });
    const ref = col.doc(tag), d = (await ref.get()).data();
    if (req.method !== 'POST') return res.json({ entry: view(d) || null });

    const owner = d && input.key === d.key;
    let key;
    if (input.action === 'start') {
      if (!d?.on) {
        const active = (await col.where('on', '==', true).count().get()).data().count;
        if (active >= MAX_PLAYERS) return res.status(429).json({ error: 'Tracking is full right now.' });
        const { battles } = await fetchPlayer(tag);
        if (d) await ref.update({ on: true });
        else {
          key = randomUUID();
          await ref.set({ on: true, key, since: Date.now(), checked: Date.now(), games: '{}' });
        }
        await record(ref, tag, battles);
      }
    } else if (!owner) {
      return res.status(403).json({ error: 'Only the device that started tracking can do this.' });
    } else if (input.action === 'stop') await ref.update({ on: false });
    else if (input.action === 'delete') await ref.delete();
    else return res.status(400).json({ error: 'Unknown action.' });

    return res.json({ entry: view((await ref.get()).data()) || null, key });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Tracking is unavailable right now.' });
  }
}
