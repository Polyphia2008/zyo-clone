import { z } from 'zod';
import { fail, handle, requireAdmin } from '@/lib/api';
import { db } from '@/lib/db';

type Ctx = { params: Promise<{ resource: string }> };
export const GET = handle<Ctx>(async (req, { params }) => {
  await requireAdmin();
  const { resource } = await params;
  const d = db();
  const one = (sql: string) => (d.query(sql).get() as { n: number }).n;
  if (resource === 'stats') return {
    users: one('SELECT COUNT(*) n FROM users'), premium: one("SELECT COUNT(*) n FROM users WHERE role='PREMIUM'"), banned: one('SELECT COUNT(*) n FROM users WHERE banned=1'),
    views: one("SELECT COUNT(*) n FROM events WHERE type='view'"), clicks: one("SELECT COUNT(*) n FROM events WHERE type='click'"),
    links: one('SELECT COUNT(*) n FROM links'), tracks: one('SELECT COUNT(*) n FROM tracks'), openReports: one("SELECT COUNT(*) n FROM reports WHERE status='open'"),
  };
  if (resource === 'users') {
    const q = `%${(new URL(req.url).searchParams.get('q') ?? '').slice(0, 60).replace(/[\\%_]/g, '\\$&')}%`;
    return d.query(`SELECT u.id,u.email,u.username,u.role,u.banned,u.created_at,
      (SELECT COUNT(*) FROM events e WHERE e.user_id=u.id AND e.type='view') views,(SELECT COUNT(*) FROM links l WHERE l.user_id=u.id) links
      FROM users u WHERE u.username LIKE ? ESCAPE '\\' OR u.email LIKE ? ESCAPE '\\' ORDER BY u.id LIMIT 200`).all(q, q);
  }
  if (resource === 'reports') return (d.query('SELECT r.id,r.user_id,r.reason,r.status,r.created_at,u.username,u.banned FROM reports r JOIN users u ON u.id=r.user_id ORDER BY r.status DESC,r.id DESC LIMIT 100').all() as any[])
    .map((r) => ({ ...r, links: d.query('SELECT id,platform,url,visible FROM links WHERE user_id=?').all(r.user_id) }));
  fail(404, 'Not found');
});
export const PATCH = handle<Ctx>(async (req, { params }) => {
  const admin = await requireAdmin();
  const { resource } = await params;
  const d = db();
  if (resource === 'users') {
    const v = z.object({ id: z.number().int(), role: z.enum(['USER', 'PREMIUM', 'ADMIN']).optional(), banned: z.boolean().optional() }).parse(await req.json());
    if (v.id === admin.id) fail(400, 'You cannot change your own role or lock yourself out');
    if (v.role) d.run('UPDATE users SET role=? WHERE id=?', [v.role, v.id]);
    if (v.banned !== undefined) { d.run('UPDATE users SET banned=? WHERE id=?', [v.banned ? 1 : 0, v.id]); if (v.banned) d.run('DELETE FROM sessions WHERE user_id=?', [v.id]); }
    return;
  }
  if (resource === 'reports') {
    const v = z.object({ id: z.number().int(), status: z.enum(['open', 'resolved', 'dismissed']) }).parse(await req.json());
    d.run('UPDATE reports SET status=? WHERE id=?', [v.status, v.id]); return;
  }
  if (resource === 'links') {
    const v = z.object({ id: z.number().int(), visible: z.boolean() }).parse(await req.json());
    d.run('UPDATE links SET visible=? WHERE id=?', [v.visible ? 1 : 0, v.id]); return;
  }
  fail(404, 'Not found');
});
