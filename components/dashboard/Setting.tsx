'use client';
import { AtSign, Calendar, Copy, Eye, IdCard, Key, LogOut, Mail, Pencil, Star, User } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { api } from '@/lib/client';
import { Confirm, Modal } from '../ui';
import { useDash } from './store';

function Change({ kind }: { kind: 'username' | 'email' | 'password' }) {
  const { run } = useDash();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [current, setCurrent] = useState('');
  const [again, setAgain] = useState('');
  const title = `Change ${kind}`;
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (kind === 'password' && value !== again) return void toast.warning('The new passwords do not match');
    const ok = await run(() => api('/api/me/account', 'PATCH', { action: kind, [kind]: value, ...(kind !== 'username' && { current }) }), `${kind[0].toUpperCase()}${kind.slice(1)} updated`);
    if (ok) { setOpen(false); setValue(''); setCurrent(''); setAgain(''); }
  }
  return (
    <Modal open={open} onOpenChange={setOpen} title={title} desc={kind === 'username' ? 'Your old link stops working after the change.' : 'Confirm with your current password.'} trigger={<button className="btn"><Pencil size={13} />Change</button>}>
      <form className="form" onSubmit={submit}>
        {kind !== 'username' && <label>Current password<input className="input" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} /></label>}
        <label>New {kind}<input className="input" type={kind === 'username' ? 'text' : kind} autoComplete={kind === 'password' ? 'new-password' : 'off'} required value={value} onChange={(e) => setValue(e.target.value)} /></label>
        {kind === 'password' && <label>Repeat new password<input className="input" type="password" autoComplete="new-password" required value={again} onChange={(e) => setAgain(e.target.value)} /></label>}
        <button className="btn primary block">Save Changes</button>
      </form>
    </Modal>
  );
}
export default function Setting() {
  const { user, settings, premium, run } = useDash();
  const url = typeof window === 'undefined' ? '' : `${location.origin}/${user.username}`;
  const row = (Icon: React.ElementType, label: string, value: React.ReactNode, action: React.ReactNode) => <div className="line card"><span className="ico"><Icon size={16} /></span><div><b>{label}</b><small className="muted">{value}</small></div>{action}</div>;
  return (
    <div className="split">
      <div className="col">
        <div className="box"><div className="box-head"><h3>Profile Information</h3><small className="muted">Identity and contact details</small></div>
          {row(User, 'Username', user.username, <Change kind="username" />)}
          {row(IdCard, 'Display Name', settings.displayName, <Link className="btn" href="/dashboard/customize"><Pencil size={13} />Change</Link>)}
          {row(Mail, 'Email Address', user.email, <Change kind="email" />)}
          {row(Key, 'Password', 'At least 9 characters', <Change kind="password" />)}
        </div>
        <div className="box"><h3>Domains &amp; Profile URLs</h3>{row(AtSign, 'Profile URL', url, <button className="btn" onClick={() => navigator.clipboard.writeText(url).then(() => toast.success('Link copied'), () => toast.error('Clipboard is blocked'))}><Copy size={13} />Copy</button>)}</div>
      </div>
      <div className="col">
        <div className="box"><h3>Account Info</h3>
          {row(Star, 'Premium', premium ? 'Active' : 'Not active', premium ? <em className="chip blue">Active</em> : <Confirm title="Activate demo Premium?" desc="This is a demo upgrade. No payment is taken." action="Activate" trigger={<button className="btn primary">Upgrade</button>} onConfirm={() => run(() => api('/api/me/account', 'PATCH', { action: 'premium' }), 'Premium activated')} />)}
          {row(Calendar, 'Member Since', new Date(user.createdAt).toLocaleDateString('en-US', { dateStyle: 'long' }), null)}
          <a className="btn block" href={`/${user.username}`} target="_blank" rel="noreferrer"><Eye size={14} />View Public Profile</a>
          <button className="btn block danger" onClick={() => api('/api/auth/logout', 'POST').then(() => location.assign('/login'), (e) => toast.error(e.message))}><LogOut size={14} />Log out</button>
        </div>
      </div>
    </div>
  );
}
