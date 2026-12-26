export const PLATFORMS = ['discord','instagram','tiktok','youtube','x','github','spotify','steam','roblox','twitch','kick','facebook','telegram','snapchat','reddit','pinterest','paypal','soundcloud','linkedin','threads','bitcoin','email','website'] as const;
export const LAYOUTS = [
  { id: 'classic', name: 'Classic', desc: 'Centered profile with row links.', premium: false },
  { id: 'compact', name: 'Compact', desc: 'Avatar beside your name, with row links.', premium: false },
  { id: 'stack', name: 'Stack', desc: 'Stacked link rows under your profile.', premium: false },
  { id: 'grid', name: 'Grid', desc: 'Card links in a grid under your profile.', premium: true },
  { id: 'banner', name: 'Banner', desc: 'Wide banner card with row links.', premium: true },
] as const;
export const FONTS = [
  { id: 'outfit', name: 'Outfit', css: "'Outfit Variable', sans-serif" },
  { id: 'jakarta', name: 'Plus Jakarta Sans', css: "'Plus Jakarta Sans Variable', sans-serif" },
  { id: 'grotesk', name: 'Space Grotesk', css: "'Space Grotesk', sans-serif" },
  { id: 'playfair', name: 'Playfair Display', css: "'Playfair Display', serif" },
  { id: 'pacifico', name: 'Pacifico', css: "'Pacifico', cursive" },
  { id: 'custom', name: 'Custom font (upload)', css: "'ZyoCustom', 'Outfit Variable', sans-serif" },
] as const;
export const BG_EFFECTS = ['none','aurora','particles','snow','rain','stars','hearts','waves'] as const;
export const NAME_EFFECTS = ['none','glow','gradient','shimmer','glitch','rainbow'] as const;
export const CURSOR_EFFECTS = ['none','glow','trail','sparkle'] as const;
export const CLICK_EFFECTS = ['none','hearts','burst'] as const;
export const CARD_ANIMATIONS = ['none','tilt','float'] as const;
export const WIDGET_TYPES = ['discord','clock','couple','about'] as const;
export const THEMES = [
  { name: 'Midnight', name_color: '#ffffff', desc: '#b8c1d9', card: '#0b1020', accent: '#2f6df6', bg: '#03050c' },
  { name: 'Glacier', name_color: '#eaf8ff', desc: '#a9cfe0', card: '#0d1c24', accent: '#59c3f0', bg: '#061015' },
  { name: 'Ember', name_color: '#fff1e8', desc: '#e0b39c', card: '#1d0f0a', accent: '#ff6b35', bg: '#0d0503' },
  { name: 'Mint', name_color: '#eafff5', desc: '#a8d8c4', card: '#0b1b15', accent: '#34d399', bg: '#040d0a' },
  { name: 'Violet', name_color: '#f4eeff', desc: '#c3b2e8', card: '#150f24', accent: '#8b5cf6', bg: '#08050f' },
  { name: 'Sunset', name_color: '#fff0f3', desc: '#e8b4c0', card: '#220d16', accent: '#fb7185', bg: '#100408' },
  { name: 'Steel', name_color: '#f3f4f6', desc: '#9ca3af', card: '#111316', accent: '#94a3b8', bg: '#07080a' },
  { name: 'Candy', name_color: '#fff0fb', desc: '#eab8dc', card: '#200c1d', accent: '#ec4899', bg: '#0e040c' },
] as const;
export const LIMITS = { free: { tracks: 3, widgets: 3, links: 20 }, premium: { tracks: 6, widgets: 10, links: 50 } };
export const RESERVED = ['api','login','register','pricing','dashboard','admin','leaderboard','help','partner','privacy','term','copyright','seed','static','settings','overview','setup','root','support','zyo'];
export const isPremium = (role: string) => role === 'PREMIUM' || role === 'ADMIN';
