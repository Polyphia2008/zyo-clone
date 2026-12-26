import { fail, handle, requireUser } from '@/lib/api';
import { db } from '@/lib/db';
import { resource } from '@/lib/items';

type Ctx = { params: Promise<{ resource: string; id: string }> };
export const PATCH = handle<Ctx>(async (req, { params }) => {
  const u = await requireUser();
  const p = await params; const r = resource(p.resource);
  const row = db().query(`SELECT * FROM ${r.table} WHERE id=? AND user_id=?`).get(Number(p.id), u.id) as Record<string, unknown> | null;
  if (!row) fail(404, 'Not found');
  const v = r.validate({ ...r.fromRow(row!), ...(await req.json()) });
  db().run(`UPDATE ${r.table} SET ${Object.keys(v).map((k) => `${k}=?`).join(',')} WHERE id=? AND user_id=?`, [...(Object.values(v) as string[]), Number(p.id), u.id]);
});
export const DELETE = handle<Ctx>(async (_req, { params }) => {
  const u = await requireUser();
  const p = await params; const r = resource(p.resource);
  if (!db().run(`DELETE FROM ${r.table} WHERE id=? AND user_id=?`, [Number(p.id), u.id]).changes) fail(404, 'Not found');
});
