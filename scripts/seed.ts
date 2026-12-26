import { Database } from 'bun:sqlite';
import { mkdirSync, writeFileSync } from 'node:fs';
import { migrate } from '../lib/migrate';

mkdirSync('data/uploads', { recursive: true }); mkdirSync('public/seed', { recursive: true });
const { ADMIN_EMAIL, ADMIN_PASSWORD, DEMO_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !DEMO_PASSWORD) throw new Error('Run `bun run setup` (or fill .env) first');
const db = new Database('data/app.db', { create: true }); migrate(db);

/* Original artwork (generated SVG) */
const avatar = (n: string, a: string, b: string) => writeFileSync(`public/seed/${n}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><circle cx="100" cy="112" r="58" fill="#fff" opacity=".93"/><path d="M52 90 62 40l34 34zM148 90l-10-50-34 34z" fill="#fff" opacity=".93"/><circle cx="80" cy="108" r="7" fill="#111"/><circle cx="120" cy="108" r="7" fill="#111"/><path d="M90 132q10 9 20 0" stroke="#111" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`);
const banner = (n: string, a: string, b: string) => writeFileSync(`public/seed/${n}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 200" preserveAspectRatio="xMidYMid slice"><rect width="600" height="200" fill="${b}"/><circle cx="470" cy="40" r="120" fill="${a}" opacity=".55"/><circle cx="120" cy="210" r="150" fill="${a}" opacity=".3"/><path d="M0 160Q150 90 300 150T600 120V200H0Z" fill="#000" opacity=".4"/></svg>`);

/* Original synthesized music: soft arpeggios, no third-party audio */
function wav(name: string, roots: number[], bpm: number) {
  const rate = 22050, sec = 48, n = rate * sec, buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  const beat = 60 / bpm, steps = [0, 4, 7, 12, 7, 4];
  for (let i = 0; i < n; i++) {
    const t = i / rate, k = Math.floor(t / (beat / 2)), root = roots[Math.floor(t / (beat * 4)) % roots.length];
    const f = root * 2 ** (steps[k % steps.length] / 12), lt = t % (beat / 2);
    const note = Math.sin(2 * Math.PI * f * t) * Math.exp(-lt * 6) * Math.min(1, lt * 200);
    const pad = Math.sin(Math.PI * root * t) * 0.35;
    const kick = Math.sin(2 * Math.PI * 55 * (t % beat)) * Math.exp(-(t % beat) * 18) * 0.5;
    buf.writeInt16LE(Math.round((note * 0.4 + pad * 0.3 + kick * 0.4) * Math.min(1, t, sec - t) * 20000), 44 + i * 2);
  }
  writeFileSync(`data/uploads/${name}.wav`, buf);
  return `/api/files/${name}.wav`;
}
const lrc = (lines: string[]) => lines.map((l, i) => { const s = 2 + i * 4.5; return `[${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(2).padStart(5, '0')}]${l}`; }).join('\n');

async function user(email: string, username: string, pass: string, role: string, settings: object) {
  if (db.query('SELECT 1 FROM users WHERE username=? OR email=?').get(username, email)) return null;
  const r = db.run('INSERT INTO users(email,username,password_hash,role,settings,created_at) VALUES(?,?,?,?,?,?)', [email, username, await Bun.password.hash(pass), role, JSON.stringify(settings), Date.now() - 40 * 864e5]);
  return Number(r.lastInsertRowid);
}
function fill(id: number, links: [string, string, string?][], tracks: any[], widgets: [string, object][], views: number) {
  links.forEach(([p, url, mode], i) => db.run('INSERT INTO links(user_id,platform,mode,title,url,position) VALUES(?,?,?,?,?,?)', [id, p, mode ?? 'link', '', url, i]));
  tracks.forEach((t, i) => db.run('INSERT INTO tracks(user_id,title,artist,url,cover,lyrics,position) VALUES(?,?,?,?,?,?,?)', [id, t.title, t.artist, t.url, t.cover, t.lyrics, i]));
  widgets.forEach(([type, c], i) => db.run('INSERT INTO widgets(user_id,type,config,position) VALUES(?,?,?,?)', [id, type, JSON.stringify(c), i]));
  const ids = (db.query('SELECT id FROM links WHERE user_id=?').all(id) as { id: number }[]).map((x) => x.id);
  const ev = db.prepare('INSERT INTO events(user_id,type,link_id,referrer,visitor,created_at) VALUES(?,?,?,?,?,?)');
  const refs = ['Direct', 'discord.com', 'tiktok.com', 'instagram.com', 'x.com'];
  db.transaction(() => {
    for (let i = 0; i < views; i++) {
      const at = Date.now() - Math.floor(Math.random() ** 1.3 * 29 * 864e5);
      ev.run(id, 'view', null, refs[Math.floor(Math.random() ** 1.5 * refs.length)], `seed${i}`, at);
      if (i % 3 === 0 && ids.length) { const l = ids[Math.floor(Math.random() * ids.length)]; ev.run(id, 'click', l, '', `seed${i}`, at); db.run('UPDATE links SET clicks=clicks+1 WHERE id=?', [l]); }
      if (i % 9 === 0) ev.run(id, 'like', null, '', `seed${i}`, at);
    }
  })();
}

avatar('admin', '#2f6df6', '#0b1020'); avatar('luna', '#8b5cf6', '#ec4899'); avatar('kai', '#0ea5e9', '#10b981'); avatar('mochi', '#fb7185', '#f59e0b'); avatar('partner', '#64748b', '#0f172a');
banner('banner-luna', '#8b5cf6', '#150f24'); banner('banner-kai', '#0ea5e9', '#06121c');

const admin = await user(ADMIN_EMAIL, 'admin', ADMIN_PASSWORD, 'ADMIN', { displayName: 'Admin', bio: 'Keeping the lights on.', avatar: '/seed/admin.svg', bgEffect: 'aurora' });
if (admin) fill(admin, [['github', 'https://github.com'], ['website', 'https://example.com']], [], [['clock', { city: 'Ho Chi Minh City', timezone: 'Asia/Ho_Chi_Minh' }]], 60);

const songA = wav('seed-moonlight', [220, 174.61, 261.63, 196], 76), songB = wav('seed-static', [164.81, 196, 146.83, 220], 92);
const tracks = [
  { title: 'Moonlight Replay', artist: 'zyo demo', url: songA, cover: '/seed/luna.svg', lyrics: lrc(['♪', 'City lights are fading slow', 'I keep the window open wide', 'Your name still glows on my phone', 'I let it ring into the night', 'Moonlight, play it back again', 'Every word we never said', 'Moonlight, hold me till the end', 'Of the song inside my head', '♪']) },
  { title: 'Soft Static', artist: 'zyo demo', url: songB, cover: '/seed/kai.svg', lyrics: lrc(['♪', 'Tuning in to quiet air', 'Half a signal, you are there', 'Soft static on the line', 'I would wait here any time', '♪']) },
];
const luna = await user('luna@zyo.test', 'luna', DEMO_PASSWORD, 'PREMIUM', { displayName: 'Luna', location: 'Da Lat', bio: 'collecting quiet nights', avatar: '/seed/luna.svg', banner: '/seed/banner-luna.svg', layout: 'banner', bgEffect: 'snow', nameEffect: 'glow', typewriter: true, typewriterLines: ['collecting quiet nights', 'music on, world off', 'say hi, I do not bite'], visualizer: true, visualizerColor: '#c4b5fd', accentColor: '#8b5cf6', cardColor: '#120d1f', bgColor: '#07050d', cursorEffect: 'sparkle', clickEffect: 'hearts', borderColor: '#3b2f63' });
if (luna) fill(luna, [['discord', 'luna.wav', 'text'], ['instagram', 'https://instagram.com'], ['tiktok', 'https://tiktok.com'], ['spotify', 'https://spotify.com'], ['youtube', 'https://youtube.com']], tracks, [
  ['discord', { username: 'luna.wav', status: 'idle', activity: 'Listening to Moonlight Replay', avatar: '/seed/luna.svg' }],
  ['clock', { city: 'Da Lat', timezone: 'Asia/Ho_Chi_Minh' }],
  ['couple', { partner: 'sol', since: '2026-02-14', message: 'together for ${day} days', partnerAvatar: '/seed/partner.svg' }],
  ['about', { title: 'About', body: 'Night owl. Film cameras, lo-fi and too much matcha.' }],
], 420);
const kai = await user('kai@zyo.test', 'kai', DEMO_PASSWORD, 'PREMIUM', { displayName: 'kai', location: 'Tokyo', bio: 'i make pixels move', avatar: '/seed/kai.svg', layout: 'grid', bgEffect: 'aurora', nameEffect: 'gradient', accentColor: '#0ea5e9', cardColor: '#07131c', font: 'grotesk', visualizer: true, enterScreen: false });
if (kai) fill(kai, [['github', 'https://github.com'], ['x', 'https://x.com'], ['steam', 'https://store.steampowered.com'], ['twitch', 'https://twitch.tv'], ['email', 'kai@example.com'], ['website', 'https://example.com']], [...tracks].reverse(), [
  ['clock', { city: 'Tokyo', timezone: 'Asia/Tokyo' }], ['discord', { username: 'kai', status: 'online', activity: 'Playing with shaders', avatar: '/seed/kai.svg' }],
], 260);
const mochi = await user('mochi@zyo.test', 'mochi', DEMO_PASSWORD, 'USER', { displayName: 'mochi', bio: 'free plan, full vibes', avatar: '/seed/mochi.svg', bgEffect: 'hearts', accentColor: '#fb7185', cardColor: '#1c0d14' });
if (mochi) fill(mochi, [['instagram', 'https://instagram.com'], ['youtube', 'https://youtube.com']], [tracks[0]], [['couple', { partner: 'bun', since: '2025-06-01', message: '${day} days of us', partnerAvatar: '/seed/partner.svg' }]], 90);
console.log('Seed complete. Accounts: admin, luna, kai, mochi (passwords in .env)');
