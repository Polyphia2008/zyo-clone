'use client';
import { Check, Copy, Crown, Download, ExternalLink, Eye, Heart, Lock, Share2, User, AtSign, Grid2x2 } from 'lucide-react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/client';
import { LAYOUTS } from '@/lib/constants';
import { useDash } from './store';
import { Chart } from './Analytics';

export default function Overview() {
  const { user, settings, links, stats, premium } = useDash();
  const [qr, setQr] = useState('');
  const [series, setSeries] = useState<any[]>([]);
  const url = typeof window === 'undefined' ? '' : `${location.origin}/${user.username}`;
  useEffect(() => { QRCode.toDataURL(url, { margin: 1, width: 240 }).then(setQr); api('/api/me/analytics?days=30').then((d) => setSeries(d.series)).catch((e) => toast.error(e.message)); }, [url]);
  const done: [string, boolean, string][] = [['Upload an avatar', !!settings.avatar, '/dashboard/customize'], ['Add a background', !!settings.wallpaper || settings.bgEffect !== 'none', '/dashboard/customize'], ['Add a description', !!settings.bio, '/dashboard/customize'], ['Add socials', links.length > 0, '/dashboard/socials'], ['Reach 10 profile views', stats.views >= 10, '/dashboard/analytics']];
  const n = done.filter((d) => d[1]).length;
  const download = () => {
    const c = document.createElement('canvas'); c.width = 900; c.height = 420; const g = c.getContext('2d')!; const img = new Image();
    img.onload = () => { g.fillStyle = '#ececee'; g.fillRect(0, 0, 900, 420); g.fillStyle = '#111'; g.font = 'bold 34px sans-serif'; g.fillText('zyo.lol', 50, 70); g.fillText(`@${user.username}`, 50, 200); g.fillText(`#${user.uid}`, 50, 300); g.drawImage(img, 610, 100, 240, 240);
      const a = document.createElement('a'); a.href = c.toDataURL(); a.download = `zyo-${user.username}.png`; a.click(); toast.success('Share card downloaded'); };
    img.src = qr;
  };
  const stat = (Icon: React.ElementType, label: string, value: string, chip: string) => <div className="box stat"><span className="ico"><Icon size={15} /></span><span className="muted">{label}</span><em>{chip}</em><strong>{value}</strong></div>;
  const manage: [React.ElementType, string, string, string, string][] = [[User, 'Username', user.username, 'Change Username', '/dashboard/setting'], [Grid2x2, 'Layout', LAYOUTS.find((l) => l.id === settings.layout)?.name ?? '', 'Change Layout', '/dashboard/layouts'], [Lock, 'Password and email', 'Login details', 'Settings', '/dashboard/setting']];
  return (<>
    <div className="who">{settings.avatar ? <img src={settings.avatar} alt="" /> : <span><User /></span>}<div><h2>{settings.displayName}</h2><p className="muted">zyo.lol/{user.username} · UID {user.uid}</p></div>
      <a className="btn primary" href={`/${user.username}`} target="_blank" rel="noreferrer"><ExternalLink size={14} />Open my page</a></div>
    <div className="overview">
      <div className="col">
        <div className="share">
          <div className="share-top"><b>zyo.lol</b><em>{user.role === 'ADMIN' ? 'STAFF' : user.role === 'PREMIUM' ? 'PREMIUM' : 'MEMBER'}</em></div>
          <div><small>USERNAME</small><strong>@{user.username}</strong><small>USER ID</small><strong>#{user.uid}</strong></div>
          {qr && <img src={qr} alt="Profile QR code" />}
          <div className="row"><button className="btn dark" onClick={() => navigator.clipboard.writeText(url).then(() => toast.success('Profile link copied'), () => toast.error('Clipboard is blocked'))}><Copy size={13} />Copy link</button><button className="btn link" onClick={download}><Download size={13} />Download image</button></div>
        </div>
        <div className="stats">{stat(Eye, 'Profile Views', stats.views.toLocaleString('en'), `+${stats.viewsWeek} this week`)}{stat(Heart, 'Total Like', stats.likes.toLocaleString('en'), `+${stats.likesWeek} this week`)}{stat(Crown, 'Plan', premium ? 'Premium' : 'Free', user.role)}{stat(Share2, 'Social Links', String(links.length), `${links.filter((l) => l.visible).length} visible`)}</div>
        <div className="box"><div className="box-head"><div><h3>Profile views</h3><small className="muted">Last 30 days</small></div><Link href="/dashboard/analytics" className="textlink">View More ›</Link></div><Chart data={series} k="view" /></div>
      </div>
      <div className="col">
        <div className="box"><h3>Account Manager</h3>{manage.map(([Icon, label, value, btn, href]) => <div className="line" key={label}><span className="ico"><Icon size={15} /></span><div><small className="muted">{label}</small><b>{value}</b></div><Link className="btn" href={href}>{btn}</Link></div>)}
          {!premium && <div className="line"><span className="ico"><AtSign size={15} /></span><div><small className="muted">Premium</small><b>Unlock everything</b></div><Link className="btn primary" href="/dashboard/setting">Upgrade</Link></div>}</div>
        <div className="box"><div className="box-head"><h3>Profile Completion</h3><small className="muted">{n} of {done.length}</small></div>
          <div className="progress">{done.map((d, i) => <i key={i} className={i < n ? 'on' : ''} />)}</div>
          <ul className="todo">{done.map(([label, ok, href]) => <li key={label} className={ok ? 'ok' : ''}><Check size={14} /><Link href={href}>{label}</Link></li>)}</ul></div>
      </div>
    </div>
  </>);
}
