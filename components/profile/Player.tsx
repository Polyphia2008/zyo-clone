'use client';
import * as RSlider from '@radix-ui/react-slider';
import { Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { Track } from '@/lib/schema';
import { parseLrc } from '@/lib/lrc';

const fmt = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');
export type PlayerHandle = { play: () => void };

const Player = forwardRef<PlayerHandle, { tracks: Track[]; visualizer: boolean; color: string; shuffle: boolean; volumeControl: boolean }>(function Player({ tracks, visualizer, color, shuffle: initialShuffle, volumeControl }, handle) {
  const audio = useRef<HTMLAudioElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const graph = useRef<{ ctx: AudioContext; an: AnalyserNode } | null>(null);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [vol, setVol] = useState(60);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(initialShuffle);
  const [repeat, setRepeat] = useState<'all' | 'one'>('all');
  const want = useRef(false);
  const track = tracks[Math.min(i, tracks.length - 1)];

  const play = useCallback(() => {
    const a = audio.current; if (!a) return;
    want.current = true;
    // Cross-origin audio would be silenced by WebAudio, so only analyse our own files.
    if (visualizer && !graph.current && a.getAttribute('src')?.startsWith('/')) {
      try {
        const ctx = new AudioContext(); const an = ctx.createAnalyser(); an.fftSize = 128;
        ctx.createMediaElementSource(a).connect(an); an.connect(ctx.destination); graph.current = { ctx, an };
      } catch {}
    }
    graph.current?.ctx.resume();
    a.play().catch((e) => { if (e.name !== 'AbortError' && e.name !== 'NotAllowedError') toast.error('This track could not be played'); });
  }, [visualizer]);
  useImperativeHandle(handle, () => ({ play }), [play]);
  useEffect(() => () => { graph.current?.ctx.close(); graph.current = null; }, []);
  useEffect(() => { if (audio.current) audio.current.volume = vol / 100; }, [vol]);
  useEffect(() => { setTime(0); if (want.current) play(); }, [i, play]);

  useEffect(() => {
    const c = canvas.current; if (!c || !visualizer || !playing) return;
    const g = c.getContext('2d')!; let raf = 0; const data = new Uint8Array(64);
    const draw = () => {
      raf = requestAnimationFrame(draw);
      graph.current?.an.getByteFrequencyData(data);
      g.clearRect(0, 0, c.width, c.height); g.fillStyle = color;
      for (let k = 0; k < 48; k++) { const h = Math.max(2, ((graph.current ? data[k] : 40 + 30 * Math.sin(performance.now() / 200 + k)) / 255) * c.height); g.fillRect(k * (c.width / 48), c.height - h, c.width / 48 - 2, h); }
    };
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) draw();
    return () => cancelAnimationFrame(raf);
  }, [playing, visualizer, color]);

  if (!track) return null;
  const step = (d: number) => {
    if (tracks.length === 1) { if (audio.current) audio.current.currentTime = 0; return; }
    setI((x) => (shuffle ? (x + 1 + Math.floor(Math.random() * (tracks.length - 1))) % tracks.length : (x + d + tracks.length) % tracks.length));
  };
  const lines = parseLrc(track.lyrics);
  const active = lines.findLastIndex((l) => l.t <= time);
  return (
    <div className="w-card player">
      <audio ref={audio} src={track.url} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setDur(e.currentTarget.duration)} muted={muted}
        onEnded={() => { if (repeat === 'one' || tracks.length === 1) { audio.current!.currentTime = 0; play(); } else step(1); }} />
      <div className="player-head">
        {track.cover && <img src={track.cover} alt="" />}
        <div><b>{track.title}</b><span>{track.artist || 'Now playing'}</span></div>
      </div>
      {visualizer && <canvas ref={canvas} width={384} height={36} className="visualizer" aria-hidden />}
      <RSlider.Root className="slider seek" value={[Math.min(time, dur || 0)]} max={dur || 1} step={0.1} onValueChange={([v]) => { if (audio.current) audio.current.currentTime = v; setTime(v); }}>
        <RSlider.Track className="slider-track"><RSlider.Range className="slider-range" /></RSlider.Track><RSlider.Thumb className="slider-thumb" aria-label="Seek" />
      </RSlider.Root>
      <div className="times"><span>{fmt(time)}</span><span>{fmt(dur)}</span></div>
      <div className="player-ctrl">
        <button aria-label="Shuffle" aria-pressed={shuffle} onClick={() => setShuffle(!shuffle)}><Shuffle size={15} /></button>
        <button aria-label="Previous track" onClick={() => step(-1)}><SkipBack size={17} fill="currentColor" /></button>
        <button className="play" aria-label={playing ? 'Pause' : 'Play'} onClick={() => { if (playing) { want.current = false; audio.current?.pause(); } else play(); }}>{playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}</button>
        <button aria-label="Next track" onClick={() => step(1)}><SkipForward size={17} fill="currentColor" /></button>
        <button aria-label="Repeat" aria-pressed={repeat === 'one'} onClick={() => setRepeat(repeat === 'all' ? 'one' : 'all')}>{repeat === 'one' ? <Repeat1 size={15} /> : <Repeat size={15} />}</button>
      </div>
      {volumeControl && <div className="volume"><button aria-label={muted ? 'Unmute' : 'Mute'} onClick={() => setMuted(!muted)}>{muted ? <VolumeX size={14} /> : <Volume2 size={14} />}</button>
        <RSlider.Root className="slider" value={[muted ? 0 : vol]} max={100} onValueChange={([v]) => { setVol(v); setMuted(false); }}><RSlider.Track className="slider-track"><RSlider.Range className="slider-range" /></RSlider.Track><RSlider.Thumb className="slider-thumb" aria-label="Volume" /></RSlider.Root></div>}
      {lines.length > 0 && <div className="lyrics" aria-live="off">{[-1, 0, 1].map((d) => <p key={d} className={d === 0 ? 'on' : ''}>{lines[Math.max(active, 0) + d]?.text ?? '\u00a0'}</p>)}</div>}
    </div>
  );
});
export default Player;
