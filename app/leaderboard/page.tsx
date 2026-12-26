import Link from 'next/link';
import Info from '@/components/site/Info';
import { db } from '@/lib/db';
export const dynamic = 'force-dynamic';
export default function Page() {
  const rows = db().query("SELECT u.username, COUNT(e.id) views FROM users u LEFT JOIN events e ON e.user_id=u.id AND e.type='view' WHERE u.banned=0 GROUP BY u.id ORDER BY views DESC LIMIT 20").all() as { username: string; views: number }[];
  return <Info title="Leaderboard"><ol className="board">{rows.map((r, i) => <li key={r.username}><b>#{i + 1}</b><Link href={`/${r.username}`}>@{r.username}</Link><span>{r.views.toLocaleString('en')} views</span></li>)}</ol></Info>;
}
