'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/client';
import { isPremium } from '@/lib/constants';
import type { Link, ProfileSettings, Track, Widget } from '@/lib/schema';

export type Me = {
  user: { uid: number; email: string; username: string; role: 'USER' | 'PREMIUM' | 'ADMIN'; createdAt: number };
  settings: ProfileSettings; links: Link[]; tracks: Track[]; widgets: Widget[];
  stats: { views: number; viewsWeek: number; likes: number; likesWeek: number };
};
type Ctx = Me & {
  premium: boolean; draft: ProfileSettings; changes: (keyof ProfileSettings)[]; version: number;
  set: <K extends keyof ProfileSettings>(k: K, v: ProfileSettings[K]) => void;
  undo: (k: keyof ProfileSettings) => void; reset: () => void; save: () => Promise<void>; reload: () => Promise<void>;
  /** Run a mutation, toast the result, refresh data. */
  run: (job: () => Promise<unknown>, success: string) => Promise<boolean>;
};
const C = createContext<Ctx | null>(null);
export const useDash = () => useContext(C)!;

export function DashProvider({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [edits, setEdits] = useState<Partial<ProfileSettings>>({});
  const [version, setVersion] = useState(0);
  const reload = useCallback(async () => {
    try { setMe(await api<Me>('/api/me')); setVersion((v) => v + 1); }
    catch (e) { toast.error((e as Error).message); if ((e as Error).message === 'Please sign in') location.assign('/login'); }
  }, []);
  useEffect(() => { reload(); }, [reload]);
  const draft = useMemo(() => ({ ...me?.settings, ...edits }) as ProfileSettings, [me, edits]);
  const changes = (Object.keys(edits) as (keyof ProfileSettings)[]).filter((k) => me && JSON.stringify(edits[k]) !== JSON.stringify(me.settings[k]));
  useEffect(() => {
    if (!changes.length) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', warn); return () => removeEventListener('beforeunload', warn);
  }, [changes.length]);
  if (!me) return <div className="dash-loading" role="status">Loading your dashboard…</div>;
  const ctx: Ctx = {
    ...me, premium: isPremium(me.user.role), draft, changes, version, reload,
    set: (k, v) => setEdits((e) => ({ ...e, [k]: v })),
    undo: (k) => setEdits((e) => { const n = { ...e }; delete n[k]; return n; }),
    reset: () => { setEdits({}); toast.info('Changes reverted'); },
    save: async () => {
      try {
        await api('/api/me', 'PATCH', Object.fromEntries(changes.map((k) => [k, draft[k]])));
        await reload(); setEdits({}); toast.success('Changes saved');
      } catch (e) { toast.error((e as Error).message); }
    },
    run: async (job, success) => {
      try { await job(); await reload(); toast.success(success); return true; }
      catch (e) { toast.error((e as Error).message); return false; }
    },
  };
  return <C.Provider value={ctx}>{children}</C.Provider>;
}
