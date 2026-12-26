'use client';
import { Lock } from 'lucide-react';
import type { ProfileSettings } from '@/lib/schema';
import { PREMIUM_KEYS } from '@/lib/schema';
import { ColorInput, Select, Slider, Switch, Upload } from '../ui';
import { useDash } from './store';

type Keys<T> = { [K in keyof ProfileSettings]: ProfileSettings[K] extends T ? K : never }[keyof ProfileSettings];
export function useLocked(k: keyof ProfileSettings) { const { premium } = useDash(); return !premium && (PREMIUM_KEYS as readonly string[]).includes(k); }
export function Field({ label, hint, k, children, stack }: { label: string; hint?: string; k?: keyof ProfileSettings; children: React.ReactNode; stack?: boolean }) {
  const { premium } = useDash();
  const locked = !premium && k && (PREMIUM_KEYS as readonly string[]).includes(k);
  return <div className={`field ${stack ? 'stack' : ''}`}><div><b>{label}{locked && <Lock size={11} aria-label="Premium" />}</b>{hint && <small>{hint}</small>}</div>{children}</div>;
}
export function SwitchField({ k, label, hint }: { k: Keys<boolean>; label: string; hint?: string }) {
  const { draft, set } = useDash(); const locked = useLocked(k);
  return <Field label={label} hint={hint} k={k}><Switch label={label} checked={draft[k]} disabled={locked} onChange={(v) => set(k, v)} /></Field>;
}
export function ColorField({ k, label }: { k: Keys<string>; label: string }) {
  const { draft, set } = useDash(); const locked = useLocked(k);
  return <Field label={label} k={k}><ColorInput label={label} value={draft[k] as string} disabled={locked} onChange={(v) => set(k, v as never)} /></Field>;
}
export function SliderField({ k, label, min, max, unit }: { k: Keys<number>; label: string; min: number; max: number; unit?: string }) {
  const { draft, set } = useDash(); const locked = useLocked(k);
  return <Field label={label} k={k}><Slider label={label} min={min} max={max} unit={unit} value={draft[k]} disabled={locked} onChange={(v) => set(k, v)} /></Field>;
}
export function SelectField({ k, label, options }: { k: Keys<string>; label: string; options: { value: string; label: string; disabled?: boolean }[] }) {
  const { draft, set } = useDash(); const locked = useLocked(k);
  return <Field label={label} k={k}><Select label={label} value={draft[k] as string} onChange={(v) => set(k, v as never)} options={locked ? options.map((o) => ({ ...o, disabled: o.value !== draft[k] })) : options} /></Field>;
}
export function TextField({ k, label, placeholder, max, area }: { k: Keys<string>; label: string; placeholder?: string; max: number; area?: boolean }) {
  const { draft, set } = useDash(); const locked = useLocked(k);
  const props = { className: 'input', 'aria-label': label, value: draft[k] as string, maxLength: max, placeholder, disabled: locked, onChange: (e: { target: { value: string } }) => set(k, e.target.value as never) };
  return <Field label={label} k={k} stack>{area ? <><textarea rows={4} {...props} /><small className="counter">{String(draft[k]).length} / {max} characters</small></> : <input {...props} />}</Field>;
}
export function AssetField({ k, label, hint, kind = 'image' }: { k: Keys<string>; label: string; hint: string; kind?: 'image' | 'video' | 'font' }) {
  const { draft, set } = useDash(); const locked = useLocked(k);
  const value = draft[k] as string;
  return (
    <Field label={label} hint={hint} k={k}>
      <div className="asset">
        {value && (kind === 'image' && !/\.(mp4|webm)$/.test(value) ? <img src={value} alt={`${label} preview`} /> : <span className="chip">File set</span>)}
        {value && <button className="btn" onClick={() => set(k, '' as never)}>Remove</button>}
        <Upload kind={kind} disabled={locked} onDone={(u) => set(k, u as never)} />
      </div>
    </Field>
  );
}
