import { fail, handle, requireUser } from '@/lib/api';
import { isPremium, LAYOUTS } from '@/lib/constants';
import { countEvents, linksOf, settingsOf, tracksOf, widgetsOf } from '@/lib/data';
import { db } from '@/lib/db';
import { DEFAULT_PROFILE, PREMIUM_KEYS, profileSchema } from '@/lib/schema';

export const GET = handle(async () => {
  const u = await requireUser();
  const week = Date.now() - 7 * 864e5;
  return {
    user: { uid: u.id, email: u.email, username: u.username, role: u.role, createdAt: u.created_at },
    settings: settingsOf(u), links: linksOf(u.id), tracks: tracksOf(u.id), widgets: widgetsOf(u.id),
    stats: { views: countEvents(u.id, 'view'), viewsWeek: countEvents(u.id, 'view', week), likes: countEvents(u.id, 'like'), likesWeek: countEvents(u.id, 'like', week) },
  };
});

export const PATCH = handle(async (req) => {
  const u = await requireUser();
  const patch = profileSchema.partial().strict().parse(await req.json());
  const current = settingsOf(u);
  if (!isPremium(u.role)) {
    const locked = PREMIUM_KEYS.find((k) => k in patch && JSON.stringify(patch[k]) !== JSON.stringify(current[k]) && JSON.stringify(patch[k]) !== JSON.stringify(DEFAULT_PROFILE[k]));
    if (locked) fail(402, `"${locked}" is a Premium setting`);
    if (patch.layout && LAYOUTS.find((l) => l.id === patch.layout)?.premium) fail(402, 'This layout needs Premium');
    if (patch.font === 'custom') fail(402, 'Custom fonts need Premium');
  }
  const settings = { ...current, ...patch };
  db().run('UPDATE users SET settings=? WHERE id=?', [JSON.stringify(settings), u.id]);
  return { settings };
});
