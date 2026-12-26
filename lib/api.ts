import 'server-only';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { currentUser, type User } from './auth';

export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
export const fail = (status: number, message: string): never => { throw new HttpError(status, message); };

/** Reject cross-site writes (defence in depth on top of SameSite=Lax). */
function assertSameOrigin(req: Request) {
  if (req.method === 'GET' || req.method === 'HEAD') return;
  const origin = req.headers.get('origin');
  if (!origin) return;
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (new URL(origin).host !== host) fail(403, 'Cross-origin request blocked');
}
export function handle<C>(fn: (req: Request, ctx: C) => Promise<unknown>) {
  return async (req: Request, ctx: C) => {
    try {
      assertSameOrigin(req);
      const out = await fn(req, ctx);
      return out instanceof Response ? out : NextResponse.json(out ?? { ok: true });
    } catch (e) {
      if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
      if (e instanceof ZodError) return NextResponse.json({ error: e.issues[0]?.message ?? 'Invalid input' }, { status: 400 });
      if (e instanceof SyntaxError) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
      console.error(e);
      return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
    }
  };
}
export async function requireUser(): Promise<User> { return (await currentUser()) ?? fail(401, 'Please sign in'); }
export async function requireAdmin(): Promise<User> { const u = await requireUser(); if (u.role !== 'ADMIN') fail(403, 'Admins only'); return u; }

const hits = new Map<string, { n: number; reset: number }>();
export const clientIp = (req: Request) => req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now(); const h = hits.get(key);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  if (!h || h.reset < now) { hits.set(key, { n: 1, reset: now + windowMs }); return; }
  if (++h.n > max) fail(429, 'Too many attempts, please wait a moment');
}
