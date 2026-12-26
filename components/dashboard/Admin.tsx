'use client';
import * as Tabs from '@radix-ui/react-tabs';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/client';
import { Confirm, Select } from '../ui';
import { Logo } from '../site/Site';

export default function Admin({ selfId }: { selfId: number }) {
  const [stats, setStats] = useState<Record<string, number>>({});
  const [users, setUsers] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const load = useCallback(() => Promise.all([api('/api/admin/stats'), api(`/api/admin/users?q=${encodeURIComponent(q)}`), api('/api/admin/reports')])
    .then(([s, u, r]) => { setStats(s); setUsers(u); setReports(r); }).catch((e) => toast.error(e.message)), [q]);
  useEffect(() => { const t = setTimeout(load, 200); return () => clearTimeout(t); }, [load]);
  const act = (resource: string, body: object, msg: string) => api(`/api/admin/${resource}`, 'PATCH', body).then(() => { toast.success(msg); load(); }, (e) => toast.error(e.message));
  return (
    <div className="admin">
      <header className="row between"><Logo /><Link className="btn" href="/dashboard">← Dashboard</Link></header>
      <h1>Admin</h1><p className="muted">Manage users, moderate reports and watch system statistics.</p>
      <div className="kpis">{[['Users', 'users'], ['Premium', 'premium'], ['Profile views', 'views'], ['Link clicks', 'clicks'], ['Tracks', 'tracks'], ['Links', 'links'], ['Banned', 'banned'], ['Open reports', 'openReports']].map(([l, k]) => <div className="box kpi" key={k}><small>{l}</small><strong>{stats[k]?.toLocaleString('en') ?? '…'}</strong></div>)}</div>
      <Tabs.Root defaultValue="users">
        <Tabs.List className="subtabs"><Tabs.Trigger value="users">Users</Tabs.Trigger><Tabs.Trigger value="reports">Reports ({stats.openReports ?? 0})</Tabs.Trigger></Tabs.List>
        <Tabs.Content value="users" className="box">
          <input className="input" type="search" aria-label="Search users" placeholder="Search username or email…" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="table-wrap"><table className="table"><thead><tr><th>ID</th><th>User</th><th>Role</th><th>Views</th><th>Links</th><th>Status</th><th /></tr></thead>
            <tbody>{users.map((u) => <tr key={u.id}><td>{u.id}</td><td><Link href={`/${u.username}`}>@{u.username}</Link><small className="muted">{u.email}</small></td>
              <td>{u.id === selfId ? <em className="chip blue">{u.role}</em> : <Select label={`Role of ${u.username}`} value={u.role} onChange={(role) => act('users', { id: u.id, role }, `@${u.username} is now ${role}`)} options={['USER', 'PREMIUM', 'ADMIN'].map((v) => ({ value: v, label: v }))} />}</td>
              <td>{u.views}</td><td>{u.links}</td><td><em className={`chip ${u.banned ? 'red' : 'green'}`}>{u.banned ? 'Locked' : 'Active'}</em></td>
              <td>{u.id !== selfId && <Confirm title={`${u.banned ? 'Unlock' : 'Lock'} @${u.username}?`} desc={u.banned ? 'They can sign in again.' : 'Their sessions end and the profile goes offline.'} action={u.banned ? 'Unlock' : 'Lock'} trigger={<button className={`btn ${u.banned ? '' : 'danger'}`}>{u.banned ? 'Unlock' : 'Lock'}</button>} onConfirm={() => act('users', { id: u.id, banned: !u.banned }, u.banned ? 'Account unlocked' : 'Account locked')} />}</td></tr>)}</tbody></table></div>
        </Tabs.Content>
        <Tabs.Content value="reports" className="box">
          {!reports.length && <p className="muted">No reports.</p>}
          {reports.map((r) => <div className="report" key={r.id}><div className="box-head"><b><Link href={`/${r.username}`}>@{r.username}</Link> <em className="chip">{r.status}</em></b>
            <div className="row">{r.status === 'open' ? <><button className="btn" onClick={() => act('reports', { id: r.id, status: 'resolved' }, 'Report resolved')}>Resolve</button><button className="btn" onClick={() => act('reports', { id: r.id, status: 'dismissed' }, 'Report dismissed')}>Dismiss</button></> : <button className="btn" onClick={() => act('reports', { id: r.id, status: 'open' }, 'Report reopened')}>Reopen</button>}</div></div>
            <p>{r.reason}</p>{r.links.map((l: any) => <div className="row between link-mod" key={l.id}><small>{l.platform}: {l.url}</small><button className="btn" onClick={() => act('links', { id: l.id, visible: !l.visible }, l.visible ? 'Link hidden' : 'Link restored')}>{l.visible ? 'Hide link' : 'Restore'}</button></div>)}</div>)}
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
