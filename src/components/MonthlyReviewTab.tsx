import { useState } from 'react';
import { Copy, Check, Plus, Trophy, AlertCircle, CalendarRange } from 'lucide-react';
import type { VideoEntry, MonthlyReview } from '../types';
import {
  formatNumber,
  formatRupiah,
  getTotalRevenue,
  getWatchHours,
  generateMonthlyMarkdown,
} from '../utils/analytics';

interface MonthlyReviewTabProps {
  videos: VideoEntry[];
  reviews: MonthlyReview[];
  onSaveReview: (review: MonthlyReview) => void;
}

export function MonthlyReviewTab({ videos, reviews, onSaveReview }: MonthlyReviewTabProps) {
  const availableMonths = Array.from(
    new Set(videos.map((v) => v.tanggalTayang.slice(0, 7)))
  ).sort((a, b) => b.localeCompare(a));

  const [selectedMonth, setSelectedMonth] = useState(
    availableMonths[0] || new Date().toISOString().slice(0, 7)
  );

  const existing = reviews.find((r) => r.bulan === selectedMonth);
  const [returningViewers, setReturningViewers] = useState(existing?.returningViewers || 0);
  const [kontakBaruEmailWA, setKontakBaruEmailWA] = useState(existing?.kontakBaruEmailWA || 0);
  const [keputusanDoubleDown, setKeputusanDoubleDown] = useState(
    existing?.keputusanDoubleDown || ''
  );
  const [keputusanStop, setKeputusanStop] = useState(existing?.keputusanStop || '');
  const [penyesuaianMonetisasi, setPenyesuaianMonetisasi] = useState(
    existing?.penyesuaianMonetisasi || ''
  );
  const [copied, setCopied] = useState(false);

  const handleMonthChange = (m: string) => {
    setSelectedMonth(m);
    const ex = reviews.find((r) => r.bulan === m);
    setReturningViewers(ex?.returningViewers || 0);
    setKontakBaruEmailWA(ex?.kontakBaruEmailWA || 0);
    setKeputusanDoubleDown(ex?.keputusanDoubleDown || '');
    setKeputusanStop(ex?.keputusanStop || '');
    setPenyesuaianMonetisasi(ex?.penyesuaianMonetisasi || '');
  };

  const monthVideos = videos.filter((v) => v.tanggalTayang.startsWith(selectedMonth));
  const totalViews = monthVideos.reduce((s, v) => s + (v.views28h || v.views7h), 0);
  const totalWatchHours = monthVideos.reduce((s, v) => s + getWatchHours(v), 0);
  const totalSubs = monthVideos.reduce((s, v) => s + v.subBaru28h, 0);
  const totalRev = monthVideos.reduce((s, v) => s + getTotalRevenue(v), 0);
  const avgCtr = monthVideos.length
    ? Number((monthVideos.reduce((s, v) => s + v.ctr7h, 0) / monthVideos.length).toFixed(2))
    : 0;
  const avgApv = monthVideos.length
    ? Number((monthVideos.reduce((s, v) => s + v.apv, 0) / monthVideos.length).toFixed(1))
    : 0;
  const effRpm = totalViews > 0 ? Math.round((totalRev / totalViews) * 1000) : 0;

  const sortedByPerf = [...monthVideos].sort(
    (a, b) => getWatchHours(b) + b.subBaru28h * 5 - (getWatchHours(a) + a.subBaru28h * 5)
  );
  const top2 = sortedByPerf.slice(0, 2);
  const bottom2 = sortedByPerf.length > 2 ? sortedByPerf.slice(-2).reverse() : [];
  const repackagingCandidates = videos.filter((v) => v.apv >= 40 && v.ctr7h < 3.5);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveReview({
      id: existing?.id || `mr-${selectedMonth}`,
      bulan: selectedMonth,
      returningViewers,
      kontakBaruEmailWA,
      keputusanDoubleDown,
      keputusanStop,
      penyesuaianMonetisasi,
    });
  };

  const handleCopyMd = () => {
    const md = generateMonthlyMarkdown(
      {
        id: 'tmp',
        bulan: selectedMonth,
        returningViewers,
        kontakBaruEmailWA,
        keputusanDoubleDown,
        keputusanStop,
        penyesuaianMonetisasi,
      },
      monthVideos,
      repackagingCandidates
    );
    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Month selector */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <CalendarRange className="h-5 w-5 text-orange-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Ulasan Performa Bulanan (Evaluasi Makro 60 Menit)
            </h3>
            <p className="text-xs text-slate-500">
              Otomatis merangkum seluruh video yang tayang pada bulan terpilih.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedMonth}
            onChange={(e) => handleMonthChange(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800"
          >
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                Bulan {m}
              </option>
            ))}
          </select>
          <button
            onClick={handleCopyMd}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" /> Disalin!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" /> Copy Markdown
              </>
            )}
          </button>
        </div>
      </div>

      {/* Executive Summary Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <SummaryBox label="Total Views Bulan Ini" value={formatNumber(totalViews)} sub={`${monthVideos.length} video panjang`} />
        <SummaryBox label="Estimasi Jam Tayang" value={`${totalWatchHours.toFixed(1)} jam`} sub={`Avg APV ${avgApv}% · CTR ${avgCtr}%`} />
        <SummaryBox label="Subscriber Baru" value={`+${formatNumber(totalSubs)}`} sub={`Returning: ${formatNumber(returningViewers)}`} />
        <SummaryBox label="Effective RPM" value={formatRupiah(effRpm)} sub={`Total: ${formatRupiah(totalRev)}`} highlight />
      </div>

      {/* Top 2 vs Bottom 2 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
            <Trophy className="h-4 w-4" />
            Top 2 Video Terbaik Bulan {selectedMonth}
          </div>
          <div className="mt-3 space-y-3">
            {top2.map((v, i) => (
              <div key={v.id} className="rounded-xl bg-emerald-50/60 p-3 text-xs">
                <div className="font-bold text-slate-900">
                  #{i + 1} {v.kodeEp} — {v.judul}
                </div>
                <div className="mt-1 flex flex-wrap gap-3 text-slate-600">
                  <span>CTR: <strong>{v.ctr7h}%</strong></span>
                  <span>APV: <strong>{v.apv}%</strong></span>
                  <span>Sub: <strong>+{v.subBaru28h}</strong></span>
                  <span>Pendapatan: <strong>{formatRupiah(getTotalRevenue(v))}</strong></span>
                </div>
              </div>
            ))}
            {top2.length === 0 && <p className="text-xs text-slate-400">Belum ada video di bulan ini.</p>}
          </div>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-rose-800">
            <AlertCircle className="h-4 w-4" />
            Bottom 2 Video Terlemah Bulan {selectedMonth}
          </div>
          <div className="mt-3 space-y-3">
            {bottom2.map((v, i) => (
              <div key={v.id} className="rounded-xl bg-rose-50/60 p-3 text-xs">
                <div className="font-bold text-slate-900">
                  #{i + 1} {v.kodeEp} — {v.judul}
                </div>
                <div className="mt-1 flex flex-wrap gap-3 text-slate-600">
                  <span>CTR: <strong>{v.ctr7h}%</strong></span>
                  <span>APV: <strong>{v.apv}%</strong></span>
                  <span>Sub: <strong>+{v.subBaru28h}</strong></span>
                  <span>Trafik: <strong>{v.trafikUtama}</strong></span>
                </div>
              </div>
            ))}
            {bottom2.length === 0 && (
              <p className="text-xs text-slate-400">Butuh minimal 3 video di bulan ini untuk pembanding.</p>
            )}
          </div>
        </div>
      </div>

      {/* Strategic Decision Form */}
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <h3 className="text-base font-bold text-slate-900">
          Catatan Loyalitas & Keputusan Strategis Bulan Depan
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Returning Viewers (dari YouTube Studio → Audience)
            </label>
            <input
              type="number"
              value={returningViewers}
              onChange={(e) => setReturningViewers(Number(e.target.value))}
              className="input-std"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Kontak Baru Email / WhatsApp Channel Bulan Ini
            </label>
            <input
              type="number"
              value={kontakBaruEmailWA}
              onChange={(e) => setKontakBaruEmailWA(Number(e.target.value))}
              className="input-std"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-emerald-700">
              1. Lipat Gandakan (Double Down)
            </label>
            <textarea
              rows={3}
              value={keputusanDoubleDown}
              onChange={(e) => setKeputusanDoubleDown(e.target.value)}
              placeholder="Buat 2 video turunan dari Top 2 pemenang bulan ini..."
              className="input-std"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-rose-700">
              2. Hentikan / Kurangi (Aturan 3 Data)
            </label>
            <textarea
              rows={3}
              value={keputusanStop}
              onChange={(e) => setKeputusanStop(e.target.value)}
              placeholder="Format/topik mana yang masuk Bottom 2 berturut-turut..."
              className="input-std"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-orange-700">
              3. Penyesuaian Jadwal & Monetisasi
            </label>
            <textarea
              rows={3}
              value={penyesuaianMonetisasi}
              onChange={(e) => setPenyesuaianMonetisasi(e.target.value)}
              placeholder="Re-packaging video lama, peluncuran template baru..."
              className="input-std"
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
        >
          <Plus className="h-4 w-4" />
          Simpan Ulasan Bulan {selectedMonth}
        </button>
      </form>
    </div>
  );
}

function SummaryBox({
  label,
  value,
  sub,
  highlight,
}: {
  label: string;
  value: string;
  sub: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 shadow-xs ${
        highlight ? 'border-orange-200 bg-orange-50/50' : 'border-slate-200 bg-white'
      }`}
    >
      <div className="text-xs font-semibold text-slate-500">{label}</div>
      <div className="mt-1 text-xl font-extrabold text-slate-900">{value}</div>
      <div className="mt-1 text-xs text-slate-600">{sub}</div>
    </div>
  );
}
