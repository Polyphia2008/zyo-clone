import { handle, requireUser } from '@/lib/api';
import { db } from '@/lib/db';

export const GET = handle(async (req) => {
  const u = await requireUser();
  const days = [7, 30, 90].includes(Number(new URL(req.url).searchParams.get('days'))) ? Number(new URL(req.url).searchParams.get('days')) : 7;
  const day = 864e5;
  const start = Math.floor(Date.now() / day) * day - (days - 1) * day;
  const rows = db().query('SELECT CAST((created_at-?)/86400000 AS INT) d, type, COUNT(*) n FROM events WHERE user_id=? AND created_at>=? GROUP BY d,type').all(start, u.id, start) as { d: number; type: string; n: number }[];
  const series = Array.from({ length: days }, (_, i) => ({ date: new Date(start + i * day).toISOString().slice(5, 10), view: 0, click: 0, like: 0 }));
  for (const r of rows) if (series[r.d]) (series[r.d] as any)[r.type] = r.n;
  const views = series.reduce((a, s) => a + s.view, 0), clicks = series.reduce((a, s) => a + s.click, 0);
  return {
    days, series, views, clicks,
    unique: (db().query("SELECT COUNT(DISTINCT visitor) n FROM events WHERE user_id=? AND type='view' AND created_at>=?").get(u.id, start) as { n: number }).n,
    totalViews: (db().query("SELECT COUNT(*) n FROM events WHERE user_id=? AND type='view'").get(u.id) as { n: number }).n,
    referrers: db().query("SELECT referrer name, COUNT(*) n FROM events WHERE user_id=? AND type='view' AND created_at>=? GROUP BY referrer ORDER BY n DESC LIMIT 6").all(u.id, start),
    links: db().query("SELECT l.id,l.platform,l.url,COUNT(e.id) n FROM links l LEFT JOIN events e ON e.link_id=l.id AND e.type='click' AND e.created_at>=? WHERE l.user_id=? GROUP BY l.id ORDER BY n DESC LIMIT 8").all(start, u.id),
  };
});
