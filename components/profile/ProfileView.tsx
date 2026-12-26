'use client';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Copy, Ellipsis, Eye, Flag, Heart, MapPin, Share2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/client';
import { FONTS } from '@/lib/constants';
import type { PublicProfile } from '@/lib/data';
import { effectiveSettings, type Link } from '@/lib/schema';
import ThreeBackground from '../ThreeBackground';
import { Modal, Tip } from '../ui';
import { PointerEffects } from './Effects';
import { platformInfo } from './icons';
import Player, { type PlayerHandle } from './Player';
import WidgetCard from './Widgets';

const rgba = (hex: string, a: number) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',')},${a})`;
const copy = (text: string, msg: string) => navigator.clipboard.writeText(text).then(() => toast.success(msg), () => toast.error('Clipboard is blocked by your browser'));

function Typewriter({ lines, speed }: { lines: string[]; speed: number }) {
  const [out, setOut] = useState('');
  useEffect(() => {
    let line = 0, n = 0, dir = 1; let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const text = lines[line]; n += dir; setOut(text.slice(0, n));
      let wait = dir > 0 ? speed : speed / 2;
      if (n >= text.length) { dir = -1; wait = 1600; } else if (n <= 0 && dir < 0) { dir = 1; line = (line + 1) % lines.length; wait = 300; }
      timer = setTimeout(tick, wait);
    };
    tick(); return () => clearTimeout(timer);
  }, [lines.join('\n'), speed]);
  return <span className="typewriter">{out}</span>;
}

export default function ProfileView({ data: initial, preview }: { data: PublicProfile; preview: boolean }) {
  const [data, setData] = useState(initial);
  const s = data.settings;
  const [entered, setEntered] = useState(!initial.settings.enterScreen || preview);
  const [views, setViews] = useState(initial.views);
  const [likes, setLikes] = useState(initial.likes);
  const [liked, setLiked] = useState(false);
  const [report, setReport] = useState(false);
  const [reason, setReason] = useState('');
  const player = useRef<PlayerHandle>(null);
  const card = useRef<HTMLDivElement>(null);
  const base = `/api/public/${data.username}`;

  useEffect(() => setData(initial), [initial]);
  useEffect(() => {
    if (!preview) { api(`${base}/view`, 'POST', { referrer: document.referrer }).then((r) => setViews(r.views)).catch(() => {}); return; }
    // Dashboard live preview: accept unsaved settings from our own origin only.
    const on = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.data?.type !== 'zyo-preview') return;
      setData((d) => ({ ...d, settings: effectiveSettings(e.data.settings, d.premium) }));
    };
    addEventListener('message', on); window.parent.postMessage({ type: 'zyo-ready' }, location.origin);
    return () => removeEventListener('message', on);
  }, [preview, base]);

  useEffect(() => {
    const title = s.seoTitle || s.displayName || data.username;
    if (preview || s.tabEffect === 'none') return;
    let n = 0;
    const id = setInterval(() => {
      n++;
      if (s.tabEffect === 'typewriter') document.title = title.slice(0, (n % (title.length + 4)) || 1);
      else if (s.tabEffect === 'marquee') { const t = `${title} • `; document.title = t.slice(n % t.length) + t.slice(0, n % t.length); }
      else document.title = n % 2 ? title : '✦';
    }, s.tabEffect === 'blink' ? 900 : 300);
    return () => { clearInterval(id); document.title = title; };
  }, [s.tabEffect, s.seoTitle, s.displayName, data.username, preview]);

  const font = FONTS.find((f) => f.id === s.font)?.css;
  const tilt = (e: React.PointerEvent) => {
    if (s.cardAnimation !== 'tilt' || e.pointerType !== 'mouse' || !card.current) return;
    const r = card.current.getBoundingClientRect();
    card.current.style.transform = `perspective(900px) rotateX(${((e.clientY - r.top) / r.height - 0.5) * -3}deg) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 4}deg)`;
  };
  async function click(l: Link) {
    if (!preview) api(`${base}/click`, 'POST', { linkId: l.id }).catch(() => {});
    if (l.mode === 'text') copy(l.url, `${platformInfo(l.platform)[0]} copied: ${l.url}`);
  }
  const href = (l: Link) => (l.platform === 'email' ? `mailto:${l.url}` : l.url);
  const icons = s.layout === 'classic' || s.layout === 'compact';
  const name = s.displayName || data.username;

  return (
    <main className={`profile layout-${s.layout} anim-${s.cardAnimation}`} style={{
      background: s.bgColor, fontFamily: font,
      ['--card' as string]: rgba(s.cardColor, s.opacity / 100), ['--blur' as string]: `${s.blur}px`, ['--radius' as string]: `${s.radius}px`,
      ['--bd' as string]: s.border ? `${s.borderWidth}px solid ${s.borderColor}` : '0px solid transparent',
      ['--accent' as string]: s.accentColor, ['--name' as string]: s.nameColor, ['--desc' as string]: s.descColor,
    }}>
      {s.customFont && s.font === 'custom' && <style>{`@font-face{font-family:'ZyoCustom';src:url('${s.customFont}')}`}</style>}
      {s.wallpaper && (/\.(mp4|webm)$/.test(s.wallpaper) ? <video className="wallpaper" src={s.wallpaper} autoPlay muted loop playsInline /> : <div className="wallpaper" style={{ backgroundImage: `url("${s.wallpaper}")` }} />)}
      <ThreeBackground effect={s.bgEffect as any} color={s.accentColor} className="fixed" />
      <PointerEffects cursor={s.cursorEffect} click={s.clickEffect} color={s.accentColor} />
      {!entered && <button className="enter" onClick={() => { setEntered(true); player.current?.play(); }}>{s.enterTitle || 'click to enter'}</button>}

      <div className={`profile-wrap ${entered ? 'entered' : ''}`} ref={card} onPointerMove={tilt} onPointerLeave={() => card.current && (card.current.style.transform = '')}>
        <section className="w-card head">
          {s.banner && <div className="banner" style={{ backgroundImage: `url("${s.banner}")` }} />}
          <DropdownMenu.Root>
            <DropdownMenu.Trigger className="head-menu" aria-label="Profile options"><Ellipsis size={18} /></DropdownMenu.Trigger>
            <DropdownMenu.Portal><DropdownMenu.Content className="menu" align="end" sideOffset={6}>
              <DropdownMenu.Item className="menu-item" onSelect={() => copy(`${location.origin}/${data.username}`, 'Profile link copied')}><Copy size={13} />Copy link</DropdownMenu.Item>
              <DropdownMenu.Item className="menu-item" onSelect={() => navigator.share ? navigator.share({ url: `${location.origin}/${data.username}` }).catch(() => {}) : copy(`${location.origin}/${data.username}`, 'Profile link copied')}><Share2 size={13} />Share</DropdownMenu.Item>
              <DropdownMenu.Item className="menu-item" onSelect={() => setReport(true)}><Flag size={13} />Report profile</DropdownMenu.Item>
            </DropdownMenu.Content></DropdownMenu.Portal>
          </DropdownMenu.Root>
          <div className="id">
            {s.avatar ? <img className={`avatar ${s.avatarShape}`} src={s.avatar} alt={`${name} avatar`} /> : <span className={`avatar ${s.avatarShape}`}>{name[0]?.toUpperCase()}</span>}
            <div className="id-text">
              <h1><span className={`fxname name-${s.nameEffect}`} data-text={name}>{name}</span>
                {data.premium && <Tip label="Premium"><span className="badge" tabIndex={0}>♛</span></Tip>}
                {data.admin && <Tip label="Staff"><span className="badge" tabIndex={0}>✪</span></Tip>}</h1>
              <p className="bio">{s.typewriter && s.typewriterLines.length ? <Typewriter lines={s.typewriterLines} speed={s.typewriterSpeed} /> : s.bio}</p>
              {s.location && <p className="loc"><MapPin size={13} />{s.location}</p>}
            </div>
          </div>
          {icons && data.links.length > 0 && <div className="socials">{data.links.map((l) => { const [label, Icon, color] = platformInfo(l.platform); return (
            <Tip key={l.id} label={l.title || label}>{l.mode === 'text'
              ? <button aria-label={label} style={{ color }} onClick={() => click(l)}><Icon /></button>
              : <a aria-label={label} style={{ color }} href={href(l)} target="_blank" rel="noopener noreferrer nofollow" onClick={() => click(l)}><Icon /></a>}</Tip>); })}</div>}
          <div className="counts">
            {s.likeSystem && <button aria-pressed={liked} aria-label="Like this profile" onClick={() => !preview && api(`${base}/like`, 'POST', {}).then((r) => { setLiked(r.liked); setLikes(r.likes); toast.success(r.liked ? 'Liked!' : 'Like removed'); }).catch((e) => toast.error(e.message))}><Heart size={15} fill="currentColor" />{likes.toLocaleString('en')}</button>}
            {!s.hideViews && <span title="Profile views"><Eye size={16} />{views.toLocaleString('en')}</span>}
          </div>
        </section>

        {!icons && data.links.length > 0 && <div className="link-list">{data.links.map((l) => { const [label, Icon, color] = platformInfo(l.platform);
          const body = <><Icon style={{ color }} /><span><b>{l.title || label}</b><small>{l.url.replace(/^https?:\/\//, '')}</small></span></>;
          return l.mode === 'text' ? <button key={l.id} className="w-card link-row" onClick={() => click(l)}>{body}</button>
            : <a key={l.id} className="w-card link-row" href={href(l)} target="_blank" rel="noopener noreferrer nofollow" onClick={() => click(l)}>{body}</a>; })}</div>}

        {data.tracks.length > 0 && <Player ref={player} key={data.tracks.map((t) => t.id).join()} tracks={data.tracks} visualizer={s.visualizer} color={s.visualizerColor} shuffle={s.shuffle} volumeControl={s.volumeControl} />}
        {data.widgets.map((w) => <WidgetCard key={w.id} w={w} me={{ name, avatar: s.avatar }} />)}
      </div>

      <Modal open={report} onOpenChange={setReport} title="Report profile" desc="Tell the moderators what is wrong.">
        <form onSubmit={(e) => { e.preventDefault(); api(`${base}/report`, 'POST', { reason }).then(() => { toast.success('Report sent'); setReport(false); setReason(''); }).catch((x) => toast.error(x.message)); }}>
          <textarea className="input" rows={4} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} aria-label="Reason" />
          <button className="btn primary block">Send report</button>
        </form>
      </Modal>
    </main>
  );
}
