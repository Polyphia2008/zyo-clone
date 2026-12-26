'use client';
import * as Dialog from '@radix-ui/react-dialog';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Popover from '@radix-ui/react-popover';
import * as Avatar from '@radix-ui/react-avatar';
import { AppWindow, Award, BarChart3, ChevronRight, ChevronsUpDown, Crown, ExternalLink, Globe, Grid2x2, LayoutDashboard, LayoutTemplate, LogOut, Monitor, Music, PanelLeft, RefreshCw, Settings, Share2, Shield, SlidersHorizontal, Smartphone, Tags, User, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/client';
import { Logo } from '../site/Site';
import { DashProvider, useDash } from './store';

const ACCOUNT = [['/dashboard', 'Overview', LayoutDashboard], ['/dashboard/analytics', 'Analytics', BarChart3], ['/dashboard/badge', 'Badge', Award], ['/dashboard/setting', 'Setting', Settings]] as const;
const CUSTOM = [['/dashboard/customize', 'Customize', SlidersHorizontal], ['/dashboard/metadata', 'Metadata', Tags], ['/dashboard/socials', 'Socials', Share2], ['/dashboard/layouts', 'Layout', Grid2x2], ['/dashboard/widgets', 'Widgets', AppWindow], ['/dashboard/music', 'Music', Music], ['/dashboard/templates', 'Template', LayoutTemplate]] as const;
const DESC: Record<string, string> = {
  '/dashboard': 'Overview, profile identity, completion progress, and connections.', '/dashboard/analytics': 'Track profile views, audience insights, and engagement.',
  '/dashboard/badge': 'Manage your badges and how they appear on your profile.', '/dashboard/setting': 'Manage your account profile, official domains, and password.',
  '/dashboard/customize': 'Edit your profile assets, information, layout, colors, and effects.', '/dashboard/metadata': 'Choose how your profile looks in a browser tab and when its link is shared.',
  '/dashboard/socials': 'Add, reorder, and style the social links on your profile.', '/dashboard/layouts': 'Pick the structure of your profile.',
  '/dashboard/widgets': 'Add, edit, and arrange the widgets on your profile.', '/dashboard/music': 'Manage your playlist, cover art and synced lyrics.', '/dashboard/templates': 'Browse and apply color themes.',
};

async function logout() {
  try { await api('/api/auth/logout', 'POST'); toast.success('Signed out'); location.assign('/login'); }
  catch (e) { toast.error((e as Error).message); }
}
function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const { user } = useDash();
  const group = (title: string, items: readonly (readonly [string, string, React.ElementType])[]) => (
    <div className="side-group"><small>{title}</small>{items.map(([href, label, Icon]) => <Link key={href} href={href} onClick={onNavigate} aria-current={path === href ? 'page' : undefined}><Icon size={16} />{label}</Link>)}</div>
  );
  return (<>
    <div className="side-logo"><Logo /></div>
    {group('Account', ACCOUNT)}{group('Customization', CUSTOM)}
    <div className="side-group"><small>Premium</small><Link href="/pricing"><Crown size={16} />Get Premium</Link>{user.role === 'ADMIN' && <Link href="/admin"><Shield size={16} />Admin</Link>}</div>
    <div className="side-foot"><a href={`/${user.username}`} target="_blank" rel="noreferrer" className="btn block"><ExternalLink size={14} />View Profile</a><button className="btn block" onClick={logout}><LogOut size={14} />Log out</button></div>
  </>);
}

function Preview() {
  const { user, draft, version } = useDash();
  const frame = useRef<HTMLIFrameElement>(null);
  const [desktop, setDesktop] = useState(false);
  const [nonce, setNonce] = useState(0);
  const post = () => frame.current?.contentWindow?.postMessage({ type: 'zyo-preview', settings: draft }, location.origin);
  useEffect(post, [draft]);
  useEffect(() => {
    const on = (e: MessageEvent) => { if (e.origin === location.origin && e.data?.type === 'zyo-ready') post(); };
    addEventListener('message', on); return () => removeEventListener('message', on);
  });
  return (
    <aside className="preview">
      <div className="preview-top"><span className="pill"><Globe size={13} />zyo.lol/<b>{user.username}</b></span><button className="icon-btn" aria-label="Reload preview" onClick={() => setNonce(nonce + 1)}><RefreshCw size={14} /></button></div>
      <div className={`device ${desktop ? 'desktop' : ''}`}><div className="device-screen"><iframe ref={frame} key={`${user.username}-${version}-${nonce}`} title="Live preview" src={`/${user.username}?preview=1`} onLoad={post} /></div></div>
      <div className="pill toggle"><button aria-label="Phone view" aria-pressed={!desktop} onClick={() => setDesktop(false)}><Smartphone size={15} /></button><button aria-label="Desktop view" aria-pressed={desktop} onClick={() => setDesktop(true)}><Monitor size={15} /></button></div>
    </aside>
  );
}

function SaveBar() {
  const { changes, draft, settings, undo, reset, save } = useDash();
  const [busy, setBusy] = useState(false);
  if (!changes.length) return null;
  const show = (v: unknown) => (Array.isArray(v) ? v.join(', ') : String(v)).slice(0, 28) || '(empty)';
  return (
    <div className="savebar" role="region" aria-label="Unsaved changes">
      <Popover.Root><Popover.Trigger className="savebar-count">You have <b>{changes.length}</b> unsaved change{changes.length > 1 ? 's' : ''}</Popover.Trigger>
        <Popover.Portal><Popover.Content className="menu changes" side="top" sideOffset={10}>{changes.map((k) => <div key={k}><span><b>{k}</b><small>{show(settings[k])} → {show(draft[k])}</small></span><button aria-label={`Undo ${k}`} onClick={() => undo(k)}><X size={13} /></button></div>)}</Popover.Content></Popover.Portal>
      </Popover.Root>
      <button className="btn" onClick={reset}>Reset</button>
      <button className="btn primary" disabled={busy} onClick={async () => { setBusy(true); await save(); setBusy(false); }}>Save Changes</button>
    </div>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { user, settings } = useDash();
  const [side, setSide] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [mobilePreview, setMobilePreview] = useState(false);
  const account = ACCOUNT.some(([h]) => h === path);
  const tabs = account ? ACCOUNT : CUSTOM;
  const current = [...ACCOUNT, ...CUSTOM].find(([h]) => h === path)?.[1] ?? '';
  return (
    <div className={`dash ${side ? '' : 'no-side'} ${account ? '' : 'with-preview'}`}>
      <aside className="side"><SideNav /></aside>
      <Dialog.Root open={drawer} onOpenChange={setDrawer}><Dialog.Portal><Dialog.Overlay className="overlay" /><Dialog.Content className="drawer" aria-describedby={undefined}><Dialog.Title className="sr">Navigation</Dialog.Title><SideNav onNavigate={() => setDrawer(false)} /></Dialog.Content></Dialog.Portal></Dialog.Root>
      <main className="panel">
        <header className="topbar">
          <button className="icon-btn" aria-label="Toggle sidebar" onClick={() => (window.innerWidth < 900 ? setDrawer(true) : setSide(!side))}><PanelLeft size={17} /></button>
          <span className="vr" />
          <DropdownMenu.Root>
            <DropdownMenu.Trigger className="profile-pick"><Avatar.Root className="mini-avatar"><Avatar.Image src={settings.avatar || undefined} alt="" /><Avatar.Fallback><User size={13} /></Avatar.Fallback></Avatar.Root><span>Original profile</span><ChevronsUpDown size={13} /></DropdownMenu.Trigger>
            <DropdownMenu.Portal><DropdownMenu.Content className="menu" sideOffset={8} align="start">
              <DropdownMenu.Label className="menu-label">@{user.username} · {user.role}</DropdownMenu.Label>
              <DropdownMenu.Item className="menu-item" asChild><a href={`/${user.username}`} target="_blank" rel="noreferrer"><ExternalLink size={13} />Open my page</a></DropdownMenu.Item>
              <DropdownMenu.Item className="menu-item" onSelect={logout}><LogOut size={13} />Log out</DropdownMenu.Item>
            </DropdownMenu.Content></DropdownMenu.Portal>
          </DropdownMenu.Root>
          <span className="crumbs"><ChevronRight size={13} />{path !== '/dashboard' && <><em>{account ? 'Account' : 'Customization'}</em><ChevronRight size={13} /></>}<b>{current}</b></span>
        </header>
        <div className="panel-body">
          <h1>{account ? 'Account' : 'Bio Link'}</h1><p className="muted">{DESC[path]}</p>
          <nav className="tabs" aria-label="Section">{tabs.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{label}</Link>)}</nav>
          {children}
        </div>
      </main>
      {!account && <>
        <div className={mobilePreview ? 'preview-wrap open' : 'preview-wrap'}><Preview /></div>
        <button className="preview-fab btn" onClick={() => setMobilePreview(!mobilePreview)}><AppWindow size={15} />{mobilePreview ? 'Close' : 'Preview'}</button>
      </>}
      <SaveBar />
    </div>
  );
}
export default function Shell({ children }: { children: React.ReactNode }) { return <DashProvider><Frame>{children}</Frame></DashProvider>; }
