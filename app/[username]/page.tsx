import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProfileView from '@/components/profile/ProfileView';
import { findPublic, publicProfile } from '@/lib/data';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ username: string }>; searchParams: Promise<{ preview?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = findPublic((await params).username);
  if (!u) return { title: 'Not found • zyo.lol' };
  const p = publicProfile(u); const s = p.settings;
  const title = `${s.seoTitle || s.displayName || p.username} | zyo.lol`;
  const description = s.seoDescription || s.bio || `${p.username} on zyo.lol`;
  const image = s.ogImage || s.banner || s.avatar;
  return { title, description, openGraph: { title, description, images: image ? [image] : undefined }, icons: s.favicon ? { icon: s.favicon } : undefined };
}
export default async function Page({ params, searchParams }: Props) {
  const u = findPublic((await params).username);
  if (!u) notFound();
  return <ProfileView data={publicProfile(u)} preview={(await searchParams).preview === '1'} />;
}
