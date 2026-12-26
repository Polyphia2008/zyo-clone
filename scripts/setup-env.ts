import { existsSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
const rnd = (n: number) => randomBytes(n).toString('base64url');
if (!existsSync('.env')) {
  writeFileSync('.env', `SESSION_SECRET=${rnd(48)}\nADMIN_EMAIL=admin@zyo.test\nADMIN_PASSWORD=Adm-${rnd(12)}\nDEMO_PASSWORD=Demo-${rnd(9)}\n`, { mode: 0o600 });
  console.log('.env generated (admin credentials are inside).');
}
