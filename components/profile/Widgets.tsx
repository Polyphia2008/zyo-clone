'use client';
import { useEffect, useState } from 'react';
import type { Widget } from '@/lib/schema';

export function Clock({ city, timezone }: { city: string; timezone: string }) {
  const [now, setNow] = useState<Date | null>(null); // client only: avoids hydration mismatch
  useEffect(() => { setNow(new Date()); const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  const part = (o: Intl.DateTimeFormatOptions) => (now ? new Intl.DateTimeFormat('en-US', { timeZone: timezone, ...o }).format(now) : '');
  const [h, m, s] = now ? part({ hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).split(':').map(Number) : [0, 0, 0];
  const hand = (deg: number, len: number, w: number) => <line x1="32" y1="32" x2="32" y2={32 - len} stroke="#111" strokeWidth={w} strokeLinecap="round" transform={`rotate(${deg} 32 32)`} />;
  return (
    <div className="w-card w-clock">
      <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden><circle cx="32" cy="32" r="31" fill="#f4f4f5" />{hand((h % 12) * 30 + m / 2, 15, 3)}{hand(m * 6, 22, 2.2)}{hand(s * 6, 24, 1)}<circle cx="32" cy="32" r="2.4" fill="#111" /></svg>
      <div><small>{city}</small><b>{now ? part({ hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }) : '--:--:--'}</b><span>{part({ weekday: 'short', month: 'short', day: 'numeric' })} {now && '• '}{part({ timeZoneName: 'shortOffset' }).split(', ')[1]}</span></div>
    </div>
  );
}
const STATUS: Record<string, string> = { online: '#23a55a', idle: '#f0b232', dnd: '#f23f43', offline: '#80848e' };
const daysSince = (d: string) => Math.max(0, Math.floor((Date.now() - new Date(d).getTime()) / 864e5));

export default function WidgetCard({ w, me }: { w: Widget; me: { name: string; avatar: string } }) {
  const c = w.config;
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => { if (c.since) setDays(daysSince(c.since)); }, [c.since]);
  if (w.type === 'clock') return <Clock city={c.city || 'Local'} timezone={c.timezone || 'UTC'} />;
  if (w.type === 'discord') return (
    <div className="w-card">
      <span className="w-avatar"><img src={c.avatar || me.avatar || '/seed/partner.svg'} alt="" /><i style={{ background: STATUS[c.status || 'offline'] }} title={c.status} /></span>
      <div><b>{c.username || me.name}</b><span>{c.activity || 'currently idle'}</span><small>Discord · {c.status || 'offline'}</small></div>
    </div>
  );
  if (w.type === 'couple') return (
    <div className="w-card w-couple">
      <figure><img src={me.avatar || '/seed/partner.svg'} alt="" /><figcaption>{me.name}</figcaption></figure>
      <div><p>{(c.message || 'together for ${day} days').replaceAll('${day}', days === null ? '…' : String(days))}</p><span className="heart">♥</span><b>{days === null ? '' : `${days} days`}</b></div>
      <figure><img src={c.partnerAvatar || '/seed/partner.svg'} alt="" /><figcaption>{c.partner || '???'}</figcaption></figure>
    </div>
  );
  return <div className="w-card w-about"><div><b>{c.title || 'About'}</b><p>{c.body}</p></div></div>;
}
