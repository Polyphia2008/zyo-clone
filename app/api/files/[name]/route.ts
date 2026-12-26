import { fail, handle } from '@/lib/api';
import { MIME } from '@/lib/files';

export const GET = handle<{ params: Promise<{ name: string }> }>(async (req, { params }) => {
  const { name } = await params;
  const m = /^[\w-]+\.(\w+)$/.exec(name);
  const file = m && Bun.file(`data/uploads/${name}`);
  if (!m || !MIME[m[1]] || !file || !(await file.exists())) fail(404, 'Not found');
  const size = file!.size;
  const headers: Record<string, string> = { 'Content-Type': MIME[m![1]], 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'" };
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') ?? '');
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start > end || start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    return new Response(await file!.slice(start, end + 1).arrayBuffer(), { status: 206, headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) } });
  }
  return new Response(await file!.arrayBuffer(), { headers: { ...headers, 'Content-Length': String(size) } });
});
