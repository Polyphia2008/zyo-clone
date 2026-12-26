import { z } from 'zod';
import { BG_EFFECTS, CARD_ANIMATIONS, CLICK_EFFECTS, CURSOR_EFFECTS, FONTS, LAYOUTS, NAME_EFFECTS, PLATFORMS, RESERVED, WIDGET_TYPES } from './constants';

export const username = z.string().trim().toLowerCase().regex(/^[a-z0-9._-]{3,20}$/, '3-20 characters: a-z, 0-9, - _ .')
  .refine((u) => !u.startsWith('.') && !u.endsWith('.'), 'Cannot start or end with a dot')
  .refine((u) => !RESERVED.includes(u), 'This username is reserved');
export const email = z.string().trim().toLowerCase().email('Enter a valid email').max(120);
export const password = z.string().min(9, 'Passwords need at least 9 characters').max(128);

/** http(s) or our own uploaded/seed files only: blocks javascript:, data: etc. */
export const mediaUrl = z.string().max(500).refine((v) => v === '' || /^\/(api\/files|seed)\/[\w.-]+$/.test(v) || /^https:\/\/[^\s"'()<>\\]+$/.test(v), 'Use an upload or an https:// URL');
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a #rrggbb color');
const text = (n: number) => z.string().max(n);
const ids = <T extends readonly { id: string }[]>(a: T) => z.enum(a.map((x) => x.id) as [string, ...string[]]);

export const profileSchema = z.object({
  displayName: text(32), location: text(40), bio: text(250),
  avatar: mediaUrl, banner: mediaUrl, wallpaper: mediaUrl, customFont: mediaUrl,
  avatarShape: z.enum(['circle','rounded','square']),
  nameColor: color, descColor: color, cardColor: color, accentColor: color, bgColor: color,
  opacity: z.number().min(0).max(100), blur: z.number().min(0).max(40), radius: z.number().min(0).max(60),
  border: z.boolean(), borderColor: color, borderWidth: z.number().min(1).max(6),
  font: ids(FONTS), layout: ids(LAYOUTS),
  bgEffect: z.enum(BG_EFFECTS), nameEffect: z.enum(NAME_EFFECTS), cursorEffect: z.enum(CURSOR_EFFECTS), clickEffect: z.enum(CLICK_EFFECTS), cardAnimation: z.enum(CARD_ANIMATIONS),
  typewriter: z.boolean(), typewriterLines: z.array(text(120).min(1)).max(8), typewriterSpeed: z.number().min(20).max(200),
  visualizer: z.boolean(), visualizerColor: color, shuffle: z.boolean(),
  enterScreen: z.boolean(), enterTitle: text(80),
  hideViews: z.boolean(), likeSystem: z.boolean(), volumeControl: z.boolean(),
  seoTitle: text(70), seoDescription: text(200), ogImage: mediaUrl, favicon: mediaUrl, tabEffect: z.enum(['none','typewriter','marquee','blink']),
});
export type ProfileSettings = z.infer<typeof profileSchema>;

export const DEFAULT_PROFILE: ProfileSettings = {
  displayName: '', location: '', bio: '', avatar: '', banner: '', wallpaper: '', customFont: '', avatarShape: 'circle',
  nameColor: '#ffffff', descColor: '#d4d4d8', cardColor: '#111111', accentColor: '#2f6df6', bgColor: '#000000',
  opacity: 45, blur: 14, radius: 25, border: true, borderColor: '#2a2a2a', borderWidth: 1,
  font: 'outfit', layout: 'classic', bgEffect: 'particles', nameEffect: 'none', cursorEffect: 'none', clickEffect: 'none', cardAnimation: 'tilt',
  typewriter: false, typewriterLines: [], typewriterSpeed: 70,
  visualizer: false, visualizerColor: '#ffffff', shuffle: false,
  enterScreen: true, enterTitle: 'click to enter', hideViews: false, likeSystem: true, volumeControl: true,
  seoTitle: '', seoDescription: '', ogImage: '', favicon: '', tabEffect: 'none',
};

/** Settings only Premium accounts may change from their default. Enforced on save AND on render. */
export const PREMIUM_KEYS = ['customFont','cursorEffect','visualizer','typewriter','seoTitle','seoDescription','ogImage','favicon','border','borderColor','borderWidth','radius'] as const;
export function effectiveSettings(s: ProfileSettings, premium: boolean): ProfileSettings {
  if (premium) return s;
  const out: any = { ...s };
  for (const k of PREMIUM_KEYS) out[k] = DEFAULT_PROFILE[k];
  if (LAYOUTS.find((l) => l.id === s.layout)?.premium) out.layout = 'classic';
  if (s.font === 'custom') out.font = 'outfit';
  return out;
}

export const linkSchema = z.object({
  platform: z.enum(PLATFORMS), mode: z.enum(['link','text']).default('link'), title: text(60).default(''),
  url: z.string().trim().min(1, 'Source is required').max(255), visible: z.boolean().default(true),
}).strict();
export const checkLink = (l: { mode?: string; platform?: string; url?: string }) => {
  if (l.mode === 'text') return null;
  if (l.platform === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(l.url ?? '') ? null : 'Enter a valid email address';
  return /^https?:\/\/[^\s"'<>]+$/i.test(l.url ?? '') ? null : 'Links must start with http:// or https://';
};
export const trackSchema = z.object({ title: text(80).min(1, 'Title is required'), artist: text(80).default(''), url: mediaUrl.refine(Boolean, 'Upload audio or paste an https URL'), cover: mediaUrl.default(''), lyrics: text(8000).default('') }).strict();
export const widgetSchema = z.object({
  type: z.enum(WIDGET_TYPES), visible: z.boolean().default(true),
  config: z.object({
    username: text(40).optional(), status: z.enum(['online','idle','dnd','offline']).optional(), activity: text(80).optional(), avatar: mediaUrl.optional(),
    city: text(40).optional(), timezone: text(60).refine((tz) => { try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true; } catch { return false; } }, 'Unknown time zone').optional(),
    partner: text(40).optional(), since: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(), message: text(120).optional(), partnerAvatar: mediaUrl.optional(),
    title: text(40).optional(), body: text(400).optional(),
  }).strict(),
}).strict();

export type Link = { id: number; platform: string; mode: string; title: string; url: string; visible: boolean; clicks: number };
export type Track = { id: number; title: string; artist: string; url: string; cover: string; lyrics: string };
export type Widget = { id: number; type: string; config: Record<string, string>; visible: boolean };
