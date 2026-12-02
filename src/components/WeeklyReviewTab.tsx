import { useState } from 'react';
import { Copy, Check, Plus, Trash2, CalendarClock } from 'lucide-react';
import type { VideoEntry, WeeklyReview } from '../types';
import {
  formatNumber,
  getDecisionStatus,
  getSubPer1kViews,
  generateWeeklyMarkdown,
} from '../utils/analytics';
import { StatusBadge } from './StatusBadge';

interface WeeklyReviewTabProps {
  videos: VideoEntry[];
  reviews: WeeklyReview[];
  onSaveReview: (review: WeeklyReview) => void;
  onDeleteReview: (id: string) => void;
}

export function WeeklyReviewTab({
  videos,
  reviews,
  onSaveReview,
  onDeleteReview,
}: WeeklyReviewTabProps) {
  const defaultVideoId = videos[videos.length - 1]?.id || '';
  const [mingguKe, setMingguKe] = useState(reviews.length + 1);
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [videoId, setVideoId] = useState(defaultVideoId);
  const [usiaCek, setUsiaCek] = useState<'72 jam' | '7 hari'>('7 hari');
  const [titikPenurunan, setTitikPenurunan] = useState('');
  const [titikLonjakan, setTitikLonjakan] = useState('');
  const [pemenangThumbnail, setPemenangThumbnail] = useState('');
  const [q1, setQ1] = useState('');
  const [q2, setQ2] = useState('');
  const [q3, setQ3] = useState('');
  const [tindakanSegera, setTindakanSegera] = useState('');
  const [perbaikanMingguDepan, setPerbaikanMingguDepan] = useState('');
  const [ideShortsBaru, setIdeShortsBaru] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedVideo = videos.find((v) => v.id === videoId);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const newReview: WeeklyReview = {
      id: `wr-${Date.now()}`,
      mingguKe,
      tanggal,
      videoId,
      usiaCek,
      titikPenurunan,
      titikLonjakan,
      pemenangThumbnail,
      pertanyaanKomentar: [q1, q2, q3],
      tindakanSegera,
      perbaikanMingguDepan,
      ideShortsBaru,
    };
    onSaveReview(newReview);
    setMingguKe(mingguKe + 1);
    setTitikPenurunan('');
    setTitikLonjakan('');
    setPemenangThumbnail('');
    setQ1('');
    setQ2('');
    setQ3('');
    setTindakanSegera('');
    setPerbaikanMingguDepan('');
    setIdeShortsBaru('');
  };

  const handleCopy = (rev: WeeklyReview) => {
    const vid = videos.find((v) => v.id === rev.videoId);
    const md = generateWeeklyMarkdown(rev, vid);
    navigator.clipboard.writeText(md);
    setCopiedId(rev.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
      {/* Form */}
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-3"
      >
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <CalendarClock className="h-5 w-5 text-orange-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Form Ulasan Mingguan (Ritual 30 Menit — Hari Minggu)
            </h3>
            <p className="text-xs text-slate-500">
              Pilih video terbaru; angka rapor terisi otomatis dari Log Video.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Minggu ke-</label>
            <input
              type="number"
              value={mingguKe}
              onChange={(e) => setMingguKe(Number(e.target.value))}
              className="input-std"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Tanggal Evaluasi</label>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="input-std"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Usia Video Saat Dicek</label>
            <select
              value={usiaCek}
              onChange={(e) => setUsiaCek(e.target.value as '72 jam' | '7 hari')}
              className="input-std"
            >
              <option value="72 jam">72 jam</option>
              <option value="7 hari">7 hari</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Video Panjang yang Dievaluasi
          </label>
          <select
            value={videoId}
            onChange={(e) => setVideoId(e.target.value)}
            className="input-std font-medium"
          >
            {videos.map((v) => (
              <option key={v.id} value={v.id}>
                {v.kodeEp} — {v.judul}
              </option>
            ))}
          </select>
        </div>

        {/* Auto-filled report card */}
        {selectedVideo && (
          <div className="rounded-xl bg-slate-50 p-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-slate-800">Rapor Otomatis {selectedVideo.kodeEp}</span>
              <StatusBadge status={getDecisionStatus(selectedVideo)} />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4 text-slate-600">
              <span>Views 7h: <strong>{formatNumber(selectedVideo.views7h)}</strong></span>
              <span>CTR: <strong>{selectedVideo.ctr7h}%</strong></span>
              <span>AVD/APV: <strong>{selectedVideo.avdMenit}m ({selectedVideo.apv}%)</strong></span>
              <span>Ret 0:30: <strong>{selectedVideo.retensi30d}%</strong></span>
              <span>Sub/1k: <strong>{getSubPer1kViews(selectedVideo)}</strong></span>
              <span>Trafik: <strong>{selectedVideo.trafikUtama}</strong></span>
              <span>Lead Klik: <strong>{selectedVideo.klikLeadMagnet}</strong></span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Titik Penurunan Terbesar (Grafik Retensi)
            </label>
            <input
              placeholder="Mis: 0:18 karena intro kepanjangan"
              value={titikPenurunan}
              onChange={(e) => setTitikPenurunan(e.target.value)}
              className="input-std"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Titik Lonjakan / Diputar Ulang (Spike)
            </label>
            <input
              placeholder="Mis: 2:10 saat rumus SUBSTITUTE muncul"
              value={titikLonjakan}
              onChange={(e) => setTitikLonjakan(e.target.value)}
              className="input-std"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Pemenang Test & Compare Thumbnail
          </label>
          <input
            placeholder="Mis: Varian B (kontras angka 2 JAM vs 10 MENIT) menang 56%"
            value={pemenangThumbnail}
            onChange={(e) => setPemenangThumbnail(e.target.value)}
            className="input-std"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-600">
            3 Pertanyaan Teratas dari Komentar Penonton
          </label>
          <input
            placeholder="Pertanyaan komentar #1"
            value={q1}
            onChange={(e) => setQ1(e.target.value)}
            className="input-std"
          />
          <input
            placeholder="Pertanyaan komentar #2"
            value={q2}
            onChange={(e) => setQ2(e.target.value)}
            className="input-std"
          />
          <input
            placeholder="Pertanyaan komentar #3"
            value={q3}
            onChange={(e) => setQ3(e.target.value)}
            className="input-std"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Tindakan Segera (Hari Ini)
            </label>
            <textarea
              rows={2}
              placeholder="Mis: Ganti thumbnail / trim intro 15 detik"
              value={tindakanSegera}
              onChange={(e) => setTindakanSegera(e.target.value)}
              className="input-std"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              1 Perbaikan Wajib Video Berikutnya
            </label>
            <textarea
              rows={2}
              placeholder="Mis: Tampilkan hasil akhir di detik 0:03"
              value={perbaikanMingguDepan}
              onChange={(e) => setPerbaikanMingguDepan(e.target.value)}
              className="input-std"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Ide Shorts Baru dari Titik Lonjakan / Komentar
          </label>
          <input
            placeholder="Mis: Potong menit 6:05–6:45 untuk Shorts 40 detik"
            value={ideShortsBaru}
            onChange={(e) => setIdeShortsBaru(e.target.value)}
            className="input-std"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
        >
          <Plus className="h-4 w-4" />
          Simpan Ulasan Mingguan
        </button>
      </form>

      {/* Saved History */}
      <div className="space-y-4 xl:col-span-2">
        <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
          Riwayat Ulasan Mingguan ({reviews.length})
        </h3>
        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-400">
            Belum ada ulasan mingguan tersimpan.
          </div>
        ) : (
          reviews.map((rev) => {
            const vid = videos.find((v) => v.id === rev.videoId);
            return (
              <div
                key={rev.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-orange-600">
                      Minggu ke-{rev.mingguKe} · {rev.tanggal} ({rev.usiaCek})
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-slate-900">
                      {vid ? `${vid.kodeEp} — ${vid.judul}` : 'Video dihapus'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleCopy(rev)}
                      title="Copy sebagai Markdown"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {copiedId === rev.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" /> Disalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy MD
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => onDeleteReview(rev.id)}
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                  {rev.titikPenurunan && (
                    <p>
                      <strong>📉 Turun:</strong> {rev.titikPenurunan}
                    </p>
                  )}
                  {rev.titikLonjakan && (
                    <p>
                      <strong>📈 Lonjakan:</strong> {rev.titikLonjakan}
                    </p>
                  )}
                  {rev.pemenangThumbnail && (
                    <p>
                      <strong>🖼️ Thumbnail:</strong> {rev.pemenangThumbnail}
                    </p>
                  )}
                  {rev.perbaikanMingguDepan && (
                    <p>
                      <strong>🎯 Fokus Minggu Depan:</strong> {rev.perbaikanMingguDepan}
                    </p>
                  )}
                  {rev.ideShortsBaru && (
                    <p>
                      <strong>⚡ Ide Shorts:</strong> {rev.ideShortsBaru}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
