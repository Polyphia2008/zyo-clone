export const MIME: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', m4a: 'audio/mp4', mp4: 'video/mp4', webm: 'video/webm', ttf: 'font/ttf', otf: 'font/otf', woff2: 'font/woff2' };
/** Magic-byte detection. SVG/HTML are deliberately unsupported. */
export function sniff(b: Uint8Array): { kind: 'image' | 'audio' | 'video' | 'font'; ext: string } | null {
  const s = (from: number, len: number) => String.fromCharCode(...b.slice(from, from + len));
  if (b.length < 12) return null;
  if (s(1, 3) === 'PNG' && b[0] === 0x89) return { kind: 'image', ext: 'png' };
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { kind: 'image', ext: 'jpg' };
  if (s(0, 4) === 'GIF8') return { kind: 'image', ext: 'gif' };
  if (s(0, 4) === 'RIFF' && s(8, 4) === 'WEBP') return { kind: 'image', ext: 'webp' };
  if (s(0, 4) === 'RIFF' && s(8, 4) === 'WAVE') return { kind: 'audio', ext: 'wav' };
  if (s(0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) return { kind: 'audio', ext: 'mp3' };
  if (s(0, 4) === 'OggS') return { kind: 'audio', ext: 'ogg' };
  if (s(4, 4) === 'ftyp') return s(8, 3) === 'M4A' ? { kind: 'audio', ext: 'm4a' } : { kind: 'video', ext: 'mp4' };
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return { kind: 'video', ext: 'webm' };
  if (b[0] === 0 && b[1] === 1 && b[2] === 0 && b[3] === 0) return { kind: 'font', ext: 'ttf' };
  if (s(0, 4) === 'OTTO') return { kind: 'font', ext: 'otf' };
  if (s(0, 4) === 'wOF2') return { kind: 'font', ext: 'woff2' };
  return null;
}
