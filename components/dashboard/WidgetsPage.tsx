'use client';
import { ArrowLeft, Clock3, Eye, EyeOff, Heart, Info, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { FaDiscord } from 'react-icons/fa6';
import { api } from '@/lib/client';
import { LIMITS } from '@/lib/constants';
import type { Widget } from '@/lib/schema';
import WidgetCard from '../profile/Widgets';
import { Confirm, Select, Upload } from '../ui';
import { Sortable } from './Sortable';
import { useDash } from './store';

const TYPES = { discord: ['Discord Presence', FaDiscord, '#5865f2'], clock: ['Clock', Clock3, '#2f6df6'], couple: ['Couple Days', Heart, '#e11d48'], about: ['About / Note', Info, '#0f766e'] } as const;
const DEFAULTS: Record<string, Record<string, string>> = { discord: { status: 'online' }, clock: { city: 'Ho Chi Minh City', timezone: 'Asia/Ho_Chi_Minh' }, couple: { message: 'together for ${day} days' }, about: { title: 'About' } };
const ZONES = ['Asia/Ho_Chi_Minh', 'Asia/Tokyo', 'Asia/Seoul', 'Asia/Singapore', 'Asia/Kolkata', 'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'America/New_York', 'America/Chicago', 'America/Los_Angeles', 'Australia/Sydney', 'UTC'];

function Editor({ widget, back }: { widget: Partial<Widget> & { type: string }; back: () => void }) {
  const { run, settings } = useDash();
  const [type, setType] = useState(widget.type);
  const [c, setC] = useState<Record<string, string>>(widget.config ?? DEFAULTS[type]);
  const input = (key: string, label: string, max: number, type_ = 'text') => <label>{label}<input className="input" type={type_} maxLength={max} value={c[key] ?? ''} onChange={(e) => setC({ ...c, [key]: e.target.value })} /></label>;
  const avatar = (key: string, label: string) => <div className="row between"><span>{label}</span><div className="row">{c[key] && <img className="thumb" src={c[key]} alt="" />}<Upload onDone={(u) => setC((v) => ({ ...v, [key]: u }))} /></div></div>;
  return (
    <div className="box">
      <button className="btn" onClick={back}><ArrowLeft size={14} />Back to Widgets</button>
      {!widget.id && <div className="widget-types">{Object.entries(TYPES).map(([id, [name, I, color]]) => <button key={id} aria-pressed={type === id} style={{ ['--c' as string]: color }} onClick={() => { setType(id); setC(DEFAULTS[id]); }}><Plus size={13} /><I size={18} /><span>{name}</span></button>)}</div>}
      <div className="two">
        <form className="form" onSubmit={async (e) => {
          e.preventDefault();
          const config = Object.fromEntries(Object.entries(c).filter(([, v]) => v !== ''));
          if (await run(() => (widget.id ? api(`/api/me/items/widgets/${widget.id}`, 'PATCH', { config }) : api('/api/me/items/widgets', 'POST', { type, config })), widget.id ? 'Widget updated' : 'Widget added')) back();
        }}>
          {type === 'discord' && <><p className="note">Mock presence: you type what visitors see. No Discord account is contacted.</p>{input('username', 'Username', 40)}<label>Status<Select label="Status" value={c.status ?? 'online'} onChange={(v) => setC({ ...c, status: v })} options={['online', 'idle', 'dnd', 'offline'].map((v) => ({ value: v, label: v }))} /></label>{input('activity', 'Custom Idle Text', 80)}{avatar('avatar', 'Avatar')}</>}
          {type === 'clock' && <>{input('city', 'City label', 40)}<label>Time zone<Select label="Time zone" value={c.timezone ?? 'UTC'} onChange={(v) => setC({ ...c, timezone: v })} options={ZONES.map((v) => ({ value: v, label: v }))} /></label></>}
          {type === 'couple' && <>{input('partner', 'Partner name', 40)}{input('since', 'Start date', 10, 'date')}{input('message', 'Love Message (${day} = days)', 120)}{avatar('partnerAvatar', 'Partner avatar')}</>}
          {type === 'about' && <>{input('title', 'Title', 40)}<label>Text<textarea className="input" rows={4} maxLength={400} value={c.body ?? ''} onChange={(e) => setC({ ...c, body: e.target.value })} /></label></>}
          <button className="btn primary block">{widget.id ? 'Save Widget' : 'Add Widget'}</button>
        </form>
        <div className="widget-preview"><b>{TYPES[type as keyof typeof TYPES][0]} Preview</b><WidgetCard w={{ id: 0, type, config: c, visible: true }} me={{ name: settings.displayName, avatar: settings.avatar }} /></div>
      </div>
    </div>
  );
}
export default function WidgetsPage() {
  const { widgets, premium, run } = useDash();
  const [edit, setEdit] = useState<(Partial<Widget> & { type: string }) | null>(null);
  if (edit) return <Editor widget={edit} back={() => setEdit(null)} />;
  return (
    <div className="box">
      <div className="box-head"><h3>Widgets <em className="chip">{widgets.length} / {LIMITS[premium ? 'premium' : 'free'].widgets}</em></h3><button className="btn" onClick={() => setEdit({ type: 'discord' })}><Plus size={14} />Add Widget</button></div>
      {!widgets.length && <div className="empty"><Info /><p>No widgets yet.</p></div>}
      <Sortable items={widgets} resource="widgets" className="col" render={(w) => { const [name, I, color] = TYPES[w.type as keyof typeof TYPES]; return (
        <div className={`widget-row ${w.visible ? '' : 'hidden'}`}><i style={{ background: color }}><I size={18} /></i>
          <div><b>{name} {!w.visible && <em className="chip">Hide</em>}</b><small className="muted">{w.config.username || w.config.city || w.config.partner || w.config.title}</small></div>
          <button className="icon-btn" aria-label={`Edit ${name}`} onClick={() => setEdit(w)}><Pencil size={13} /></button>
          <button className="icon-btn" aria-label={w.visible ? `Hide ${name}` : `Show ${name}`} onClick={() => run(() => api(`/api/me/items/widgets/${w.id}`, 'PATCH', { visible: !w.visible }), w.visible ? 'Widget hidden' : 'Widget visible')}>{w.visible ? <Eye size={13} /> : <EyeOff size={13} />}</button>
          <Confirm title="Delete widget?" desc="This cannot be undone." onConfirm={() => run(() => api(`/api/me/items/widgets/${w.id}`, 'DELETE'), 'Widget deleted')} trigger={<button className="icon-btn" aria-label={`Delete ${name}`}><Trash2 size={13} /></button>} />
        </div>); }} />
    </div>
  );
}
