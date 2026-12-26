'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, Mail, Menu, X } from 'lucide-react';
import { FaDiscord } from 'react-icons/fa6';
import { toast } from 'sonner';

export const Logo = ({ big }: { big?: boolean }) => (
  <Link href="/" className="logo" aria-label="zyo.lol home">
    <svg viewBox="0 0 32 32" width={big ? 30 : 28} height={big ? 30 : 28} fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <circle cx="16" cy="16" r="14" opacity=".35" /><path d="M6 17a10 10 0 0 1 20-3" /><path d="M10 22c-2-8 3-12 7-12s6 3 6 7-4 5-5 2" /><path d="M15 27c-3-4-3-10 1-10s2 8 7 6" />
    </svg>
    <span>zyo<b>.lol</b></span>
  </Link>
);

export function Nav({ solid }: { solid?: boolean }) {
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { fetch('/api/auth/me').then((r) => r.json()).then((d) => setSignedIn(!!d.user)).catch(() => {}); }, []);
  return (
    <nav className={`nav ${solid ? 'nav-solid' : ''}`}>
      <Logo />
      <button className="nav-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
      <div className={`nav-links ${open ? 'open' : ''}`}>
        <Link href="/help">Help center</Link><Link href="/partner">Partner</Link><Link href="/pricing">Pricing</Link><Link href="/leaderboard">Leaderboard</Link>
        {signedIn ? <Link href="/dashboard" className="nav-cta">Dashboard</Link> : <><Link href="/login">Login</Link><Link href="/register" className="nav-cta">Get Started</Link></>}
      </div>
    </nav>
  );
}

export function ClaimForm({ id }: { id: string }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [state, setState] = useState<{ available: boolean; reason: string | null } | null>(null);
  useEffect(() => {
    setState(null);
    if (!name) return;
    const ctl = new AbortController();
    const t = setTimeout(() => fetch(`/api/auth/check?username=${encodeURIComponent(name)}`, { signal: ctl.signal }).then((r) => r.json()).then((d) => d.error || setState(d)).catch(() => {}), 300);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [name]);
  return (
    <form className="claim" onSubmit={(e) => {
      e.preventDefault();
      if (state && !state.available) return void toast.error(state.reason);
      router.push(name ? `/register?username=${encodeURIComponent(name)}` : '/register');
    }}>
      <label htmlFor={id}>zyo.lol/</label>
      <input id={id} value={name} maxLength={20} placeholder="yourname" autoComplete="off" spellCheck={false} onChange={(e) => setName(e.target.value.toLowerCase().replace(/\s/g, ''))} />
      <button type="submit">Claim <ArrowRight size={14} /></button>
      <p className={`claim-status ${state?.available ? 'ok' : 'bad'}`} role="status">{state ? (state.available ? `zyo.lol/${name} is available` : state.reason) : ''}</p>
    </form>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <div className="row"><Logo /><span className="status-pill"><i /> System Status</span></div>
          <p className="footer-desc">Elevate your online presence with the fastest, most customizable bio link platform built for creators.</p>
          <small>Demo clone for study purposes. Not affiliated with zyo.lol.</small>
        </div>
        <div><h4>GENERAL</h4><Link href="/login">Login</Link><Link href="/register">Register</Link><Link href="/pricing">Pricing</Link></div>
        <div><h4>COMMUNITY</h4><Link href="/leaderboard">Leaderboard</Link><Link href="/help">Help center</Link><Link href="/pricing">Premium</Link></div>
        <div><h4>LEGAL</h4><Link href="/privacy">Privacy</Link><Link href="/term">Terms</Link><Link href="/copyright">Copyright</Link></div>
      </div>
      <div className="footer-social"><a aria-label="Email" href="mailto:support@example.com"><Mail size={16} /></a><button aria-label="Discord" onClick={() => toast.info('No Discord server is linked in this demo')}><FaDiscord /></button></div>
      <div className="footer-mark" aria-hidden>zyo.lol</div>
    </footer>
  );
}
