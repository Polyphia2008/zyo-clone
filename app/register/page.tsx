import Auth from '@/components/site/Auth';
export const metadata = { title: 'Create Account • zyo.lol' };
export default async function Page({ searchParams }: { searchParams: Promise<{ username?: string }> }) {
  const { username } = await searchParams;
  return <Auth mode="register" initialUsername={typeof username === 'string' ? username.slice(0, 20) : ''} />;
}
