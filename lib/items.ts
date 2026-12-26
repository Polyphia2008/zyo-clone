import 'server-only';
import { fail } from './api';
import { checkLink, linkSchema, trackSchema, widgetSchema } from './schema';

const map = {
  links: {
    table: 'links' as const,
    validate(x: unknown) { const v = linkSchema.parse(x); const err = checkLink(v); if (err) fail(400, err); return { ...v, visible: v.visible ? 1 : 0 }; },
    fromRow: (r: any) => ({ platform: r.platform, mode: r.mode, title: r.title, url: r.url, visible: !!r.visible }),
  },
  tracks: {
    table: 'tracks' as const,
    validate: (x: unknown) => trackSchema.parse(x),
    fromRow: (r: any) => ({ title: r.title, artist: r.artist, url: r.url, cover: r.cover, lyrics: r.lyrics }),
  },
  widgets: {
    table: 'widgets' as const,
    validate(x: unknown) { const v = widgetSchema.parse(x); return { type: v.type, visible: v.visible ? 1 : 0, config: JSON.stringify(v.config) }; },
    fromRow: (r: any) => ({ type: r.type, visible: !!r.visible, config: JSON.parse(r.config) }),
  },
};
export const resource = (name: string) => (Object.hasOwn(map, name) ? map[name as keyof typeof map] : fail(404, 'Not found'));
