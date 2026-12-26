'use client';
import { BadgeCheck, Braces, Crown, Gem, Gift, Image as ImageIcon, Shield, Sparkles } from 'lucide-react';
import { useDash } from './store';
export default function Badges() {
  const { user, premium } = useDash();
  const list: [string, string, boolean, React.ElementType][] = [
    ['Premium', 'Buy premium to get.', premium, Crown], ['Staff', 'Only for the team.', user.role === 'ADMIN', Shield], ['Verified', 'Contact support.', false, BadgeCheck], ['Unleash', 'Not sold in this demo.', false, Braces],
    ['Image Host', 'Not sold in this demo.', false, ImageIcon], ['Gift', 'Send or receive a gift.', false, Gift], ['Gem', 'Picked by the team.', false, Gem], ['Spotlight', 'Our top bios.', false, Sparkles]];
  const owned = list.filter((b) => b[2]).length;
  return <div className="box"><div className="box-head"><h3>Badges</h3><small className="muted">{owned} of {list.length} collected</small></div>
    <div className="bar"><i style={{ width: `${(owned / list.length) * 100}%` }} /></div>
    <div className="two">{list.map(([n, d, has, Icon]) => <div className="line card" key={n}><span className="ico"><Icon size={16} /></span><div><b>{n}</b><small className="muted">{d}</small></div><em className={has ? 'chip blue' : 'chip'}>{has ? 'Owned' : 'Locked'}</em></div>)}</div></div>;
}
