'use client';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Tabs from '@radix-ui/react-tabs';
import { Ellipsis, Eye, EyeOff, Link2, Pencil, Plus, Text, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { api } from '@/lib/client';
import { PLATFORMS } from '@/lib/constants';
import type { Link } from '@/lib/schema';
import { platformInfo } from '../profile/icons';
import { Confirm, Modal } from '../ui';
import { Sortable } from './Sortable';
import { useDash } from './store';

function Editor({ link, close }: { link: Partial<Link>; close: () => void }) {
  const { run } = useDash();
  const [f, setF] = useState({ platform: link.platform ?? 'x', mode: link.mode ?? 'link', title: link.title ?? '', url: link.url ?? '' });
  const [label, Icon] = platformInfo(f.platform);
  return (
    <form className="form" onSubmit={async (e) => {
      e.preventDefault();
      if (await run(() => (link.id ? api(`/api/me/items/links/${link.id}`, 'PATCH', f) : api('/api/me/items/links', 'POST', f)), link.id ? 'Social updated' : 'Social added')) close();
    }}>
      <div className="platforms">{PLATFORMS.map((p) => { const [name, I, color] = platformInfo(p); return <button type="button" key={p} aria-label={name} title={name} aria-pressed={f.platform === p} onClick={() => setF({ ...f, platform: p })}><I style={{ color }} /></button>; })}</div>
      <span>Social Mode</span>
      <Tabs.Root value={f.mode} onValueChange={(mode) => setF({ ...f, mode })}><Tabs.List className="seg full"><Tabs.Trigger value="text"><Text size={13} />Text</Tabs.Trigger><Tabs.Trigger value="link"><Link2 size={13} />Link</Tabs.Trigger></Tabs.List></Tabs.Root>
      <label>Title (optional)<input className="input" maxLength={60} placeholder={label} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
      <label>Source<span className="input-icon"><Icon /><input className="input" required maxLength={255} placeholder={f.mode === 'text' ? 'username or address' : f.platform === 'email' ? 'you@example.com' : 'https://…'} value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} /></span></label>
      <button className="btn block">Submit</button>
    </form>
  );
}
export default function Socials() {
  const { links, run } = useDash();
  const [edit, setEdit] = useState<Partial<Link> | null>(null);
  return (<>
    <div className="section-head"><span>SOCIALS ({links.length})</span><button className="btn" onClick={() => setEdit({})}><Plus size={14} />Add Social</button></div>
    {!links.length && <div className="empty"><Link2 /><p>No socials yet. Add your first link.</p></div>}
    <Sortable items={links} resource="links" className="social-grid" render={(l) => { const [label, Icon, color] = platformInfo(l.platform); return (
      <div className={`social-card ${l.visible ? '' : 'hidden'}`}>
        <div className="box-head"><b>{l.title || label} {!l.visible && <em className="chip">Hide</em>} <em className="chip">{l.clicks} clicks</em></b>
          <div className="row"><button className="icon-btn" aria-label={`Edit ${label}`} onClick={() => setEdit(l)}><Pencil size={13} /></button>
            <DropdownMenu.Root><DropdownMenu.Trigger className="icon-btn" aria-label={`${label} options`}><Ellipsis size={14} /></DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content className="menu" align="end">
              <DropdownMenu.Item className="menu-item" onSelect={() => run(() => api(`/api/me/items/links/${l.id}`, 'PATCH', { visible: !l.visible }), l.visible ? 'Social hidden' : 'Social visible')}>{l.visible ? <><EyeOff size={13} />Hide Social</> : <><Eye size={13} />Show Social</>}</DropdownMenu.Item>
            </DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root>
            <Confirm title="Delete social?" desc="This cannot be undone." onConfirm={() => run(() => api(`/api/me/items/links/${l.id}`, 'DELETE'), 'Social deleted')} trigger={<button className="icon-btn" aria-label={`Delete ${label}`}><Trash2 size={13} /></button>} />
          </div></div>
        <div className="source"><Icon style={{ color }} /><span>{l.url.replace(/^https?:\/\//, '')}</span></div>
      </div>); }} />
    <Modal open={!!edit} onOpenChange={(o) => !o && setEdit(null)} title={edit?.id ? 'Edit Social' : 'Add Social'}>{edit && <Editor link={edit} close={() => setEdit(null)} />}</Modal>
  </>);
}
