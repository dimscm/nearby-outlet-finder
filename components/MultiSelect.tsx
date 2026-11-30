'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

interface Props {
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  placeholder: string; // teks saat tidak ada yang dipilih (= semua)
  unit: string; // mis. "kecamatan"
  disabled?: boolean;
}

// Dropdown pilih banyak dengan kotak cari — nyaman di HP
export default function MultiSelect({ options, value, onChange, placeholder, unit, disabled }: Props) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('touchstart', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('touchstart', close);
    };
  }, [open]);

  const shown = useMemo(() => options.filter((o) => o.toLowerCase().includes(q.toLowerCase())), [options, q]);
  const set = new Set(value);
  const toggle = (o: string) => onChange(set.has(o) ? value.filter((x) => x !== o) : [...value, o]);
  const label =
    value.length === 0 ? placeholder : value.length <= 2 ? value.join(', ') : `${value.length} ${unit}: ${value.slice(0, 2).join(', ')}, …`;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-300 bg-white px-2 py-2 text-left text-sm disabled:bg-slate-100 disabled:text-slate-400"
      >
        <span className={`truncate ${value.length ? 'font-semibold text-slate-900' : ''}`}>{label}</span>
        <span className="text-slate-400">▾</span>
      </button>
      {open && (
        <div className="absolute left-0 right-0 z-[1100] mt-1 rounded-xl border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center gap-2 border-b border-slate-100 p-2">
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`Cari ${unit}…`}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
            />
            {value.length > 0 && (
              <button type="button" onClick={() => onChange([])} className="shrink-0 text-xs font-semibold text-blue-600">
                Hapus
              </button>
            )}
          </div>
          <ul className="max-h-64 overflow-y-auto py-1">
            {shown.map((o) => (
              <li key={o}>
                <label className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50">
                  <input type="checkbox" checked={set.has(o)} onChange={() => toggle(o)} className="h-4 w-4 accent-blue-600" />
                  {o}
                </label>
              </li>
            ))}
            {shown.length === 0 && <li className="px-3 py-2 text-xs text-slate-400">Tidak ditemukan.</li>}
          </ul>
          <div className="flex items-center justify-between border-t border-slate-100 p-2">
            <span className="text-xs text-slate-500">{value.length ? `${value.length} dipilih` : `Semua ${unit}`}</span>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">
              Selesai
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
