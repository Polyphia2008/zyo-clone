'use client';
import * as Dialog from '@radix-ui/react-dialog';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import * as RSelect from '@radix-ui/react-select';
import * as RSwitch from '@radix-ui/react-switch';
import * as RSlider from '@radix-ui/react-slider';
import * as Tooltip from '@radix-ui/react-tooltip';
import { Check, ChevronsUpDown, CloudUpload, Lock, X } from 'lucide-react';
import { useId, useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/client';

export function Modal({ open, onOpenChange, title, desc, children, trigger }: { open?: boolean; onOpenChange?: (o: boolean) => void; title: string; desc?: string; children: ReactNode; trigger?: ReactNode }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="modal" aria-describedby={undefined}>
          <div className="modal-head"><div><Dialog.Title className="modal-title">{title}</Dialog.Title>{desc && <p className="muted small">{desc}</p>}</div>
            <Dialog.Close className="icon-btn" aria-label="Close"><X size={15} /></Dialog.Close></div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Confirm({ trigger, title, desc, onConfirm, action = 'Delete' }: { trigger: ReactNode; title: string; desc: string; onConfirm: () => void; action?: string }) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="overlay" />
        <AlertDialog.Content className="modal modal-sm">
          <AlertDialog.Title className="modal-title">{title}</AlertDialog.Title>
          <AlertDialog.Description className="muted small" style={{ margin: '8px 0 18px' }}>{desc}</AlertDialog.Description>
          <div className="row end"><AlertDialog.Cancel className="btn">Cancel</AlertDialog.Cancel><AlertDialog.Action className="btn danger" onClick={onConfirm}>{action}</AlertDialog.Action></div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
export function Select({ value, onChange, options, label }: { value: string; onChange: (v: string) => void; label?: string; options: { value: string; label: string; disabled?: boolean }[] }) {
  return (
    <RSelect.Root value={value} onValueChange={onChange}>
      <RSelect.Trigger className="select" aria-label={label}><RSelect.Value /><RSelect.Icon><ChevronsUpDown size={14} /></RSelect.Icon></RSelect.Trigger>
      <RSelect.Portal>
        <RSelect.Content className="menu" position="popper" sideOffset={6}>
          <RSelect.Viewport>{options.map((o) => (
            <RSelect.Item key={o.value} value={o.value} disabled={o.disabled} className="menu-item">
              <RSelect.ItemText>{o.label}</RSelect.ItemText>{o.disabled ? <Lock size={12} /> : <RSelect.ItemIndicator><Check size={13} /></RSelect.ItemIndicator>}
            </RSelect.Item>))}
          </RSelect.Viewport>
        </RSelect.Content>
      </RSelect.Portal>
    </RSelect.Root>
  );
}
export const Switch = ({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) => (
  <RSwitch.Root className="switch" checked={checked} onCheckedChange={onChange} aria-label={label} disabled={disabled}><RSwitch.Thumb className="switch-thumb" /></RSwitch.Root>
);
export const Slider = ({ value, onChange, min, max, label, unit = '', disabled }: { value: number; onChange: (v: number) => void; min: number; max: number; label: string; unit?: string; disabled?: boolean }) => (
  <div className="slider-wrap">
    <RSlider.Root className="slider" value={[value]} min={min} max={max} step={1} onValueChange={([v]) => onChange(v)} disabled={disabled}>
      <RSlider.Track className="slider-track"><RSlider.Range className="slider-range" /></RSlider.Track><RSlider.Thumb className="slider-thumb" aria-label={label} />
    </RSlider.Root>
    <span className="slider-val">{value}{unit}</span>
  </div>
);
export const Tip = ({ label, children }: { label: string; children: ReactNode }) => (
  <Tooltip.Root><Tooltip.Trigger asChild>{children}</Tooltip.Trigger><Tooltip.Portal><Tooltip.Content className="tooltip" sideOffset={6}>{label}<Tooltip.Arrow className="tooltip-arrow" /></Tooltip.Content></Tooltip.Portal></Tooltip.Root>
);
export function ColorInput({ value, onChange, label, disabled }: { value: string; onChange: (v: string) => void; label: string; disabled?: boolean }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div className="color-input">
      <input className="color-text" value={draft ?? value} disabled={disabled} aria-label={`${label} hex`} maxLength={7}
        onChange={(e) => { setDraft(e.target.value); if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) onChange(e.target.value); }} onBlur={() => setDraft(null)} />
      <input type="color" value={value} disabled={disabled} aria-label={label} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
const ACCEPT = { image: 'image/png,image/jpeg,image/gif,image/webp', audio: 'audio/*', video: 'video/mp4,video/webm', font: '.ttf,.otf,.woff2' };
export function Upload({ kind = 'image', onDone, label = 'Upload', disabled }: { kind?: keyof typeof ACCEPT; onDone: (url: string) => void; label?: string; disabled?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const id = useId();
  async function send(file?: File) {
    if (!file) return;
    setBusy(true);
    const form = new FormData(); form.set('file', file); form.set('kind', kind);
    const job = api<{ url: string }>('/api/upload', 'POST', form);
    toast.promise(job, { loading: `Uploading ${file.name}…`, success: 'File uploaded', error: (e: Error) => e.message });
    try { onDone((await job).url); } catch {} finally { setBusy(false); if (input.current) input.current.value = ''; }
  }
  return (<>
    <button type="button" className="btn upload" disabled={busy || disabled} onClick={() => input.current?.click()}>{disabled ? <Lock size={13} /> : <CloudUpload size={14} />}{label}</button>
    <input ref={input} id={id} type="file" hidden accept={ACCEPT[kind]} onChange={(e) => send(e.target.files?.[0])} />
  </>);
}
