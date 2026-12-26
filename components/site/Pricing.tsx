'use client';
import * as Accordion from '@radix-ui/react-accordion';
import { BadgeCheck, Braces, Check, ChevronDown, Copy, Eye, Gift, Globe, Heart, Image as ImageIcon, Link2, MonitorSmartphone, Star } from 'lucide-react';
import { FaCandyCane, FaDiscord, FaGhost, FaGraduationCap, FaHatWizard, FaHeart, FaMoon, FaTiktok } from 'react-icons/fa6';
import { GiCauldron, GiLantern, GiPumpkinLantern } from 'react-icons/gi';
import { toast } from 'sonner';
import { api } from '@/lib/client';
import { CompareTable } from './Landing';
import { Footer, Nav } from './Site';

const soon = () => toast.info('Payments are disabled in this demo');
async function buyPremium() {
  try { await api('/api/me/account', 'PATCH', { action: 'premium' }); toast.success('Demo Premium activated. No payment was taken.'); }
  catch (e) { const m = (e as Error).message; if (m === 'Please sign in') toast.warning('Sign in first to unlock the demo Premium', { action: { label: 'Login', onClick: () => location.assign('/login') } }); else toast.error(m); }
}
const PRODUCTS = [
  { icon: BadgeCheck, name: 'Verify', ribbon: true, desc: 'Enhance your profile with the Verified Badge.', items: ['Exclusive Verified Badge', 'Special Discord Server Role'], price: '8€', old: '10€', note: 'life-time' },
  { icon: Braces, name: 'Unleash', ribbon: true, green: true, desc: 'Unlock advanced customization features crafted for those who master creativity.', items: ['Custom CSS', 'Custom Markdown', 'Custom HTML', 'Unleash Badge'], price: '2.40€', old: '3€', note: 'life-time' },
  { icon: Globe, name: 'Custom Domain', desc: 'Use your own domain for your profile.', items: ['2 months · 1.50€', '1 year · 7.50€ (Save 17%)'], price: '1.50€', note: 'from' },
  { icon: ImageIcon, name: 'Image Host', ribbon: true, desc: 'Host images and clips with short links and custom Discord embeds.', items: ['30 GB storage, 50 GB with Premium', 'Files up to 100 MB, 250 MB with Premium', 'ShareX API keys and view analytics'], price: '2.40€', old: '3€', note: 'life-time' },
  { icon: Link2, name: 'Alias Slot', desc: 'One more alias URL that points to your profile.', items: ['Premium · 0.50€ first slot', 'Free plan · 1€ first slot'], price: '1€', old: '5€', note: 'first slot' },
  { icon: MonitorSmartphone, name: 'Profile Slot', desc: 'One more profile you can show on phones or desktops from the same link.', items: ['Premium · 1.50€', 'Free plan · 2€'], price: '2€', note: 'per slot' },
  { icon: Heart, name: 'Donator', desc: 'Support the site and show a Donator badge that grows with your tier.', items: ['I · Supporter 5€', 'II · Backer 10€', 'III · Patron 50€', 'IV · Benefactor 100€'], price: '5€', note: 'from', cta: 'Donate' },
  { icon: Star, name: 'Custom Badge', desc: 'One extra custom badge with your own image and name.', items: ['Your own badge image', 'Your own badge name', 'One token per badge'], price: '5€', note: 'per token' },
];
const SEASON = [['Lover', FaHeart, '#e11d48'], ['Candy', FaCandyCane, '#f472b6'], ['Pumpkin', GiPumpkinLantern, '#fb923c'], ['Lantern', GiLantern, '#fdba74'], ['Moon', FaMoon, '#e5e7eb'], ['Education', FaGraduationCap, '#60a5fa'], ['Witch Hat', FaHatWizard, '#a78bfa'], ['Cauldron', GiCauldron, '#4ade80'], ['Tombstone', FaGhost, '#cbd5e1']] as const;

export default function Pricing() {
  return (
    <div className="pricing">
      <Nav solid />
      <main>
        <section className="price-hero">
          <div>
            <h1>Get <span>Premium</span></h1>
            <p>Unlock full creative control and professional personalization with one payment. No subscription, yours for life.</p>
            <div className="price-line"><em>-20%</em><strong>3.99€</strong><s>4.99€</s><small>one-time · life-time access</small></div>
            <div className="row"><button className="btn primary big" onClick={buyPremium}>Buy Premium</button><button className="btn big" onClick={soon}><Gift size={15} />Gift</button></div>
            <ul className="checks">{['Advanced Customize', 'Advanced Effect', 'Exclusive Badge', 'More Layout', 'Description TypeWriter', 'Custom Metadata', 'Audio Visualizer', 'Cursor Effect'].map((f) => <li key={f}><Check size={14} />{f}</li>)}</ul>
          </div>
          <div className="price-card">
            <img src="/seed/kai.svg" alt="" className="price-avatar" />
            <div className="price-card-body"><span className="seen"><Eye size={13} /> 6,239</span><b>wowie</b><p>Website made in Vietnam.</p>
              <div className="price-icons"><FaDiscord /><FaTiktok /><button aria-label="Copy sample link" onClick={() => navigator.clipboard.writeText(location.origin + '/kai').then(() => toast.success('Link copied'), () => toast.error('Clipboard is blocked'))}><Copy size={28} /></button></div></div>
          </div>
        </section>
        <Accordion.Root type="single" collapsible className="price-compare">
          <Accordion.Item value="c">
            <Accordion.Header asChild><div className="compare-head"><h3>Compare plans</h3><span className="chip">Free <b>0€</b></span><span className="chip blue">Premium <b>3.99€</b></span><span className="chip green">Unleash <b>2.40€</b></span>
              <Accordion.Trigger className="btn acc">Show full comparison <ChevronDown size={14} /></Accordion.Trigger></div></Accordion.Header>
            <Accordion.Content><CompareTable /></Accordion.Content>
          </Accordion.Item>
        </Accordion.Root>
        <section>
          <div className="price-title"><h2>More products</h2><p>Pay once and keep it, or send any product to a friend as a gift.</p></div>
          <div className="products">{PRODUCTS.map((p) => (
            <article className={`product ${p.green ? 'green' : ''}`} key={p.name}>
              {p.ribbon && <span className="ribbon">-20%</span>}
              <div className="product-art"><p.icon size={44} /></div>
              <h3><p.icon size={16} />{p.name}</h3><p className="muted">{p.desc}</p>
              <ul className="checks one">{p.items.map((i) => <li key={i}><Check size={13} />{i}</li>)}</ul>
              <div className="product-foot"><strong>{p.price}</strong>{p.old && <s>{p.old}</s>}<small>{p.note}</small><button className="btn primary" onClick={soon}>{p.cta ?? 'Buy now'}</button><button className="btn" onClick={soon}><Gift size={13} />Gift</button></div>
            </article>))}
          </div>
        </section>
        <section>
          <div className="price-title"><h2>Collect the season</h2><p>Collect a limited event badge for your profile.</p></div>
          <div className="season">{SEASON.map(([n, Icon, c]) => (
            <article key={n}><i style={{ color: c }}><Icon size={24} /></i><b>{n}</b><span>2.50€</span><div className="row"><button className="btn primary" onClick={soon}>Buy</button><button className="btn" onClick={soon}><Gift size={12} />Gift</button></div></article>))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
