import { z } from 'zod';
import { fail, handle, requireUser } from '@/lib/api';
import { isPremium, LIMITS } from '@/lib/constants';
import { db } from '@/lib/db';
import { resource } from '@/lib/items';

type Ctx = { params: Promise<{ resource: string }> };
export const POST = handle<Ctx>(async (req, { params }) => {
  const u = await requireUser();
  const r = resource((await params).resource);
  const v = r.validate(await req.json());
  const { n, p } = db().query(`SELECT COUNT(*) n, COALESCE(MAX(position),0) p FROM ${r.table} WHERE user_id=?`).get(u.id) as { n: number; p: number };
  const max = LIMITS[isPremium(u.role) ? 'premium' : 'free'][r.table];
  if (n >= max) fail(402, `Limit reached: ${max} ${r.table}${isPremium(u.role) ? '' : ' on Free'}`);
  const cols = ['user_id', 'position', ...Object.keys(v)];
  const res = db().run(`INSERT INTO ${r.table}(${cols.join(',')}) VALUES(${cols.map(() => '?').join(',')})`, [u.id, p + 1, ...(Object.values(v) as string[])]);
  return { id: Number(res.lastInsertRowid) };
});
/** Reorder */
export const PUT = handle<Ctx>(async (req, { params }) => {
  const u = await requireUser();
  const r = resource((await params).resource);
  const { ids } = z.object({ ids: z.array(z.number().int()).max(100) }).parse(await req.json());
  const stmt = db().prepare(`UPDATE ${r.table} SET position=? WHERE id=? AND user_id=?`);
  db().transaction(() => ids.forEach((id, i) => stmt.run(i, id, u.id)))();
});
