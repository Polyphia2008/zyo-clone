'use client';
import * as Tabs from '@radix-ui/react-tabs';
import { BarChart3, Calendar, Eye, LayoutGrid, MousePointerClick } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/client';
import { Select, Tip } from '../ui';
import { platformInfo } from '../profile/icons';

export function Chart({ data, k }: { data: any[]; k: 'view' | 'click' | 'like' }) {
  const max = Math.max(1, ...data.map((d) => d[k]));
  return (
    <div className="chart"><div className="chart-y"><span>{max}</span><span>{Math.round(max / 2)}</span><span>0</span></div>
      <div className="chart-bars">{data.map((d) => <Tip key={d.date} label={`${d.date}: ${d[k]} ${k}${d[k] === 1 ? '' : 's'}`}><div tabIndex={0}><i style={{ height: `${(d[k] / max) * 100}%` }} /></div></Tip>)}</div>
      <div className="chart-x"><span>{data[0]?.date}</span><span>{data.at(-1)?.date}</span></div>
    </div>
  );
}
export default function Analytics() {
  const [days, setDays] = useState('7');
  const [d, setD] = useState<any>(null);
  useEffect(() => { api(`/api/me/analytics?days=${days}`).then(setD).catch((e) => toast.error(e.message)); }, [days]);
  const card = (label: string, value: string, note: string, Icon: React.ElementType) => <div className="box kpi"><small>{label}</small><strong>{value}</strong><span>{note}</span><i><Icon size={16} /></i></div>;
  return (<>
    <fieldset className="box"><legend>Time Range</legend><div className="range"><Calendar size={15} /><Select label="Time range" value={days} onChange={setDays} options={[7, 30, 90].map((n) => ({ value: String(n), label: `Last ${n} days` }))} /></div></fieldset>
    {!d ? <p className="muted" role="status">Loading analytics…</p> : <>
      <div className="kpis">
        {card('TOTAL LINK CLICKS', String(d.clicks), `In the last ${d.days} days`, MousePointerClick)}
        {card('CLICK RATE', `${d.views ? ((d.clicks / d.views) * 100).toFixed(2) : '0.00'}%`, `${d.clicks} clicks / ${d.views} views`, LayoutGrid)}
        {card('PROFILE VIEWS', d.totalViews.toLocaleString('en'), `+${d.views} in this range`, Eye)}
        {card('AVERAGE DAILY VIEWS', (d.views / d.days).toFixed(1), `Unique visitors: ${d.unique}`, BarChart3)}
      </div>
      <Tabs.Root defaultValue="view" className="box">
        <Tabs.List className="seg" aria-label="Metric"><Tabs.Trigger value="view">Views</Tabs.Trigger><Tabs.Trigger value="click">Clicks</Tabs.Trigger><Tabs.Trigger value="like">Likes</Tabs.Trigger></Tabs.List>
        {(['view', 'click', 'like'] as const).map((k) => <Tabs.Content key={k} value={k}><Chart data={d.series} k={k} /></Tabs.Content>)}
      </Tabs.Root>
      <div className="two">
        <div className="box"><h3>Traffic sources</h3>{d.referrers.length ? d.referrers.map((r: any) => <div className="meter" key={r.name}><span>{r.name}</span><b>{r.n}</b><i style={{ width: `${(r.n / d.referrers[0].n) * 100}%` }} /></div>) : <p className="muted">No visits yet.</p>}</div>
        <div className="box"><h3>Top clicked links</h3>{d.links.length ? d.links.map((l: any) => <div className="meter" key={l.id}><span>{platformInfo(l.platform)[0]} · {l.url}</span><b>{l.n}</b><i style={{ width: `${(l.n / Math.max(1, d.links[0].n)) * 100}%` }} /></div>) : <p className="muted">No links yet.</p>}</div>
      </div>
    </>}
  </>);
}
