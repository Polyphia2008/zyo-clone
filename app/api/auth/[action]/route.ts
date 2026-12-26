import { z } from 'zod';
import { clientIp, fail, handle, rateLimit } from '@/lib/api';
import { createSession, currentUser, destroySession } from '@/lib/auth';
import { db } from '@/lib/db';
import { email, password, username } from '@/lib/schema';

type Ctx = { params: Promise<{ action: string }> };
// Verifying against a dummy hash keeps timing equal for unknown e-mails.
const dummy = Bun.password.hash('not-a-real-password');

export const GET = handle<Ctx>(async (req, { params }) => {
  const { action } = await params;
  if (action === 'me') { const u = await currentUser(); return { user: u && { username: u.username, role: u.role } }; }
  if (action === 'check') {
    rateLimit(`check:${clientIp(req)}`, 120, 60_000);
    const parsed = username.safeParse(new URL(req.url).searchParams.get('username') ?? '');
    if (!parsed.success) return { available: false, reason: parsed.error.issues[0].message };
    const taken = db().query('SELECT 1 FROM users WHERE username=?').get(parsed.data);
    return { available: !taken, reason: taken ? 'Username is already taken' : null };
  }
  fail(404, 'Not found');
});

export const POST = handle<Ctx>(async (req, { params }) => {
  const { action } = await params;
  if (action === 'logout') { await destroySession(); return; }
  rateLimit(`auth:${clientIp(req)}`, 30, 10 * 60_000);
  const body = await req.json();
  if (action === 'register') {
    const v = z.object({ email, password, username, agree: z.literal(true, { message: 'Please accept the Terms' }) }).parse(body);
    if (db().query('SELECT 1 FROM users WHERE email=?').get(v.email)) fail(409, 'Email is already registered');
    if (db().query('SELECT 1 FROM users WHERE username=?').get(v.username)) fail(409, 'Username is already taken');
    const r = db().run('INSERT INTO users(email,username,password_hash,created_at) VALUES(?,?,?,?)', [v.email, v.username, await Bun.password.hash(v.password), Date.now()]);
    await createSession(Number(r.lastInsertRowid));
    return;
  }
  if (action === 'login') {
    const v = z.object({ email, password: z.string().min(1).max(128) }).parse(body);
    rateLimit(`login:${v.email}`, 10, 10 * 60_000);
    const u = db().query('SELECT id,password_hash,banned,role FROM users WHERE email=?').get(v.email) as { id: number; password_hash: string; banned: number; role: string } | null;
    const ok = await Bun.password.verify(v.password, u?.password_hash ?? (await dummy));
    if (!u || !ok) fail(401, 'Wrong email or password');
    if (u!.banned) fail(403, 'This account has been suspended');
    await createSession(u!.id);
    return { role: u!.role };
  }
  fail(404, 'Not found');
});
