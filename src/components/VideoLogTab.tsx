import { useState } from 'react';
import {
  Plus,
  Download,
  Search,
  Pencil,
  Trash2,
  Stethoscope,
  X,
} from 'lucide-react';
import type { VideoEntry, Pilar, VideoFormat, TrafficSource, DecisionStatus } from '../types';
import {
  getDecisionStatus,
  getSubPer1kViews,
  getTotalRevenue,
  getEffectiveRpm,
  formatNumber,
  formatRupiah,
  exportVideosToCsv,
} from '../utils/analytics';
import { StatusBadge, PilarBadge } from './StatusBadge';

interface VideoLogTabProps {
  videos: VideoEntry[];
  onAddVideo: (video: VideoEntry) => void;
  onUpdateVideo: (video: VideoEntry) => void;
  onDeleteVideo: (id: string) => void;
  onDiagnoseVideo: (id: string) => void;
}

const EMPTY_FORM: Omit<VideoEntry, 'id'> = {
  kodeEp: 'EP11',
  tanggalTayang: new Date().toISOString().slice(0, 10),
  judul: '',
  pilar: 'AI',
  format: 'Tutorial',
  durasiMenit: 10,
  impressions7h: 5000,
  ctr7h: 5.0,
  views7h: 350,
  views28h: 1000,
  avdMenit: 4.5,
  apv: 45,
  retensi30d: 66,
  subBaru28h: 15,
  trafikUtama: 'Search',
  klikLeadMagnet: 40,
  pendapatanAdSense: 0,
  pendapatanProduk: 0,
  pendapatanAfiliasi: 0,
  pendapatanSponsor: 0,
  catatan: '',
};

export function VideoLogTab({
  videos,
  onAddVideo,
  onUpdateVideo,
  onDeleteVideo,
  onDiagnoseVideo,
}: VideoLogTabProps) {
  const [search, setSearch] = useState('');
  const [filterPilar, setFilterPilar] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<VideoEntry, 'id'>>(EMPTY_FORM);

  const filtered = videos.filter((v) => {
    const matchSearch =
      v.judul.toLowerCase().includes(search.toLowerCase()) ||
      v.kodeEp.toLowerCase().includes(search.toLowerCase());
    const matchPilar = filterPilar === 'ALL' || v.pilar === filterPilar;
    const matchStatus = filterStatus === 'ALL' || getDecisionStatus(v) === filterStatus;
    return matchSearch && matchPilar && matchStatus;
  });

  const openAdd = () => {
    const nextNum = String(videos.length + 1).padStart(2, '0');
    setEditingId(null);
    setForm({ ...EMPTY_FORM, kodeEp: `EP${nextNum}` });
    setModalOpen(true);
  };

  const openEdit = (v: VideoEntry) => {
    setEditingId(v.id);
    const { id: _id, ...rest } = v;
    setForm(rest);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.judul.trim()) return;
    if (editingId) {
      onUpdateVideo({ id: editingId, ...form });
    } else {
      onAddVideo({ id: `ep-${Date.now()}`, ...form });
    }
    setModalOpen(false);
  };

  const handleExportCsv = () => {
    const csv = exportVideosToCsv(videos);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Log_Video_PulangTepatWaktu_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const previewEntry: VideoEntry = { id: 'preview', ...form };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari judul atau kode EP..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-orange-500 focus:outline-none"
            />
          </div>
          <select
            value={filterPilar}
            onChange={(e) => setFilterPilar(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-orange-500 focus:outline-none"
          >
            <option value="ALL">Semua Pilar</option>
            {(['AI', 'Excel', 'Karier', 'Eksperimen', 'Tools'] as Pilar[]).map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-orange-500 focus:outline-none"
          >
            <option value="ALL">Semua Status</option>
            {(['DOUBLE DOWN', 'FIX PACKAGING', 'FIX HOOK', 'EVALUASI IDE'] as DecisionStatus[]).map(
              (s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              )
            )}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-orange-700"
          >
            <Plus className="h-4 w-4" />
            Tambah Video
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr className="border-b border-slate-200">
                <th className="px-4 py-3 font-semibold">EP / Video</th>
                <th className="px-3 py-3 font-semibold">Pilar</th>
                <th className="px-3 py-3 font-semibold text-right">Impr (7h)</th>
                <th className="px-3 py-3 font-semibold text-right">CTR</th>
                <th className="px-3 py-3 font-semibold text-right">Views (28h)</th>
                <th className="px-3 py-3 font-semibold text-right">AVD / APV</th>
                <th className="px-3 py-3 font-semibold text-right">Ret 0:30</th>
                <th className="px-3 py-3 font-semibold text-right">Sub / 1k</th>
                <th className="px-3 py-3 font-semibold text-right">Eff. RPM</th>
                <th className="px-3 py-3 font-semibold">Status Otomatis</th>
                <th className="px-3 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((v) => {
                const status = getDecisionStatus(v);
                return (
                  <tr key={v.id} className="hover:bg-slate-50/80">
                    <td className="max-w-xs px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {v.kodeEp}
                        </span>
                        <span className="text-[11px] text-slate-400">{v.tanggalTayang}</span>
                        <span className="text-[11px] text-slate-400">· {v.trafikUtama}</span>
                      </div>
                      <div className="mt-1 font-semibold text-slate-900 line-clamp-1" title={v.judul}>
                        {v.judul}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <PilarBadge pilar={v.pilar} />
                    </td>
                    <td className="px-3 py-3 text-right font-medium text-slate-700">
                      {formatNumber(v.impressions7h)}
                    </td>
                    <td
                      className={`px-3 py-3 text-right font-bold ${
                        v.ctr7h >= 5
                          ? 'text-emerald-700'
                          : v.ctr7h < 3.5
                          ? 'text-rose-600'
                          : 'text-amber-600'
                      }`}
                    >
                      {v.ctr7h}%
                    </td>
                    <td className="px-3 py-3 text-right font-semibold text-slate-900">
                      {formatNumber(v.views28h || v.views7h)}
                    </td>
                    <td className="px-3 py-3 text-right text-slate-700">
                      <div className="font-semibold">{v.avdMenit}m</div>
                      <div className={v.apv >= 40 ? 'text-emerald-600' : 'text-amber-600'}>
                        {v.apv}%
                      </div>
                    </td>
                    <td
                      className={`px-3 py-3 text-right font-semibold ${
                        v.retensi30d >= 65
                          ? 'text-emerald-700'
                          : v.retensi30d < 50
                          ? 'text-rose-600'
                          : 'text-amber-600'
                      }`}
                    >
                      {v.retensi30d}%
                    </td>
                    <td className="px-3 py-3 text-right font-semibold text-indigo-700">
                      {getSubPer1kViews(v)}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="font-semibold text-emerald-700">
                        {formatRupiah(getEffectiveRpm(v))}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Tot: {formatRupiah(getTotalRevenue(v))}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={status} />
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => onDiagnoseVideo(v.id)}
                          title="Diagnosa 4 Langkah"
                          className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50"
                        >
                          <Stethoscope className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openEdit(v)}
                          title="Edit Video"
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Hapus ${v.kodeEp}?`)) onDeleteVideo(v.id);
                          }}
                          title="Hapus"
                          className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={11} className="py-10 text-center text-sm text-slate-400">
                    Tidak ada video yang cocok dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {editingId ? `Edit Data ${form.kodeEp}` : 'Tambah Log Video Baru'}
                </h3>
                <p className="text-xs text-slate-500">
                  Status keputusan & Effective RPM dihitung otomatis secara real-time.
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {/* Live preview badge */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-600">Status Otomatis:</span>
                  <StatusBadge status={getDecisionStatus(previewEntry)} />
                </div>
                <div className="flex gap-4 text-slate-700">
                  <span>
                    Sub/1k: <strong>{getSubPer1kViews(previewEntry)}</strong>
                  </span>
                  <span>
                    Eff. RPM: <strong>{formatRupiah(getEffectiveRpm(previewEntry))}</strong>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <Field label="Kode EP">
                  <input
                    required
                    value={form.kodeEp}
                    onChange={(e) => setForm({ ...form, kodeEp: e.target.value })}
                    className="input-std"
                  />
                </Field>
                <Field label="Tanggal Tayang">
                  <input
                    type="date"
                    required
                    value={form.tanggalTayang}
                    onChange={(e) => setForm({ ...form, tanggalTayang: e.target.value })}
                    className="input-std"
                  />
                </Field>
                <Field label="Pilar">
                  <select
                    value={form.pilar}
                    onChange={(e) => setForm({ ...form, pilar: e.target.value as Pilar })}
                    className="input-std"
                  >
                    {(['AI', 'Excel', 'Karier', 'Eksperimen', 'Tools'] as Pilar[]).map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Format">
                  <select
                    value={form.format}
                    onChange={(e) => setForm({ ...form, format: e.target.value as VideoFormat })}
                    className="input-std"
                  >
                    {(
                      ['Tutorial', 'Eksperimen', 'Panduan Lengkap', 'Daftar', 'Penjelasan'] as VideoFormat[]
                    ).map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Judul Video">
                <input
                  required
                  placeholder="Contoh: Manual 2 Jam vs AI 10 Menit..."
                  value={form.judul}
                  onChange={(e) => setForm({ ...form, judul: e.target.value })}
                  className="input-std"
                />
              </Field>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Field label="Durasi (mnt)">
                  <input
                    type="number"
                    step="0.1"
                    value={form.durasiMenit}
                    onChange={(e) => setForm({ ...form, durasiMenit: Number(e.target.value) })}
                    className="input-std"
                  />
                </Field>
                <Field label="Impressions (7h)">
                  <input
                    type="number"
                    value={form.impressions7h}
                    onChange={(e) => setForm({ ...form, impressions7h: Number(e.target.value) })}
                    className="input-std"
                  />
                </Field>
                <Field label="CTR 7h (%)">
                  <input
                    type="number"
                    step="0.1"
                    value={form.ctr7h}
                    onChange={(e) => setForm({ ...form, ctr7h: Number(e.target.value) })}
                    className="input-std"
                  />
                </Field>
                <Field label="Trafik Utama">
                  <select
                    value={form.trafikUtama}
                    onChange={(e) =>
                      setForm({ ...form, trafikUtama: e.target.value as TrafficSource })
                    }
                    className="input-std"
                  >
                    {(['Search', 'Browse', 'Suggested', 'Shorts', 'External'] as TrafficSource[]).map(
                      (t) => (
                        <option key={t}>{t}</option>
                      )
                    )}
                  </select>
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <Field label="Views (7h)">
                  <input
                    type="number"
                    value={form.views7h}
                    onChange={(e) => setForm({ ...form, views7h: Number(e.target.value) })}
                    className="input-std"
                  />
                </Field>
                <Field label="Views (28h)">
                  <input
                    type="number"
                    value={form.views28h}
                    onChange={(e) => setForm({ ...form, views28h: Number(e.target.value) })}
                    className="input-std"
                  />
                </Field>
                <Field label="AVD (mnt)">
                  <input
                    type="number"
                    step="0.1"
                    value={form.avdMenit}
                    onChange={(e) => setForm({ ...form, avdMenit: Number(e.target.value) })}
                    className="input-std"
                  />
                </Field>
                <Field label="APV (%)">
                  <input
                    type="number"
                    step="0.1"
                    value={form.apv}
                    onChange={(e) => setForm({ ...form, apv: Number(e.target.value) })}
                    className="input-std"
                  />
                </Field>
                <Field label="Retensi 0:30 (%)">
                  <input
                    type="number"
                    step="1"
                    value={form.retensi30d}
                    onChange={(e) => setForm({ ...form, retensi30d: Number(e.target.value) })}
                    className="input-std"
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Field label="Sub Baru (28h)">
                  <input
                    type="number"
                    value={form.subBaru28h}
                    onChange={(e) => setForm({ ...form, subBaru28h: Number(e.target.value) })}
                    className="input-std"
                  />
                </Field>
                <Field label="Klik Lead Magnet">
                  <input
                    type="number"
                    value={form.klikLeadMagnet}
                    onChange={(e) => setForm({ ...form, klikLeadMagnet: Number(e.target.value) })}
                    className="input-std"
                  />
                </Field>
                <Field label="AdSense (Rp)">
                  <input
                    type="number"
                    value={form.pendapatanAdSense}
                    onChange={(e) => setForm({ ...form, pendapatanAdSense: Number(e.target.value) })}
                    className="input-std"
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Field label="Produk Digital (Rp)">
                  <input
                    type="number"
                    value={form.pendapatanProduk}
                    onChange={(e) => setForm({ ...form, pendapatanProduk: Number(e.target.value) })}
                    className="input-std"
                  />
                </Field>
                <Field label="Afiliasi (Rp)">
                  <input
                    type="number"
                    value={form.pendapatanAfiliasi}
                    onChange={(e) =>
                      setForm({ ...form, pendapatanAfiliasi: Number(e.target.value) })
                    }
                    className="input-std"
                  />
                </Field>
                <Field label="Sponsor (Rp)">
                  <input
                    type="number"
                    value={form.pendapatanSponsor}
                    onChange={(e) => setForm({ ...form, pendapatanSponsor: Number(e.target.value) })}
                    className="input-std"
                  />
                </Field>
              </div>

              <Field label="Catatan Evaluasi (Opsional)">
                <textarea
                  rows={2}
                  value={form.catatan || ''}
                  onChange={(e) => setForm({ ...form, catatan: e.target.value })}
                  className="input-std"
                  placeholder="Misal: Thumbnail varian B menang, banyak komentar tanya soal..."
                />
              </Field>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                >
                  {editingId ? 'Simpan Perubahan' : 'Tambahkan Video'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span>
      {children}
    </label>
  );
}
