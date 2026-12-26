export function parseLrc(src: string) {
  return src.split('\n').flatMap((line) => {
    const m = /^\s*\[(\d{1,3}):(\d{2}(?:\.\d{1,3})?)\](.*)$/.exec(line);
    return m ? [{ t: Number(m[1]) * 60 + Number(m[2]), text: m[3].trim() || '♪' }] : [];
  }).sort((a, b) => a.t - b.t);
}
