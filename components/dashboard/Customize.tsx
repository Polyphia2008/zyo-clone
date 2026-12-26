'use client';
import * as Tabs from '@radix-ui/react-tabs';
import { LogIn, Music, Palette, Plus, Sparkles, User, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { BG_EFFECTS, CARD_ANIMATIONS, CLICK_EFFECTS, CURSOR_EFFECTS, FONTS, NAME_EFFECTS } from '@/lib/constants';
import { Modal } from '../ui';
import { AssetField, ColorField, Field, SelectField, SliderField, SwitchField, TextField, useLocked } from './fields';
import { useDash } from './store';

const opts = (list: readonly string[]) => list.map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }));
function TypewriterManager() {
  const { draft, set } = useDash(); const locked = useLocked('typewriter');
  const [line, setLine] = useState('');
  const add = () => {
    if (!line.trim()) return void toast.warning('Type a line first');
    if (draft.typewriterLines.length >= 8) return void toast.warning('Up to 8 lines');
    set('typewriterLines', [...draft.typewriterLines, line.trim()]); setLine('');
  };
  return (
    <Field label="Description TypeWriter" k="typewriter" stack>
      <Modal title="Manager Typewriter" trigger={<button className="btn block" disabled={locked}>Manager Typewriter</button>}>
        <SwitchField k="typewriter" label="Enable Typewriter" />
        <div className="row"><input className="input" aria-label="Enter text" placeholder="Enter Text" maxLength={120} value={line} onChange={(e) => setLine(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} /><button className="btn" aria-label="Add line" onClick={add}><Plus size={15} /></button></div>
        <h4>My text</h4>
        {draft.typewriterLines.map((l, i) => <div className="line card slim" key={i}><div><b>{l}</b></div><button className="icon-btn" aria-label={`Remove line ${i + 1}`} onClick={() => set('typewriterLines', draft.typewriterLines.filter((_, k) => k !== i))}><X size={13} /></button></div>)}
        <SliderField k="typewriterSpeed" label="Delay per character" min={20} max={200} unit="ms" />
        <p className="muted small">Close this window and press Save Changes to publish.</p>
      </Modal>
    </Field>
  );
}
export default function Customize() {
  const { premium } = useDash();
  return (
    <Tabs.Root defaultValue="general">
      <Tabs.List className="subtabs" aria-label="Customize section">
        <Tabs.Trigger value="general"><User size={14} />General</Tabs.Trigger><Tabs.Trigger value="style"><Palette size={14} />Style</Tabs.Trigger><Tabs.Trigger value="effects"><Sparkles size={14} />Effects</Tabs.Trigger><Tabs.Trigger value="entry"><LogIn size={14} />Entry</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="general" className="columns">
        <section><h3 className="rule">Assets</h3>
          <AssetField k="avatar" label="Avatar" hint="Customize your profile picture." />
          <SelectField k="avatarShape" label="Avatar styling" options={opts(['circle', 'rounded', 'square'])} />
          <AssetField k="wallpaper" label="Wallpaper" hint="Image behind your profile." />
          <AssetField k="banner" label="Banner" hint="Image shown at the top of your card." />
          <Field label="Audio" hint="Songs that play on your profile."><Link className="btn" href="/dashboard/music"><Music size={14} />Open audio manager</Link></Field>
          <h3 className="rule">Other</h3>
          <SwitchField k="likeSystem" label="Like System" /><SwitchField k="volumeControl" label="Volume Control" /><SwitchField k="hideViews" label="Hide View" /><SwitchField k="shuffle" label="Random Music" />
        </section>
        <section><h3 className="rule">Information</h3>
          <TextField k="displayName" label="Display Name" max={32} />
          <TextField k="location" label="Location" placeholder="Your Location" max={40} />
          <TextField k="bio" label="Description" max={250} area />
          <TypewriterManager />
        </section>
      </Tabs.Content>
      <Tabs.Content value="style" className="columns">
        <section><h3 className="rule">Color</h3><ColorField k="descColor" label="Description" /><ColorField k="nameColor" label="Display Name" /><ColorField k="cardColor" label="Card" /><ColorField k="accentColor" label="Accent & Effects" /><ColorField k="bgColor" label="Background" /></section>
        <section><h3 className="rule">Text</h3>
          <SelectField k="font" label="Font Style" options={FONTS.map((f) => ({ value: f.id, label: f.name, disabled: f.id === 'custom' && !premium }))} />
          <AssetField k="customFont" label="Custom font" hint=".ttf, .otf or .woff2" kind="font" />
          <h3 className="rule">Card</h3><SliderField k="opacity" label="Opacity" min={0} max={100} unit="%" /><SliderField k="blur" label="Blur" min={0} max={40} unit="px" /><SliderField k="radius" label="Profile Border Radius" min={0} max={60} unit="px" />
          <h3 className="rule">Border</h3><SwitchField k="border" label="Enable Border" /><ColorField k="borderColor" label="Border Color" /><SliderField k="borderWidth" label="Border Width" min={1} max={6} unit="px" />
        </section>
      </Tabs.Content>
      <Tabs.Content value="effects" className="columns">
        <section><h3 className="rule">Effects</h3><SelectField k="bgEffect" label="Background Effect" options={opts(BG_EFFECTS)} /><SelectField k="nameEffect" label="Name Effect" options={opts(NAME_EFFECTS)} /><SelectField k="cardAnimation" label="Card Animation" options={opts(CARD_ANIMATIONS)} /></section>
        <section><h3 className="rule">Audio</h3><SwitchField k="visualizer" label="Audio Visualizer" /><ColorField k="visualizerColor" label="Audio Visualizer Color" />
          <h3 className="rule">Cursor</h3><SelectField k="cursorEffect" label="Cursor Effect" options={opts(CURSOR_EFFECTS)} /><SelectField k="clickEffect" label="Click Effect" options={opts(CLICK_EFFECTS)} /></section>
      </Tabs.Content>
      <Tabs.Content value="entry" className="columns"><section><h3 className="rule">Enter Screen</h3><SwitchField k="enterScreen" label="Enable Enter Screen" hint="Visitors click once before the page (and music) starts." /><TextField k="enterTitle" label="Title" max={80} /></section></Tabs.Content>
    </Tabs.Root>
  );
}
