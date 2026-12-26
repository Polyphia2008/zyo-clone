'use client';
import { useEffect } from 'react';

export function PointerEffects({ cursor, click, color }: { cursor: string; click: string; color: string }) {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const spawn = (x: number, y: number, cls: string, text = '', dx = 0, dy = 0) => {
      const el = document.createElement('span'); el.className = `fx ${cls}`; el.textContent = text;
      Object.assign(el.style, { left: `${x}px`, top: `${y}px`, color }); el.style.setProperty('--dx', `${dx}px`); el.style.setProperty('--dy', `${dy}px`);
      document.body.appendChild(el); el.addEventListener('animationend', () => el.remove());
    };
    let last = 0;
    const move = (e: PointerEvent) => {
      if (cursor === 'none' || e.timeStamp - last < 40) return; last = e.timeStamp;
      if (cursor === 'glow') spawn(e.clientX, e.clientY, 'fx-glow');
      else if (cursor === 'trail') spawn(e.clientX, e.clientY, 'fx-trail');
      else spawn(e.clientX, e.clientY, 'fx-spark', '✦', Math.random() * 30 - 15, 10 + Math.random() * 20);
    };
    const down = (e: PointerEvent) => {
      if (click === 'none') return;
      for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; spawn(e.clientX, e.clientY, 'fx-spark', click === 'hearts' ? '♥' : '•', Math.cos(a) * 50, Math.sin(a) * 50); }
    };
    addEventListener('pointermove', move); addEventListener('pointerdown', down);
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerdown', down); document.querySelectorAll('.fx').forEach((n) => n.remove()); };
  }, [cursor, click, color]);
  return null;
}
