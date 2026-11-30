import type { Visit } from './types';

// Kategori monitoring hasil kunjungan. Hanya dihitung di tampilan — isian di Google Sheet tidak diubah.
// Kunjungan yang sudah memakai pilihan hasil dibaca dari pilihannya; kunjungan lama (catatan bebas)
// dikelompokkan dari kata kunci di catatannya.
export const KATEGORI = [
  'Deal NOO',
  'Proses NOO',
  'CB salesman',
  'Belum / tidak mau CB',
  'Tidak ketemu',
  'Toko tutup',
  'Perlu follow-up',
  'Lainnya',
] as const;
export type Kategori = (typeof KATEGORI)[number];

export const KATEGORI_INFO: Record<Kategori, { color: string; desc: string }> = {
  'Deal NOO': { color: '#16a34a', desc: 'Berhasil NOO' },
  'Proses NOO': { color: '#65a30d', desc: 'Sedang / akan di-NOO' },
  'CB salesman': { color: '#2563eb', desc: 'Sudah jadi CB salesman' },
  'Belum / tidak mau CB': { color: '#dc2626', desc: 'Belum mau CB, harga, beli di agen, dll.' },
  'Tidak ketemu': { color: '#7c3aed', desc: 'Toko / pemilik tidak ditemukan' },
  'Toko tutup': { color: '#475569', desc: 'Tutup permanen / pindah / bangkrut' },
  'Perlu follow-up': { color: '#d97706', desc: 'Dijadwalkan kunjungan ulang' },
  Lainnya: { color: '#94a3b8', desc: 'Catatan kosong atau tidak bisa dikelompokkan' },
};

const has = (t: string, re: RegExp) => re.test(t);
const TIDAK_KETEMU =
  /(tidak|tdk|ga|gak|nggak|belum)\s*(di\s*)?(ke\s*)?(ketem|ketmu|kwtemu|temu|ditemu|bertemu)|tidak ada (toko|tokonya|pemilik|orang)|(toko|tokonya|outlet|fisik outlet|titik outlet) (sudah )?tidak ada|sudah tidak ada|maps tidak ada|salah map|titik (tidak|tdk) (sesuai|akurat|ada)|alamat tidak sesuai|pemilik (tidak|tdk) ada/;
const TUTUP = /tutup|tutuo|tidak beroperasi|bangkrut|tidak jualan|tidak berjualan|ganti (bengkel|usaha)|alih usaha|pindah|sudah tidak aktif/;
const SEMENTARA = /sedang tutup|saat ini tutup|akan di\s*(fu|follow)|follow\s*up|\bfu\b|kordinasi|koordinasi|konfirmasi|berfikir|berpikir|menunggu|nunggu|minta di\s*hubungi/;
const BELUM_CB =
  /belum\s*(jadi\s*)?cb|tidak mau|tdk mau|ga mau|belum mau|tidak bersedia|belum bersedia|belum bisa|belum niat|belum ada pemilik|harga|beli di|ambil (di|dari|dr|dri)|pengambilan (dr|dari|di)|hanya (jual|menjual|mejual)|tidak jual|eksklusif|ekslusif|kontrak aqua|pembayaran sulit|delete|buntu|gang sempit|parkir|tempatnya terbatas/;
const CB = /\bcb\b|kode outlet|dicover/;

export function kategori(v: Visit): Kategori {
  // 1) isian baru: pilihan hasil
  if (v.hasil === 'Deal NOO') return 'Deal NOO';
  if (v.hasil === 'CB salesman') return 'CB salesman';
  if (v.hasil === 'Perlu follow-up') return 'Perlu follow-up';
  if (v.hasil === 'Tidak mau CB') {
    if (v.alasan === 'Toko tutup / pindah') return 'Toko tutup';
    if (v.alasan === 'Pemilik tidak ada / tidak bisa ditemui') return 'Tidak ketemu';
    return 'Belum / tidak mau CB';
  }
  // 2) isian lama: baca catatan
  const t = (v.notes || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const tolakNoo = has(t, /(tidak|tdk|belum)\s*(mau|bersedia)/);
  if (has(t, /(deal|berhasil|sudah|jadi)\s*noo|^noo\b/) && !tolakNoo && !has(t, /tidak|belum/)) return 'Deal NOO';
  if (has(t, /proses noo|akan di\s*noo|\bnoo\b|bersedia di\s*(register|regis|proses)|proses regis/) && !tolakNoo) return 'Proses NOO';
  const belumCb = has(t, /^belum\s*cb/);
  if (!belumCb && (has(t, /(sudah|jadi|menjadi|menajdi)\s*(jadi\s*)?cb/) || (has(t, CB) && !has(t, BELUM_CB)))) return 'CB salesman';
  if (has(t, TIDAK_KETEMU)) return 'Tidak ketemu';
  if (has(t, TUTUP) && !has(t, SEMENTARA)) return 'Toko tutup';
  if (v.visit_status === 'followup' || has(t, SEMENTARA)) return 'Perlu follow-up';
  if (has(t, BELUM_CB)) return 'Belum / tidak mau CB';
  return 'Lainnya';
}
