'use client';
import * as ScrollArea from '@radix-ui/react-scroll-area';
import { Music, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/client';
import { LIMITS } from '@/lib/constants';
import { parseLrc } from '@/lib/lrc';
import type { Track } from '@/lib/schema';
import { Confirm, Modal, Upload } from '../ui';
import { ColorField, SwitchField } from './fields';
import { Sortable } from './Sortable';
import { useDash } from './store';

function Editor({ track, close }: { track: Partial<Track>; close: () => void }) {
  const { run } = useDash();
  const [f, setF] = useState({ title: track.title ?? '', artist: track.artist ?? '', url: track.url ?? '', cover: track.cover ?? '', lyrics: track.lyrics ?? '' });
  const count = parseLrc(f.lyrics).length;
  return (
    <form className="form" onSubmit={async (e) => {
      e.preventDefault();
      if (f.lyrics.trim() && !count) return void toast.warning('Lyrics need timestamps like [00:12.50] line');
      if (await run(() => (track.id ? api(`/api/me/items/tracks/${track.id}`, 'PATCH', f) : api('/api/me/items/tracks', 'POST', f)), track.id ? 'Track updated' : 'Track added')) close();
    }}>
      <label>Title<input className="input" required maxLength={80} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
      <label>Artist<input className="input" maxLength={80} value={f.artist} onChange={(e) => setF({ ...f, artist: e.target.value })} /></label>
      <label>Audio URL<span className="row"><input className="input" required placeholder="https://… or upload" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} /><Upload kind="audio" onDone={(url) => setF((v) => ({ ...v, url }))} /></span></label>
      <div className="row between"><span>Cover art</span><div className="row">{f.cover && <img className="thumb" src={f.cover} alt="Cover" />}<Upload onDone={(cover) => setF((v) => ({ ...v, cover }))} /></div></div>
      <label>Synced lyrics (LRC)<textarea className="input mono" rows={7} maxLength={8000} placeholder={'[00:02.00]First line\n[00:06.50]Second line'} value={f.lyrics} onChange={(e) => setF({ ...f, lyrics: e.target.value })} /></label>
      <div className="row between"><small className="muted">{count} timed lines</small><label className="btn">Import .lrc<input type="file" hidden accept=".lrc,.txt" onChange={(e) => e.target.files?.[0]?.text().then((t) => setF((v) => ({ ...v, lyrics: t.slice(0, 8000) })))} /></label></div>
      <button className="btn primary block">{track.id ? 'Save Track' : 'Add Track'}</button>
    </form>
  );
}
export default function MusicPage() {
  const { tracks, premium, run } = useDash();
  const [edit, setEdit] = useState<Partial<Track> | null>(null);
  return (<>
    <div className="box">
      <div className="box-head"><h3>Library <em className="chip">{tracks.length} / {LIMITS[premium ? 'premium' : 'free'].tracks}</em></h3><button className="btn" onClick={() => setEdit({})}><Plus size={14} />Add Audio</button></div>
      {!tracks.length && <div className="empty"><Music /><p>No tracks yet.</p></div>}
      <ScrollArea.Root className="scroll"><ScrollArea.Viewport className="scroll-view">
        <Sortable items={tracks} resource="tracks" className="col" render={(t) => (
          <div className="widget-row">{t.cover ? <img className="thumb" src={t.cover} alt="" /> : <i><Music size={16} /></i>}
            <div><b>{t.title}</b><small className="muted">{t.artist || 'Unknown artist'} · {parseLrc(t.lyrics).length} lyric lines</small></div>
            <audio controls preload="none" src={t.url} aria-label={`Preview ${t.title}`} />
            <button className="icon-btn" aria-label={`Edit ${t.title}`} onClick={() => setEdit(t)}><Pencil size={13} /></button>
            <Confirm title="Delete track?" desc="This cannot be undone." onConfirm={() => run(() => api(`/api/me/items/tracks/${t.id}`, 'DELETE'), 'Track deleted')} trigger={<button className="icon-btn" aria-label={`Delete ${t.title}`}><Trash2 size={13} /></button>} />
          </div>)} />
      </ScrollArea.Viewport><ScrollArea.Scrollbar orientation="vertical" className="scrollbar"><ScrollArea.Thumb className="scrollthumb" /></ScrollArea.Scrollbar></ScrollArea.Root>
    </div>
    <div className="box"><h3>Settings</h3><SwitchField k="shuffle" label="Random Music" /><SwitchField k="volumeControl" label="Volume Control" /><SwitchField k="visualizer" label="Audio Visualizer" /><ColorField k="visualizerColor" label="Visualizer Color" /></div>
    <Modal open={!!edit} onOpenChange={(o) => !o && setEdit(null)} title={edit?.id ? 'Edit Audio' : 'Add Audio'} desc="MP3, OGG, WAV or M4A up to 15 MB.">{edit && <Editor track={edit} close={() => setEdit(null)} />}</Modal>
  </>);
}
