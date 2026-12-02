import { BookOpen, ShieldCheck, Layers, TrendingUp } from 'lucide-react';

const METRICS_GUIDE = [
  {
    name: '1. Impressions (Tayangan)',
    meaning: 'Seberapa sering algoritma menguji videomu ke audiens. Selalu baca bersamaan dengan CTR.',
    benchmark: 'Minimal 3–5× jumlah subscriber dalam 7 hari pertama.',
    redFlag: 'Berhenti datar <200 di 48 jam (topik kurang dicari / gelombang uji gagal).',
  },
  {
    name: '2. CTR (Click-Through Rate)',
    meaning: 'Daya tarik Ide + Judul + Thumbnail. Saat tayangan meluas, CTR wajar turun sedikit.',
    benchmark: 'Bulan 1–3: ≥3,5% · Bulan 4–6: ≥5% · Bulan 7+: ≥6%.',
    redFlag: '<3% pada 48 jam pertama dengan >500 tayangan → perbaiki packaging.',
  },
  {
    name: '3. AVD & APV (Durasi & % Tonton)',
    meaning: 'Mengukur nilai dan tempo isi video. Untuk target 4.000 jam tayang, AVD (menit) sangat krusial.',
    benchmark: 'AVD ≥4–5 menit & APV ≥40–45% (untuk video 8–12 menit).',
    redFlag: 'AVD <2,5 menit atau APV <28%.',
  },
  {
    name: '4. Retensi Audiens (Grafik Detik-ke-Detik)',
    meaning: 'Membedah bagian yang membuat penonton bertahan, memutar ulang (spike), atau kabur (dip).',
    benchmark: 'Detik ke-30: ≥65% · Tengah: melandai datar · Akhir: tanpa anjlok tajam.',
    redFlag: 'Jatuh ke <50% sebelum detik ke-30 (hook lambat atau terasa clickbait).',
  },
  {
    name: '5. Konversi Subscriber',
    meaning: 'Seberapa kuat video mengubah penonton baru jadi pengikut setia. Pantau juga Returning Viewers.',
    benchmark: '≥10–20 subscriber per 1.000 views (1%–2%).',
    redFlag: '<5 subscriber per 1.000 views.',
  },
  {
    name: '6. Sumber Trafik',
    meaning: 'Search = fondasi evergreen, Browse = skala beranda, Suggested = efek bola salju.',
    benchmark: 'Bulan 1–4: Search ≥50% · Bulan 5+: Browse + Suggested ≥50%.',
    redFlag: '90% trafik hanya dari External (share manual).',
  },
  {
    name: '7. Pendapatan & Effective RPM',
    meaning: 'Total pendapatan (AdSense + Produk Digital + Afiliasi + Sponsor) dibagi ribuan views.',
    benchmark: 'RPM AdSense ID: Rp8–20 rb · Effective RPM target: ≥Rp40–100 rb.',
    redFlag: 'Views naik tapi Effective RPM turun → penawaran di deskripsi kurang relevan.',
  },
];

export function GuideTab() {
  return (
    <div className="space-y-6">
      {/* 7 Metrics Dictionary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-orange-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Kamus 7 Metrik Inti & Patokan Sehat (Pulang Tepat Waktu)
            </h3>
            <p className="text-xs text-slate-500">
              Referensi cepat dari sistem_analitik_dan_evaluasi_youtube.md — fokus hanya pada 7 angka ini.
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr className="border-b border-slate-200">
                <th className="px-3 py-2.5 font-semibold">Metrik</th>
                <th className="px-3 py-2.5 font-semibold">Cara Membaca</th>
                <th className="px-3 py-2.5 font-semibold">Patokan Sehat</th>
                <th className="px-3 py-2.5 font-semibold">Tanda Bahaya (Red Flag)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {METRICS_GUIDE.map((m) => (
                <tr key={m.name} className="hover:bg-slate-50">
                  <td className="px-3 py-3 font-bold text-slate-900">{m.name}</td>
                  <td className="px-3 py-3 text-slate-700">{m.meaning}</td>
                  <td className="px-3 py-3 font-medium text-emerald-700">{m.benchmark}</td>
                  <td className="px-3 py-3 font-medium text-rose-700">{m.redFlag}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4 Strategic Rules */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <RuleCard
          icon={<Layers className="h-5 w-5 text-indigo-600" />}
          title="1. Pisahkan Penarik Trafik vs Penghasil Uang"
          desc="Video Eksperimen (Manual vs AI) biasanya unggul di Browse & Views, sedangkan Tutorial Excel/Karier unggul di Konversi Subscriber, Lead Magnet, dan Penjualan Template. Jaga keduanya seimbang."
        />
        <RuleCard
          icon={<ShieldCheck className="h-5 w-5 text-emerald-600" />}
          title="2. Aturan 3 Data Sebelum Memvonis"
          desc="Satu video sepi bisa jadi hanya salah thumbnail atau momentum. Baru ubah strategi besar sebuah pilar jika 3 video berturut-turut di format sama menunjukkan retensi & konversi rendah."
        />
        <RuleCard
          icon={<TrendingUp className="h-5 w-5 text-orange-600" />}
          title="3. Catalog Compounding Tiap Kuartal"
          desc="Setiap 3 bulan, ambil 5 video lama dengan APV ≥40% tapi CTR <3,5%, lalu ganti thumbnail dan judulnya. Sesi re-packaging 2 jam bisa membangkitkan ribuan tayangan tanpa rekam ulang."
        />
        <RuleCard
          icon={<BookOpen className="h-5 w-5 text-sky-600" />}
          title="4. Ukur Loyalitas Lewat Returning Viewers"
          desc="Subscriber bisa pasif. Jika Returning Viewers terus naik setiap bulan, artinya posisi kanal kuat dan audiens siap membeli produk digital, kursus mini, atau membership."
        />
      </div>
    </div>
  );
}

function RuleCard({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center gap-2.5">
        <div className="rounded-xl bg-slate-100 p-2">{icon}</div>
        <h4 className="text-sm font-bold text-slate-900">{title}</h4>
      </div>
      <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{desc}</p>
    </div>
  );
}
