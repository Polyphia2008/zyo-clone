'use client';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import { useState } from 'react';
import { api } from '@/lib/client';
import { useDash } from './store';

/** Drag & drop (mouse) plus arrow buttons (touch / keyboard). */
export function Sortable<T extends { id: number }>({ items, resource, className, render }: { items: T[]; resource: string; className: string; render: (item: T) => React.ReactNode }) {
  const { run } = useDash();
  const [drag, setDrag] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    const ids = items.map((x) => x.id); ids.splice(to, 0, ...ids.splice(from, 1));
    run(() => api(`/api/me/items/${resource}`, 'PUT', { ids }), 'Order updated');
  };
  return <div className={className}>{items.map((item, i) => (
    <div key={item.id} className="sort-item" draggable onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag !== null) move(drag, i); setDrag(null); }}>
      <div className="handle"><button aria-label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}><ArrowUp size={12} /></button><GripVertical size={15} aria-hidden /><button aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, i + 1)}><ArrowDown size={12} /></button></div>
      <div className="sort-body">{render(item)}</div>
    </div>))}</div>;
}
