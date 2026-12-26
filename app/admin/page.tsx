import { redirect } from 'next/navigation';
import Admin from '@/components/dashboard/Admin';
import { currentUser } from '@/lib/auth';
export const metadata = { title: 'Admin • zyo.lol' };
export default async function Page() {
  const u = await currentUser();
  if (!u) redirect('/login');
  if (u.role !== 'ADMIN') redirect('/dashboard');
  return <Admin selfId={u.id} />;
}
