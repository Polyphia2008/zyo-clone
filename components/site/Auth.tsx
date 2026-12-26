'use client';
import * as Checkbox from '@radix-ui/react-checkbox';
import { Check, Eye, EyeOff, Fingerprint } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FaDiscord } from 'react-icons/fa6';
import { FcGoogle } from 'react-icons/fc';
import { toast } from 'sonner';
import { api } from '@/lib/client';
import ThreeBackground from '../ThreeBackground';

export default function Auth({ mode, initialUsername = '' }: { mode: 'login' | 'register'; initialUsername?: string }) {
  const reg = mode === 'register';
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState(initialUsername);
  const [agree, setAgree] = useState(false);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [check, setCheck] = useState<{ available: boolean; reason: string | null } | null>(null);
  useEffect(() => {
    setCheck(null);
    if (!reg || !username) return;
    const ctl = new AbortController();
    const t = setTimeout(() => fetch(`/api/auth/check?username=${encodeURIComponent(username)}`, { signal: ctl.signal }).then((r) => r.json()).then((d) => d.error || setCheck(d)).catch(() => {}), 300);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [username, reg]);
  const oauth = (name: string) => () => toast.info(`${name} sign-in is not configured in this demo. Use email and password.`);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return void toast.warning('Enter your email address');
    if (!password) return void toast.warning('Enter your password');
    if (reg && !agree) return void toast.warning('Please accept the Terms');
    setBusy(true);
    const id = toast.loading(reg ? 'Creating your account…' : 'Signing in…');
    try {
      await api(`/api/auth/${mode}`, 'POST', reg ? { email, password, username, agree } : { email, password });
      toast.success(reg ? 'Account created' : 'Welcome back', { id });
      // Client navigation keeps the toast on screen; refresh re-reads the new session cookie.
      router.push('/dashboard');
      router.refresh();
    } catch (err) { toast.error((err as Error).message, { id }); setBusy(false); }
  }
  return (
    <main className="auth">
      <ThreeBackground effect="aurora" />
      <form className="auth-card" onSubmit={submit} noValidate>
        <h1>{reg ? 'Create Account' : 'Welcome back'}</h1>
        <p className="auth-sub">{reg ? 'Start your digital journey with zyo.lol' : 'Login to your account'}</p>
        <button type="button" className="auth-btn primary" onClick={oauth('Discord')}><FaDiscord size={18} />CONTINUE WITH DISCORD</button>
        <button type="button" className="auth-btn" onClick={oauth('Google')}><FcGoogle size={18} />CONTINUE WITH GOOGLE</button>
        {!reg && <button type="button" className="auth-btn" onClick={oauth('Passkey')}><Fingerprint size={18} />CONTINUE WITH PASSKEY</button>}
        <div className="or"><span>OR</span></div>
        <label htmlFor="email">EMAIL ADDRESS</label>
        <input id="email" type="email" autoComplete="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password">PASSWORD</label>
        <div className="pw"><input id="password" type={show ? 'text' : 'password'} autoComplete={reg ? 'new-password' : 'current-password'} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" aria-label="Toggle password visibility" onClick={() => setShow(!show)}>{show ? <Eye size={16} /> : <EyeOff size={16} />}</button></div>
        {reg && <>
          <label htmlFor="username">USERNAME</label>
          <div className="uname"><span>zyo.lol/</span><input id="username" autoComplete="off" spellCheck={false} maxLength={20} placeholder="username" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))} /></div>
          {check && <p className={`field-note ${check.available ? 'ok' : 'bad'}`} role="status">{check.available ? 'Username is available' : check.reason}</p>}
          <div className="agree"><Checkbox.Root id="agree" className="checkbox" checked={agree} onCheckedChange={(v) => setAgree(v === true)}><Checkbox.Indicator><Check size={13} /></Checkbox.Indicator></Checkbox.Root>
            <label htmlFor="agree">I agree to <Link href="/term">ToS</Link> &amp; <Link href="/privacy">Privacy Policy</Link></label></div>
        </>}
        <button type="submit" className="auth-btn primary submit" disabled={busy}>{reg ? 'CREATE ACCOUNT' : 'SIGN IN'}</button>
        <p className="auth-alt">{reg ? <>Already have an account? <Link href="/login">Login</Link></> : <>Don&apos;t have an account? <Link href="/register">Sign up free</Link></>}</p>
        <p className="auth-note">Demo clone · not affiliated with zyo.lol</p>
      </form>
    </main>
  );
}
