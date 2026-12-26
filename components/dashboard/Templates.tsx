'use client';
import { toast } from 'sonner';
import { THEMES } from '@/lib/constants';
import { Confirm } from '../ui';
import { useDash } from './store';
export default function Templates() {
  const { set } = useDash();
  return <div className="box"><h3>Quick Themes</h3><p className="muted small">A theme replaces your current profile colors. Press Save Changes to publish it.</p><div className="themes">
    {THEMES.map((t) => <article key={t.name} style={{ background: t.bg }}><div style={{ background: t.card, borderColor: t.accent }}><i style={{ background: t.accent }} /><b style={{ color: t.name_color }}>{t.name}</b><span style={{ color: t.desc }}>your bio here</span></div>
      <Confirm title={`Apply ${t.name}?`} desc="Your current colors will be replaced." action="Apply" trigger={<button className="btn block">Use Template</button>} onConfirm={() => { set('nameColor', t.name_color); set('descColor', t.desc); set('cardColor', t.card); set('accentColor', t.accent); set('bgColor', t.bg); toast.info(`${t.name} applied to the preview`); }} /></article>)}
  </div></div>;
}
