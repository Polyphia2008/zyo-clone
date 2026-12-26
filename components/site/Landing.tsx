'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, AudioLines, Check, ChevronDown, Disc3, Lock, Mic, Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import ThreeBackground from '../ThreeBackground';
import { ClaimForm, Footer, Nav } from './Site';
import { Clock } from '../profile/Widgets';

const WALL = ['luna','kai','mochi','sol','nova','iris','ember','yuki','rin','momo','ash','vy','nhi','bao','leo','mika','zed','aki','koi','pax','juno','lumi','hex','ori'];
const HUES = [222, 265, 200, 330, 25, 160, 240, 0, 285, 45];
function Wall() {
  return (
    <div className="wall" aria-hidden>
      {Array.from({ length: 6 }, (_, row) => (
        <div className="wall-row" key={row} style={{ animationDirection: row % 2 ? 'reverse' : 'normal' }}>
          {[0, 1].flatMap((copy) => Array.from({ length: 8 }, (_, i) => {
            const n = (row * 5 + i) % WALL.length, h = HUES[(row * 3 + i) % HUES.length], v = (row + i) % 4;
            return (
              <figure className={`wall-card v${v}`} key={`${copy}-${i}`} style={{ ['--h' as string]: h }}>
                <figcaption>@{WALL[n]}</figcaption>
                <div className="wall-ui">{v === 1 ? <strong>{(n % 11) + 1}:{String((n * 7) % 60).padStart(2, '0')}</strong> : <i />}<span /><span /><span /></div>
              </figure>
            );
          }))}
        </div>
      ))}
    </div>
  );
}

const Widget = ({ img, title, sub, cta }: { img: string; title: string; sub: string; cta?: string }) => (
  <div className="demo-widget"><img src={img} alt="" /><div><b>{title}</b><span>{sub}</span>{cta && <em>{cta}</em>}</div></div>
);
const SWAP = [
  <div key="a" className="demo-stack"><Widget img="/seed/luna.svg" title="luna.wav" sub="last seen 3 days ago" cta="View Profile" /><Widget img="/seed/kai.svg" title="kai" sub="261 Friends • 0 Followers" /></div>,
  <div key="b" className="demo-stack"><Widget img="/seed/mochi.svg" title="moonlit | club" sub="529 Online • 2,206 Members" cta="Join" /><Widget img="/seed/partner.svg" title="sol" sub="could be all that you need" /></div>,
];

const LINES = ['City lights are fading slow', 'I keep the window open wide', 'Your name still glows on my phone', 'I let it ring into the night', 'Moonlight, play it back again', 'Every word we never said'];
function MusicDemo() {
  const [t, setT] = useState(9);
  const [playing, setPlaying] = useState(true);
  useEffect(() => { if (!playing) return; const id = setInterval(() => setT((x) => (x + 1) % (LINES.length * 4)), 1000); return () => clearInterval(id); }, [playing]);
  const i = Math.floor(t / 4);
  return (
    <div className="music-demo">
      <ThreeBackground effect="rain" />
      <span className="bio-tag">@luna</span>
      <div className="music-me"><img src="/seed/luna.svg" alt="" /><b>Luna</b><span>miss her</span></div>
      <div className="music-panel">
        <b className="music-title">Moonlight Replay</b>
        <div className="music-ctrl">
          <span>0:{String(t).padStart(2, '0')}</span><div className="bar"><i style={{ width: `${(t / (LINES.length * 4)) * 100}%` }} /></div><span>0:{LINES.length * 4}</span>
          <button aria-label="Previous line" onClick={() => setT(Math.max(0, (i - 1) * 4))}><SkipBack size={13} fill="currentColor" /></button>
          <button className="play" aria-label={playing ? 'Pause demo' : 'Play demo'} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}</button>
          <button aria-label="Next line" onClick={() => setT(((i + 1) % LINES.length) * 4)}><SkipForward size={13} fill="currentColor" /></button>
        </div>
        <div className="music-lyrics">{[-1, 0, 1].map((d) => <p key={d} className={d === 0 ? 'on' : ''}>{LINES[(i + d + LINES.length) % LINES.length]}</p>)}</div>
      </div>
      <div className="music-panel music-now"><img src="/seed/kai.svg" alt="" /><div><b>Soft Static</b><span>zyo demo · up next</span></div></div>
    </div>
  );
}

const DOMAINS = [['zyo.lol', 217], ['cutes.lol', 335], ['hotwar.lol', 12], ['eboy.asia', 255], ['itooshii.lol', 345], ['larping.men', 145], ['cheater.dog', 20], ['imbroke.dev', 195], ['richboss.lol', 45]] as const;
export const COMPARE: [string, boolean][] = [['Social links', true], ['Color customization', true], ['Background effects', true], ['Username effects', true], ['Profile analytics', true], ['All profile layouts', false], ['Layout customization', false], ['Custom fonts', false], ['Cursor effects', false], ['Audio visualizer', false], ['Typewriter description', false], ['Custom metadata and SEO', false]];

export function CompareTable() {
  return (
    <div className="compare">
      <span className="ribbon">-20%</span>
      <table>
        <thead><tr><th><span className="sr">Feature</span></th><th><small>FREE</small><strong><sup>€</sup>0</strong><em>forever</em></th><th className="pro"><small>PREMIUM</small><strong><sup>€</sup>3.99 <s>4.99€</s></strong><em>one time</em></th></tr></thead>
        <tbody>{COMPARE.map(([name, free]) => (
          <tr key={name} className={free ? '' : 'locked'}><td>{free ? <Check size={13} className="feat" /> : <Lock size={13} className="feat" />}{name}</td>
            <td>{free ? <Check size={14} className="yes" aria-label="Included" /> : <X size={14} className="no" aria-label="Not included" />}</td>
            <td className="pro"><Check size={14} className="yes" aria-label="Included" /></td></tr>))}
        </tbody>
      </table>
    </div>
  );
}

export default function Landing() {
  const [swap, setSwap] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: 0.1 });
    root.current?.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <div className="landing" ref={root}>
      <Nav />
      <section className="hero" id="hero-section">
        <ThreeBackground effect="aurora" />
        <Wall />
        <div className="hero-shade" />
        <div className="hero-copy"><h1>One link.<br /><span>Entirely yours.</span></h1><p>Build a fast, expressive profile with real layouts, music, live widgets and the details that make it unmistakably you.</p></div>
        <div className="hero-claim"><p>Start with <b>43,000+</b> other creators now!</p><ClaimForm id="hero-claim" /></div>
      </section>

      <section className="sec sec-widgets" id="widgets-section">
        <div className="bio-demo reveal">
          <ThreeBackground effect="rain" />
          <span className="bio-tag">@ember</span>
          <div className="bio-me"><b>Ember</b><span>no plans, just naps 24/7</span></div>
          <div className="bio-cards"><h3>About</h3>{SWAP[swap]}</div>
        </div>
        <header className="sec-copy right reveal">
          <h2>Your internet,<br /><span>brought to life.</span></h2>
          <p>Connect everything of yours. zyo.lol turns live activity from your favorite platforms into cards that belong on your profile.</p>
          <button className="swap" onClick={() => setSwap(1 - swap)}><span className="hint">Click<br />to swap</span><div className="swap-peek">{SWAP[1 - swap]}</div></button>
          <div className="demo-clock"><Clock city="Seoul" timezone="Asia/Seoul" /></div>
        </header>
      </section>

      <section className="sec sec-music" id="music-section">
        <header className="sec-copy reveal">
          <h2>Miss your ex?<br /><span>We got you.</span></h2>
          <p>Add multiple tracks, synced lyrics and visual effects without sending visitors away from your profile.</p>
          <ul className="feats">
            <li><i><Mic size={15} /></i><div><b>Synced lyrics</b><small>Line-by-line lyrics follow the current track.</small></div></li>
            <li><i><Disc3 size={15} /></i><div><b>Multiple tracks</b><small>Build a playlist with shuffle and repeat.</small></div></li>
            <li><i><AudioLines size={15} /></i><div><b>Audio visualizers</b><small>Motion that reacts to your music and theme.</small></div></li>
          </ul>
        </header>
        <div className="reveal"><MusicDemo /></div>
      </section>

      <section className="sec sec-link" id="share-section">
        <header className="sec-copy reveal">
          <h2>Drop your link.<br /><span>It looks right.</span></h2>
          <p>Your link opens as a preview card with your name, bio and image on Discord. Every address leads to the same profile.</p>
          <small className="eyebrow">YOUR PROFILE, 9 ADDRESSES</small>
          <div className="domains">{DOMAINS.map(([d, h], i) => <span key={d} className={i === 0 ? 'main' : ''} style={{ ['--h' as string]: h }}>{d}</span>)}</div>
        </header>
        <div className="discord reveal" aria-label="Discord embed preview">
          <div className="dc-bar"><span className="dots"><i /><i /><i /></span><span className="url"><Lock size={10} /> discord.com</span></div>
          <div className="dc-body">
            <aside><b>zyo.lol <ChevronDown size={14} /></b>{[70, 85, 60, 90, 75, 80, 65, 88].map((w, i) => <span key={i} style={{ width: `${w}%` }} />)}</aside>
            <div className="dc-chat"><h4># bio-links</h4>
              <div className="msg"><img src="/seed/mochi.svg" alt="" /><div><b>mochi <small>9:41 PM</small></b><p>new bio just dropped</p><Link href="/luna">https://zyo.lol/luna</Link>
                <div className="embed"><div className="embed-img"><em>SPOILER</em></div><strong>Luna</strong><p>collecting quiet nights</p><Link href="/luna" className="embed-btn">View profile ↗</Link></div></div></div>
              <div className="msg"><img src="/seed/kai.svg" alt="" /><div><b>kai <small>9:41 PM</small></b><p>omg the colors</p></div></div>
              <div className="msg"><img src="/seed/partner.svg" alt="" /><div><b>sol <small>9:42 PM</small></b><p>drop the template pls</p></div></div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec sec-price" id="pricing-section">
        <div className="reveal"><CompareTable /></div>
        <header className="sec-copy reveal">
          <h2>Start free.<br /><span>Upgrade when ready.</span></h2>
          <p>Create a complete profile for free. Premium unlocks the deepest customization for one lifetime price.</p>
          <Link href="/pricing" className="textlink">Compare every feature <ArrowRight size={14} /></Link>
        </header>
      </section>

      <section className="sec-cta" id="cta-section">
        <div className="cta reveal"><h2>Claim your username</h2><p>Build unforgettable profile page today.</p><ClaimForm id="cta-claim" /></div>
      </section>
      <Footer />
    </div>
  );
}
