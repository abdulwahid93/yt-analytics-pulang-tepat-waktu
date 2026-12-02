import { CheckCircle2, AlertTriangle, XCircle, RefreshCw, Sparkles, ArrowRight } from 'lucide-react';
import type { VideoEntry, ChannelSettings } from '../types';
import {
  diagnoseVideo,
  formatNumber,
  formatRupiah,
  getEffectiveRpm,
  getSubPer1kViews,
} from '../utils/analytics';
import { StatusBadge, PilarBadge } from './StatusBadge';

interface DiagnosticTabProps {
  videos: VideoEntry[];
  settings: ChannelSettings;
  selectedVideoId: string;
  onSelectVideo: (id: string) => void;
}

export function DiagnosticTab({
  videos,
  settings,
  selectedVideoId,
  onSelectVideo,
}: DiagnosticTabProps) {
  const selected = videos.find((v) => v.id === selectedVideoId) || videos[0];
  const repackagingCandidates = videos.filter((v) => v.apv >= 40 && v.ctr7h < 3.5);

  if (!selected) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Tambahkan minimal 1 video di tab Log Video untuk menjalankan Pohon Diagnosa.
      </div>
    );
  }

  const diag = diagnoseVideo(selected, settings);

  return (
    <div className="space-y-6">
      {/* Selector & Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Pohon Diagnosa 4 Langkah (Akar Masalah Video)
            </h3>
            <p className="text-xs text-slate-500">
              Pilih video untuk mendiagnosa Impressions → CTR → Retensi 0:30 → Retensi Tengah/Akhir secara otomatis.
            </p>
          </div>
          <select
            value={selected.id}
            onChange={(e) => onSelectVideo(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-orange-500 focus:outline-none md:w-96"
          >
            {videos.map((v) => (
              <option key={v.id} value={v.id}>
                {v.kodeEp} — {v.judul}
              </option>
            ))}
          </select>
        </div>

        {/* Selected Video Quick Metrics */}
        <div className="mt-5 rounded-xl bg-slate-900 p-4 text-white">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-orange-500 px-2 py-0.5 text-xs font-bold">
                  {selected.kodeEp}
                </span>
                <PilarBadge pilar={selected.pilar} />
                <span className="text-xs text-slate-300">Trafik: {selected.trafikUtama}</span>
              </div>
              <h4 className="mt-1.5 text-base font-bold">{selected.judul}</h4>
            </div>
            <StatusBadge status={diag.status} />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-700/80 pt-3 text-xs sm:grid-cols-6">
            <div>
              <div className="text-slate-400">Impressions (7h)</div>
              <div className="mt-0.5 text-sm font-bold">{formatNumber(selected.impressions7h)}</div>
            </div>
            <div>
              <div className="text-slate-400">CTR (7h)</div>
              <div className="mt-0.5 text-sm font-bold">{selected.ctr7h}%</div>
            </div>
            <div>
              <div className="text-slate-400">Retensi 0:30</div>
              <div className="mt-0.5 text-sm font-bold">{selected.retensi30d}%</div>
            </div>
            <div>
              <div className="text-slate-400">AVD / APV</div>
              <div className="mt-0.5 text-sm font-bold">
                {selected.avdMenit}m ({selected.apv}%)
              </div>
            </div>
            <div>
              <div className="text-slate-400">Sub / 1k Views</div>
              <div className="mt-0.5 text-sm font-bold">{getSubPer1kViews(selected)}</div>
            </div>
            <div>
              <div className="text-slate-400">Effective RPM</div>
              <div className="mt-0.5 text-sm font-bold text-emerald-400">
                {formatRupiah(getEffectiveRpm(selected))}
              </div>
            </div>
          </div>
        </div>

        {/* Diagnosis Verdict */}
        <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50/70 p-4">
          <div className="text-xs font-bold uppercase tracking-wide text-orange-700">
            Kesimpulan Diagnosa
          </div>
          <p className="mt-1 text-sm font-medium text-slate-900">{diag.akarMasalah}</p>
        </div>

        {/* 4 Steps Grid */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {diag.langkahDiagnosa.map((step) => (
            <div
              key={step.langkah}
              className={`rounded-xl border p-4 ${
                step.status === 'ok'
                  ? 'border-emerald-200 bg-emerald-50/40'
                  : step.status === 'warning'
                  ? 'border-amber-200 bg-amber-50/50'
                  : 'border-rose-200 bg-rose-50/50'
              }`}
            >
              <div className="flex items-center gap-2">
                {step.status === 'ok' && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                {step.status === 'warning' && <AlertTriangle className="h-5 w-5 text-amber-600" />}
                {step.status === 'danger' && <XCircle className="h-5 w-5 text-rose-600" />}
                <span className="text-sm font-bold text-slate-900">
                  Langkah {step.langkah}: {step.judul}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">{step.detail}</p>
            </div>
          ))}
        </div>

        {/* Specific Action Recommendations */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Sparkles className="h-4 w-4 text-orange-500" />
            Rekomendasi Peningkatan Spesifik
          </div>
          <ul className="mt-3 space-y-2">
            {diag.rekomendasiAksi.map((aksi, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-500" />
                <span>{aksi}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Catalog Compounding: Re-Packaging Candidates */}
      <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <RefreshCw className="h-5 w-5 text-amber-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Kandidat Re-Packaging Otomatis (Catalog Compounding)
            </h3>
            <p className="text-xs text-slate-500">
              Video lama dengan retensi tinggi (APV ≥40%) tapi CTR rendah (&lt;3,5%). Ganti thumbnail & judul tanpa perlu rekam ulang!
            </p>
          </div>
        </div>

        {repackagingCandidates.length === 0 ? (
          <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
            🎉 Keren! Saat ini tidak ada video ber-retensi tinggi yang tertahan oleh CTR rendah.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {repackagingCandidates.map((v) => (
              <div
                key={v.id}
                className="flex flex-col justify-between rounded-xl border border-amber-200 bg-amber-50/40 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white">
                      {v.kodeEp}
                    </span>
                    <span className="text-xs font-semibold text-amber-800">
                      CTR {v.ctr7h}% · APV {v.apv}%
                    </span>
                  </div>
                  <div className="mt-2 text-sm font-bold text-slate-900">{v.judul}</div>
                  {v.catatan && <p className="mt-1 text-xs text-slate-600">{v.catatan}</p>}
                </div>
                <button
                  onClick={() => onSelectVideo(v.id)}
                  className="mt-3 self-start rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                >
                  Bedah di Pohon Diagnosa →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
