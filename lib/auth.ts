import 'server-only';
import { cookies, headers } from 'next/headers';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { db } from './db';

export type User = { id: number; email: string; username: string; role: 'USER' | 'PREMIUM' | 'ADMIN'; banned: number; settings: string; created_at: number };
const COOKIE = 'zyo_session';
const TTL = 1000 * 60 * 60 * 24 * 14;
function sign(v: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error('SESSION_SECRET missing: run `bun run setup`');
  return createHmac('sha256', secret).update(v).digest('base64url');
}
export async function createSession(userId: number) {
  const id = randomBytes(32).toString('base64url');
  db().run('DELETE FROM sessions WHERE expires_at < ?', [Date.now()]);
  db().run('INSERT INTO sessions(id,user_id,expires_at) VALUES(?,?,?)', [sign(id), userId, Date.now() + TTL]);
  const secure = (await headers()).get('x-forwarded-proto')?.startsWith('https') ?? false;
  (await cookies()).set(COOKIE, `${id}.${sign(id)}`, { httpOnly: true, sameSite: 'lax', secure, path: '/', maxAge: TTL / 1000 });
}
async function sessionKey() {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [id, mac] = raw.split('.');
  const expected = sign(id ?? '');
  if (!mac || mac.length !== expected.length || !timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null;
  return expected;
}
export async function currentUser(): Promise<User | null> {
  const key = await sessionKey();
  if (!key) return null;
  return db().query('SELECT u.id,u.email,u.username,u.role,u.banned,u.settings,u.created_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id=? AND s.expires_at>? AND u.banned=0').get(key, Date.now()) as User | null;
}
export async function destroySession() {
  const key = await sessionKey();
  if (key) db().run('DELETE FROM sessions WHERE id=?', [key]);
  (await cookies()).delete(COOKIE);
}
export async function destroyOtherSessions(userId: number) {
  db().run('DELETE FROM sessions WHERE user_id=? AND id<>?', [userId, (await sessionKey()) ?? '']);
}
