import { createHash } from 'node:crypto';
import { z } from 'zod';
import { clientIp, fail, handle, rateLimit } from '@/lib/api';
import { countEvents, findPublic } from '@/lib/data';
import { db } from '@/lib/db';

export const POST = handle<{ params: Promise<{ username: string; event: string }> }>(async (req, { params }) => {
  const { username, event } = await params;
  const user = findPublic(username) ?? fail(404, 'Profile not found');
  const ip = clientIp(req);
  rateLimit(`pub:${event}:${ip}`, event === 'report' ? 5 : 90, 60_000);
  const visitor = createHash('sha256').update(`${process.env.SESSION_SECRET}|${ip}|${req.headers.get('user-agent')}`).digest('hex').slice(0, 24);
  const d = db();
  const seen = (type: string, since: number, link: number | null = null) => d.query('SELECT 1 FROM events WHERE user_id=? AND type=? AND visitor=? AND created_at>=? AND link_id IS ?').get(user.id, type, visitor, since, link);
  const add = (type: string, link: number | null, ref: string) => d.run('INSERT INTO events(user_id,type,link_id,referrer,visitor,created_at) VALUES(?,?,?,?,?,?)', [user.id, type, link, ref, visitor, Date.now()]);
  const body = await req.json().catch(() => ({}));
  if (event === 'view') {
    let ref = 'Direct';
    try { if (body.referrer) ref = new URL(String(body.referrer)).hostname.slice(0, 80); } catch {}
    if (!seen('view', Date.now() - 30 * 60_000)) add('view', null, ref);
    return { views: countEvents(user.id, 'view') };
  }
  if (event === 'click') {
    const id = z.number().int().parse(body.linkId);
    if (!d.query('SELECT 1 FROM links WHERE id=? AND user_id=?').get(id, user.id)) fail(404, 'Link not found');
    if (!seen('click', Date.now() - 3000, id)) { add('click', id, ''); d.run('UPDATE links SET clicks=clicks+1 WHERE id=?', [id]); }
    return;
  }
  if (event === 'like') {
    const had = seen('like', 0);
    if (had) d.run("DELETE FROM events WHERE user_id=? AND type='like' AND visitor=?", [user.id, visitor]); else add('like', null, '');
    return { liked: !had, likes: countEvents(user.id, 'like') };
  }
  if (event === 'report') {
    const reason = z.string().trim().min(5, 'Tell us a bit more').max(500).parse(body.reason);
    d.run('INSERT INTO reports(user_id,reason,created_at) VALUES(?,?,?)', [user.id, reason, Date.now()]);
    return;
  }
  fail(404, 'Not found');
});
