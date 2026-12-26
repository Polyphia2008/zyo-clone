'use client';
import { Check, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { LAYOUTS } from '@/lib/constants';
import { useDash } from './store';
export default function Layouts() {
  const { draft, set, premium } = useDash();
  return (
    <div className="box"><h3 className="rule caps">LAYOUT PRESET</h3><div className="layout-picker">
      {LAYOUTS.map((l) => (
        <button key={l.id} className="layout-card" aria-pressed={draft.layout === l.id} onClick={() => (l.premium && !premium ? toast.warning(`${l.name} needs Premium`) : set('layout', l.id))}>
          <div className={`mock mock-${l.id}`}><div><i /><span /><span /></div><b /><b /></div>
          {draft.layout === l.id && <em><Check size={13} /></em>}
          <strong>{l.name}{l.premium && !premium && <Lock size={12} />}</strong><small>{l.desc}</small>
        </button>))}
    </div></div>
  );
}
