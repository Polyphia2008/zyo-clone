import 'server-only';
import { db } from './db';
import { DEFAULT_PROFILE, effectiveSettings, type Link, type ProfileSettings, type Track, type Widget } from './schema';
import { isPremium } from './constants';
import type { User } from './auth';

export const settingsOf = (u: Pick<User, 'settings' | 'username'>): ProfileSettings => ({ ...DEFAULT_PROFILE, displayName: u.username, ...JSON.parse(u.settings || '{}') });
export const linksOf = (id: number) => (db().query('SELECT id,platform,mode,title,url,visible,clicks FROM links WHERE user_id=? ORDER BY position,id').all(id) as any[]).map((l) => ({ ...l, visible: !!l.visible })) as Link[];
export const tracksOf = (id: number) => db().query('SELECT id,title,artist,url,cover,lyrics FROM tracks WHERE user_id=? ORDER BY position,id').all(id) as Track[];
export const widgetsOf = (id: number) => (db().query('SELECT id,type,config,visible FROM widgets WHERE user_id=? ORDER BY position,id').all(id) as any[]).map((w) => ({ ...w, visible: !!w.visible, config: JSON.parse(w.config) })) as Widget[];
export const countEvents = (id: number, type: string, since = 0) => (db().query('SELECT COUNT(*) n FROM events WHERE user_id=? AND type=? AND created_at>=?').get(id, type, since) as { n: number }).n;

export type PublicProfile = ReturnType<typeof publicProfile>;
/** Exactly what visitors may see: no e-mail, no hidden items, Free limits applied. */
export function publicProfile(u: User) {
  const premium = isPremium(u.role);
  return {
    uid: u.id, username: u.username, premium, admin: u.role === 'ADMIN',
    settings: effectiveSettings(settingsOf(u), premium),
    links: linksOf(u.id).filter((l) => l.visible).map((l) => ({ ...l, clicks: 0 })),
    tracks: tracksOf(u.id).slice(0, premium ? 6 : 3),
    widgets: widgetsOf(u.id).filter((w) => w.visible).slice(0, premium ? 10 : 3),
    views: countEvents(u.id, 'view'), likes: countEvents(u.id, 'like'),
  };
}
export const findPublic = (name: string) => db().query('SELECT * FROM users WHERE username=? AND banned=0').get(name.toLowerCase()) as User | null;
