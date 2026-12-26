import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/outfit';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource/space-grotesk';
import '@fontsource/playfair-display';
import '@fontsource/pacifico';
import './globals.css';
import Providers from '@/components/Providers';

export const metadata: Metadata = {
  title: 'zyo.lol • One link. Entirely yours.',
  description: 'Build a fast, expressive profile with real layouts, music, live widgets and the details that make it unmistakably you.',
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: '#000000' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><Providers>{children}</Providers></body></html>;
}
