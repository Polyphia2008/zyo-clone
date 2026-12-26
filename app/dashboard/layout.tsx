import { redirect } from 'next/navigation';
import Shell from '@/components/dashboard/Shell';
import { currentUser } from '@/lib/auth';
export const metadata = { title: 'Dashboard • zyo.lol' };
export default async function Layout({ children }: { children: React.ReactNode }) {
  if (!(await currentUser())) redirect('/login');
  return <Shell>{children}</Shell>;
}
