'use client';

import { useMemo, useState } from 'react';
import type { Outlet, Visit } from '@/lib/types';
import { KATEGORI, KATEGORI_INFO, kategori, type Kategori } from '@/lib/kategori';

// Monitoring hasil kunjungan (berhasil NOO, CB, tidak ketemu, tutup, dst.) untuk wilayah terpilih.
// Hanya membaca kunjungan — tidak mengubah isian di aplikasi maupun Google Sheet.
export default function HasilMonitor({ scope, last }: { scope: Outlet[]; last: Map<string, Visit> }) {
  const [open, setOpen] = useState<Kategori | null>(null);

  const groups = useMemo(() => {
    const g = new Map<Kategori, { o: Outlet; v: Visit }[]>(KATEGORI.map((k) => [k, []]));
    for (const o of scope) {
      const v = last.get(o.id);
      if (v) g.get(kategori(v))!.push({ o, v });
    }
    g.forEach((list) => list.sort((a, b) => b.v.visit_time.localeCompare(a.v.visit_time)));
    return g;
  }, [scope, last]);

  const sudah = Array.from(groups.values()).reduce((n, l) => n + l.length, 0);
  const max = Math.max(1, ...Array.from(groups.values()).map((l) => l.length));
  const pct = (n: number) => (sudah ? Math.round((n / sudah) * 1000) / 10 : 0);

  return (
    <section className="space-y-2">
      <div>
        <h2 className="text-sm font-semibold text-slate-900">Hasil Kunjungan</h2>
        <p className="text-xs text-slate-500">
          Dari {sudah.toLocaleString('id-ID')} outlet yang sudah didatangi · ketuk untuk melihat daftar outletnya
        </p>
      </div>

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
        {KATEGORI.map((k) => {
          const list = groups.get(k)!;
          const isOpen = open === k;
          return (
            <div key={k}>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : k)}
                disabled={list.length === 0}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-left disabled:opacity-50"
              >
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: KATEGORI_INFO[k].color }} />
                <span className="w-32 shrink-0 text-xs font-semibold text-slate-800 sm:w-44">
                  {k}
                  <span className="block text-[10px] font-normal text-slate-400">{KATEGORI_INFO[k].desc}</span>
                </span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <span
                    className="block h-full rounded-full"
                    style={{ width: `${(list.length / max) * 100}%`, background: KATEGORI_INFO[k].color }}
                  />
                </span>
                <span className="w-10 text-right text-sm font-bold tabular-nums text-slate-900">{list.length.toLocaleString('id-ID')}</span>
                <span className="w-11 text-right text-[11px] tabular-nums text-slate-500">{pct(list.length)}%</span>
                <span className={`w-3 text-slate-400 transition ${isOpen ? 'rotate-90' : ''}`}>›</span>
              </button>
              {isOpen && (
                <ul className="max-h-80 space-y-1.5 overflow-y-auto bg-slate-50 px-3 py-2">
                  {list.map(({ o, v }) => (
                    <li key={o.id} className="rounded-lg bg-white p-2 text-xs shadow-sm">
                      <p className="font-semibold text-slate-900">
                        {o.is_new && <span className="nof-new mr-1">NEW</span>}
                        {o.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {[o.kelurahan, o.kecamatan].filter(Boolean).join(', ')} · {v.sales_name} ·{' '}
                        {new Date(v.visit_time).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                      </p>
                      {(v.alasan || v.notes) && (
                        <p className="mt-0.5 whitespace-pre-line text-[11px] text-slate-700">
                          {[v.alasan, v.notes].filter(Boolean).join(' — ')}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-[11px] text-slate-400">
        Kunjungan yang memakai pilihan hasil dihitung sesuai pilihannya. Kunjungan lama berupa catatan bebas dikelompokkan otomatis
        dari isi catatannya — isian di Google Sheet tidak diubah.
      </p>
    </section>
  );
}
