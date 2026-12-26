/** End-to-end checks + clone screenshots. Run with the server on :3000 (Node or Bun). */ import {
  chromium,
  type Page,
} from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const BASE = process.env.BASE_URL ?? 'http://localhost:3000';
const env = Object.fromEntries(
  readFileSync('.env', 'utf8')
    .trim()
    .split('\n')
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]),
);
mkdirSync('clone-screenshots/public', { recursive: true });
mkdirSync('clone-screenshots/dashboard', { recursive: true });
const results: [boolean, string][] = [];
const check = (ok: boolean, label: string) => {
  results.push([ok, label]);
  console.log(ok ? 'PASS' : 'FAIL', label);
};
const problems: string[] = [];
const expected: RegExp[] = [];
function watch(p: Page) {
  p.on('console', (m) => {
    if (
      (m.type() === 'error' || /hydrat/i.test(m.text())) &&
      !expected.some((r) => r.test(m.text() + ' ' + m.location().url))
    )
      problems.push(`${p.url()} console: ${m.text().slice(0, 200)}`);
  });
  p.on('pageerror', (e) => problems.push(`${p.url()} pageerror: ${e.message.slice(0, 200)}`));
  p.on('response', (r) => {
    if (r.status() >= 400 && !expected.some((x) => x.test(r.url())))
      problems.push(`${r.status()} ${r.url()}`);
  });
}
const toast = async (p: Page, text: string | RegExp, type?: string) => {
  const t = p
    .locator(`[data-sonner-toast]${type ? `[data-type="${type}"]` : ''}`)
    .filter({ hasText: text })
    .first();
  try {
    await t.waitFor({ timeout: 8000 });
    return (await t.locator('[data-icon] svg').count()) > 0;
  } catch {
    return false;
  }
};
const shot = async (p: Page, name: string, full = true) => {
  if (full) {
    const h = await p.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < h; y += 500) {
      await p.mouse.wheel(0, 500);
      await p.waitForTimeout(60);
    }
    await p.evaluate(() => scrollTo(0, 0));
  }
  await p.waitForTimeout(900);
  await p.screenshot({ path: `clone-screenshots/${name}.png`, fullPage: full });
};
const go = async (p: Page, path: string) => {
  await p.goto(BASE + path, { waitUntil: 'networkidle' });
};
const browser = await chromium.launch({
  channel: 'chromium',
  args: [
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--autoplay-policy=no-user-gesture-required',
  ],
});
const context = async (w = 1440, h = 900) => {
  const c = await browser.newContext({
    viewport: { width: w, height: h },
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  c.on('page', watch);
  return c;
};
/* ---------- public pages ---------- */ for (const [vp, w, h] of [
  ['desktop', 1440, 900],
  ['mobile', 390, 844],
] as const) {
  const c = await context(w, h);
  const p = await c.newPage();
  for (const [name, path] of [
    ['landing', '/'],
    ['login', '/login'],
    ['register', '/register'],
    ['pricing', '/pricing'],
    ['profile-luna', '/luna'],
    ['profile-kai', '/kai'],
  ]) {
    await go(p, path);
    if (name === 'profile-luna') {
      await shot(p, `public/${name}-splash-${vp}`, false);
      await p.locator('.enter').click();
    }
    await shot(p, `public/${name}-${vp}`);
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(overflow <= 1, `${name} ${vp}: no horizontal overflow (${overflow}px)`);
  }
  await c.close();
}
/* ---------- three.js + fallback ---------- */ {
  const c = await context();
  const p = await c.newPage();
  await go(p, '/');
  check((await p.locator('.hero .three-bg canvas').count()) === 1, 'Three.js canvas renders on landing');
  await p.locator('#hero-claim').fill('luna');
  check(
    (await p
      .getByText('Username is already taken')
      .isVisible({ timeout: 5000 })
      .catch(() => false)) ||
      (await p
        .getByText('Username is already taken')
        .waitFor()
        .then(
          () => true,
          () => false,
        )),
    'claim bar reports a taken name',
  );
  await p.locator('#hero-claim').fill('brand.new');
  check(
    await p
      .getByText('zyo.lol/brand.new is available')
      .waitFor()
      .then(
        () => true,
        () => false,
      ),
    'claim bar reports a free name',
  );
  await p.locator('.hero .claim button').click();
  await p.waitForURL(/register\?username=brand\.new/);
  check(
    (await p.locator('#username').inputValue()) === 'brand.new',
    'claim carries the username to /register',
  );
  const noGl = await context();
  await noGl.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as never;
  });
  const q = await noGl.newPage();
  await go(q, '/');
  check(
    (await q.locator('.hero .three-bg canvas').count()) === 0 &&
      (await q.locator('h1').isVisible()) &&
      (await q.locator('.hero .three-bg').evaluate((e) => getComputedStyle(e).backgroundImage)).includes(
        'gradient',
      ),
    'without WebGL: page works with CSS fallback',
  );
  await c.close();
  await noGl.close();
}
/* register, edit, public page, analytics */ const stamp = Date.now().toString(36).slice(-6);
const user = { name: `e2e${stamp}`, email: `e2e-${stamp}@zyo.test`, pass: `Pw-${stamp}-long-enough` };
const ctx = await context();
const p = await ctx.newPage();
await go(p, '/register');
await p.getByRole('button', { name: 'CREATE ACCOUNT' }).click();
check(await toast(p, 'Enter your email', 'warning'), 'Sonner warning toast with icon on empty form');
await p.locator('#email').fill(user.email);
await p.locator('#password').fill('short');
await p.locator('#username').fill(user.name);
await p.locator('#agree').click();
expected.push(/api\/auth\/register/);
await p.getByRole('button', { name: 'CREATE ACCOUNT' }).click();
check(await toast(p, 'at least 9', 'error'), 'Sonner error toast on server-side validation');
await p.locator('#password').fill(user.pass);
await p.getByRole('button', { name: 'CREATE ACCOUNT' }).click();
await p.waitForURL(/dashboard/);
check(true, 'register signs in and opens the dashboard');
const cookie = (await ctx.cookies()).find((x) => x.name === 'zyo_session')!;
check(cookie.httpOnly && cookie.sameSite === 'Lax', 'session cookie is HttpOnly + SameSite=Lax');
expected.pop();
await p.getByRole('button', { name: 'Log out' }).click();
await p.waitForURL(/login/);
await p.locator('#email').fill(user.email);
await p.locator('#password').fill(user.pass);
await p.getByRole('button', { name: 'SIGN IN' }).click();
check(await toast(p, 'Welcome back', 'success'), 'login shows a Sonner success toast with icon');
await p.waitForURL(/dashboard/);
await go(p, '/dashboard/customize');
await p.getByLabel('Display Name').first().fill('E2E Person');
await p.getByLabel('Description', { exact: true }).fill('bio written by the e2e test');
await p.getByRole('button', { name: 'Save Changes' }).click();
check(await toast(p, 'Changes saved', 'success'), 'profile save -> success toast');
/* avatar upload through the real endpoint */ const png = await p.screenshot({
  clip: { x: 0, y: 0, width: 64, height: 64 },
});
await p
  .locator('input[type=file]')
  .first()
  .setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: png });
check(await toast(p, 'File uploaded', 'success'), 'image upload');
await p.getByRole('button', { name: 'Save Changes' }).click();
await p.locator('.savebar').waitFor({ state: 'detached' });
await go(p, '/dashboard/socials');
await p.getByRole('button', { name: 'Add Social' }).click();
await p.getByRole('button', { name: 'GitHub', exact: true }).click();
await p.getByLabel('Source').fill('https://github.com/e2e-test');
await p.getByRole('button', { name: 'Submit' }).click();
check(await toast(p, 'Social added', 'success'), 'add social link');
await go(p, '/dashboard/music');
const wav = readFileSync('data/uploads/seed-static.wav').subarray(0, 44 + 22050 * 2 * 5);
await p.getByRole('button', { name: 'Add Audio' }).click();
await p.getByLabel('Title').fill('E2E Song');
await p
  .locator('[role=dialog] input[type=file][accept="audio/*"]')
  .setInputFiles({ name: 'a.wav', mimeType: 'audio/wav', buffer: wav });
await toast(p, 'File uploaded');
await p.getByLabel('Synced lyrics (LRC)').fill('[00:00.00]first e2e line\n[00:02.00]second e2e line');
await p.getByRole('button', { name: 'Add Track' }).click();
check(await toast(p, 'Track added', 'success'), 'upload audio + synced lyrics');
await go(p, '/dashboard/widgets');
await p.getByRole('button', { name: 'Add Widget' }).click();
await p.getByRole('button', { name: /Clock/ }).click();
await p.locator('form button[class*=primary]').click();
check(await toast(p, 'Widget added', 'success'), 'add clock widget');
const anon = await context();
const v = await anon.newPage();
await go(v, `/${user.name}`);
await v.locator('.enter').click();
const body = await v.locator('body').innerText();
check(
  body.includes('E2E Person') && body.includes('bio written by the e2e test'),
  'public page shows saved profile',
);
check(
  (await v.locator('img.avatar').count()) === 1 &&
    (await v.locator('a[href="https://github.com/e2e-test"]').count()) === 1,
  'public page shows uploaded avatar and link',
);
check(
  body.includes('E2E Song') && (await v.locator('.w-clock').count()) === 1,
  'public page shows track and clock',
);
check(
  await v
    .locator('.lyrics p.on')
    .filter({ hasText: 'second e2e line' })
    .waitFor({ timeout: 9000 })
    .then(
      () => true,
      () => false,
    ),
  'synced lyrics follow playback',
);
await v
  .locator('a[href="https://github.com/e2e-test"]')
  .evaluate((a) => a.addEventListener('click', (e) => e.preventDefault()));
await v.locator('a[href="https://github.com/e2e-test"]').click();
await v.getByRole('button', { name: 'Profile options' }).click();
await v.getByRole('menuitem', { name: 'Copy link' }).click();
check(await toast(v, 'Profile link copied', 'success'), 'copy link toast');
await v.getByRole('button', { name: 'Like this profile' }).click();
check(await toast(v, 'Liked', 'success'), 'like');
await v.getByRole('button', { name: 'Profile options' }).click();
await v.getByRole('menuitem', { name: 'Report profile' }).click();
await v.getByLabel('Reason').fill('e2e report for moderation');
await v.getByRole('button', { name: 'Send report' }).click();
check(await toast(v, 'Report sent', 'success'), 'report profile');
const a = await p.request.get(`${BASE}/api/me/analytics?days=7`).then((r) => r.json());
check(
  a.views === 1 && a.clicks === 1,
  `analytics counted the visit and click (views=${a.views}, clicks=${a.clicks})`,
);
await v.reload({ waitUntil: 'networkidle' });
check(
  (await p.request.get(`${BASE}/api/me/analytics?days=7`).then((r) => r.json())).views === 1,
  'repeat view within 30 min is not double counted',
);
/* ---------- authorisation ---------- */ const st = async (
  method: 'get' | 'patch' | 'post' | 'delete',
  url: string,
  data?: unknown,
  headers?: Record<string, string>,
) => (await p.request[method](BASE + url, { data: data as never, headers })).status();
check((await st('get', '/api/admin/stats')) === 403, 'normal user gets 403 from admin API');
check((await st('get', '/api/admin/users')) === 403, 'normal user cannot list users');
await go(p, '/admin');
check(p.url().endsWith('/dashboard'), 'normal user is redirected away from /admin');
check((await anon.request.get(`${BASE}/api/admin/stats`)).status() === 401, 'anonymous gets 401');
check(
  (await st('patch', '/api/me', { visualizer: true })) === 402,
  'Free account cannot enable a Premium setting',
);
check((await st('patch', '/api/me', { role: 'ADMIN' })) === 400, 'mass-assignment of role rejected');
check((await st('patch', '/api/me', { avatar: 'javascript:alert(1)' })) === 400, 'javascript: URL rejected');
check(
  (await st('post', '/api/me/items/links', { platform: 'website', url: 'javascript:alert(1)' })) === 400,
  'javascript: link rejected',
);
check((await st('delete', '/api/me/items/links/1')) === 404, "cannot delete another user's link");
check(
  (await st('patch', '/api/me', { bio: 'x' }, { origin: 'https://evil.example' })) === 403,
  'cross-origin write rejected',
);
const bad = await p.request.post(`${BASE}/api/upload`, {
  multipart: {
    kind: 'image',
    file: { name: 'x.png', mimeType: 'image/png', buffer: Buffer.from('<svg onload=alert(1)></svg>') },
  },
});
check(bad.status() === 415, 'upload with spoofed MIME type rejected');
await go(p, '/dashboard/setting');
await p.getByRole('button', { name: 'Upgrade' }).click();
await p.getByRole('button', { name: 'Activate' }).click();
check(await toast(p, 'Premium activated', 'success'), 'demo Premium upgrade');
check(
  (await st('patch', '/api/me', { visualizer: true })) === 200,
  'Premium settings unlocked after upgrade',
);
/* ---------- dashboard + admin screenshots ---------- */ const admin = await context();
const ad = await admin.newPage();
await go(ad, '/login');
await ad.locator('#email').fill(env.ADMIN_EMAIL);
await ad.locator('#password').fill(env.ADMIN_PASSWORD);
await ad.getByRole('button', { name: 'SIGN IN' }).click();
await ad.waitForURL(/dashboard/);
await go(ad, '/admin');
await ad.getByText(`@${user.name}`).first().waitFor();
check(ad.url().endsWith('/admin'), 'admin can open /admin');
await ad.getByLabel('Search users').fill(user.name);
await ad.waitForTimeout(700);
check((await ad.locator('tbody tr').count()) === 1, 'admin search');
await ad.getByLabel(`Role of ${user.name}`).click();
await ad.getByRole('option', { name: 'USER' }).click();
check(await toast(ad, 'is now USER', 'success'), 'admin changes role');
await ad.getByRole('tab', { name: /Reports/ }).click();
const report = ad.locator('.report').filter({ hasText: user.name });
await report.getByRole('button', { name: 'Hide link' }).click();
check(await toast(ad, 'Link hidden', 'success'), 'admin moderates a reported link');
await report.getByRole('button', { name: 'Resolve' }).click();
check(await toast(ad, 'Report resolved', 'success'), 'admin resolves a report');
await ad.getByRole('tab', { name: 'Users' }).click();
await ad.getByRole('button', { name: 'Lock', exact: true }).click();
await ad.getByRole('alertdialog').getByRole('button', { name: 'Lock' }).click();
check(await toast(ad, 'Account locked', 'success'), 'admin locks an account');
check((await st('get', '/api/me')) === 401, 'locked account loses its session');
expected.push(new RegExp(`/${user.name}$`));
check((await anon.request.get(`${BASE}/${user.name}`)).status() === 404, 'locked profile goes offline');
const pages = [
  '',
  'analytics',
  'badge',
  'setting',
  'customize',
  'metadata',
  'socials',
  'layouts',
  'widgets',
  'music',
  'templates',
];
const luna = await context();
const lp = await luna.newPage();
await go(lp, '/login');
await lp.locator('#email').fill('luna@zyo.test');
await lp.locator('#password').fill(env.DEMO_PASSWORD);
await lp.getByRole('button', { name: 'SIGN IN' }).click();
await lp.waitForURL(/dashboard/);
for (const [vp, w, h] of [
  ['desktop', 1440, 900],
  ['mobile', 390, 844],
] as const) {
  await lp.setViewportSize({ width: w, height: h });
  await ad.setViewportSize({ width: w, height: h });
  for (const s of pages) {
    await go(lp, `/dashboard${s ? '/' + s : ''}`);
    await lp.locator('.panel-body').waitFor();
    await lp.waitForTimeout(700);
    await shot(lp, `dashboard/${s || 'overview'}-${vp}`, false);
    const overflow = await lp.evaluate(() => {
      const e = document.querySelector('.panel')!;
      return e.scrollWidth - e.clientWidth;
    });
    check(overflow <= 1, `dashboard/${s || 'overview'} ${vp}: no horizontal overflow (${overflow}px)`);
  }
  await go(lp, '/dashboard/customize');
  for (const t of ['Style', 'Effects', 'Entry']) {
    await lp.getByRole('tab', { name: t }).click();
    await shot(lp, `dashboard/customize-${t.toLowerCase()}-${vp}`, false);
  }
  await go(lp, '/dashboard/socials');
  await lp.getByRole('button', { name: 'Add Social' }).click();
  await shot(lp, `dashboard/modal-add-social-${vp}`, false);
  await lp.keyboard.press('Escape');
  if (vp === 'mobile') {
    await lp.getByRole('button', { name: 'Toggle sidebar' }).click();
    await shot(lp, `dashboard/drawer-${vp}`, false);
    await lp.keyboard.press('Escape');
  }
  await go(ad, '/admin');
  await ad.locator('tbody tr').first().waitFor();
  await shot(ad, `dashboard/admin-${vp}`);
}
await browser.close();
const failed = results.filter((r) => !r[0]);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
console.log(`console errors / hydration warnings / unexpected 4xx-5xx: ${problems.length}`);
problems.slice(0, 30).forEach((x) => console.log(' ' + x));
writeFileSync('clone-screenshots/report.json', JSON.stringify({ results, problems }, null, 1));
process.exit(failed.length || problems.length ? 1 : 0);
