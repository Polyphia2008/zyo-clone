import { randomBytes } from 'node:crypto';
import { fail, handle, rateLimit, requireUser } from '@/lib/api';
import { isPremium } from '@/lib/constants';
import { sniff } from '@/lib/files';

const MB = 1024 * 1024;
export const POST = handle(async (req) => {
  const u = await requireUser();
  rateLimit(`up:${u.id}`, 40, 10 * 60_000);
  if (Number(req.headers.get('content-length') ?? 0) > 22 * MB) fail(413, 'File is too large');
  const form = await req.formData();
  const file = form.get('file'); const kind = String(form.get('kind') ?? 'image');
  if (!(file instanceof File)) fail(400, 'No file');
  const limits: Record<string, number> = { image: 8 * MB, audio: 15 * MB, video: 20 * MB, font: 2 * MB };
  if (!Object.hasOwn(limits, kind)) fail(400, 'Unknown upload type');
  if (kind === 'font' && !isPremium(u.role)) fail(402, 'Custom fonts need Premium');
  const f = file as File;
  if (f.size > limits[kind]) fail(413, `Max ${limits[kind] / MB} MB`);
  const bytes = new Uint8Array(await f.arrayBuffer());
  let type = sniff(bytes); // trust the content, never the client-declared MIME type
  // AAC audio is often wrapped in a generic MP4 container.
  if (kind === 'audio' && type?.ext === 'mp4') type = { kind: 'audio', ext: 'm4a' };
  if (!type || type.kind !== kind) fail(415, `That file is not a supported ${kind}`);
  const name = `${u.id}-${randomBytes(12).toString('hex')}.${type!.ext}`;
  await Bun.write(`data/uploads/${name}`, bytes);
  return { url: `/api/files/${name}` };
});
