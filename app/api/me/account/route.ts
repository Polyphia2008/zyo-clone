import { z } from 'zod';
import { fail, handle, rateLimit, requireUser } from '@/lib/api';
import { destroyOtherSessions } from '@/lib/auth';
import { db } from '@/lib/db';
import { email, password, username } from '@/lib/schema';

const body = z.discriminatedUnion('action', [
  z.object({ action: z.literal('username'), username }),
  z.object({ action: z.literal('email'), email, current: z.string() }),
  z.object({ action: z.literal('password'), password, current: z.string() }),
  z.object({ action: z.literal('premium') }),
]);
export const PATCH = handle(async (req) => {
  const u = await requireUser();
  const v = body.parse(await req.json());
  const d = db();
  if (v.action === 'email' || v.action === 'password') {
    rateLimit(`pw:${u.id}`, 10, 10 * 60_000);
    const row = d.query('SELECT password_hash h FROM users WHERE id=?').get(u.id) as { h: string };
    if (!(await Bun.password.verify(v.current, row.h))) fail(403, 'Current password is wrong');
  }
  if (v.action === 'username') {
    if (d.query('SELECT 1 FROM users WHERE username=? AND id<>?').get(v.username, u.id)) fail(409, 'Username is already taken');
    d.run('UPDATE users SET username=? WHERE id=?', [v.username, u.id]);
  } else if (v.action === 'email') {
    if (d.query('SELECT 1 FROM users WHERE email=? AND id<>?').get(v.email, u.id)) fail(409, 'Email is already registered');
    d.run('UPDATE users SET email=? WHERE id=?', [v.email, u.id]);
  } else if (v.action === 'password') {
    d.run('UPDATE users SET password_hash=? WHERE id=?', [await Bun.password.hash(v.password), u.id]);
    await destroyOtherSessions(u.id);
  } else if (u.role === 'USER') {
    // Demo upgrade: no payment is taken.
    d.run("UPDATE users SET role='PREMIUM' WHERE id=?", [u.id]);
  }
});
