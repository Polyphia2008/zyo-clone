'use client';
import { Globe, Lock } from 'lucide-react';
import { AssetField, SelectField, TextField } from './fields';
import { useDash } from './store';
export default function Metadata() {
  const { draft, user } = useDash();
  const title = draft.seoTitle || draft.displayName;
  const image = draft.ogImage || draft.banner || draft.avatar;
  return (<>
    <div className="box"><h3>Tab</h3><p className="muted small">How your profile looks in a browser tab.</p><div className="two">
      <div><TextField k="seoTitle" label="Website Title" placeholder={draft.displayName} max={70} /><AssetField k="favicon" label="Website Favicon" hint="Small icon in the tab." />
        <SelectField k="tabEffect" label="Tab title effect" options={['none', 'typewriter', 'marquee', 'blink'].map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }))} /></div>
      <div><b className="small">Preview</b><div className="tab-preview"><div><span className="dots"><i /><i /><i /></span><span className="tab"><Globe size={13} />{title}</span></div><p><Lock size={10} /> https://zyo.lol/{user.username}</p></div></div>
    </div></div>
    <div className="box"><h3>Embed</h3><p className="muted small">How your profile looks when you share its link.</p><div className="two">
      <div><TextField k="seoDescription" label="Website Description" placeholder={draft.bio} max={200} area /><AssetField k="ogImage" label="Embed Image" hint="The image in the preview." /></div>
      <div><b className="small">Preview</b><div className="embed-preview"><strong>{title}</strong><p>{draft.seoDescription || draft.bio}</p><small>https://zyo.lol/{user.username}</small>{image && <img src={image} alt="Embed preview" />}</div></div>
    </div></div>
  </>);
}
