import {
  Eye,
  MousePointerClick,
  Clock,
  Activity,
  UserPlus,
  Compass,
  Wallet,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import type { VideoEntry, ChannelSettings, DecisionStatus } from '../types';
import {
  getTotalRevenue,
  getDecisionStatus,
  getPillarSummaries,
  getCtrBenchmark,
  formatNumber,
  formatRupiah,
} from '../utils/analytics';
import { StatusBadge } from './StatusBadge';

interface OverviewTabProps {
  videos: VideoEntry[];
  settings: ChannelSettings;
  onSelectVideoForDiagnosis: (videoId: string) => void;
}

const STATUS_COLORS: Record<DecisionStatus, string> = {
  'DOUBLE DOWN': '#10b981',
  'FIX PACKAGING': '#f59e0b',
  'FIX HOOK': '#f97316',
  'EVALUASI IDE': '#f43f5e',
};

const TRAFFIC_COLORS: Record<string, string> = {
  Search: '#0ea5e9',
  Browse: '#f97316',
  Suggested: '#8b5cf6',
  Shorts: '#10b981',
  External: '#64748b',
};

export function OverviewTab({
  videos,
  settings,
  onSelectVideoForDiagnosis,
}: OverviewTabProps) {
  const totalImpressions = videos.reduce((s, v) => s + v.impressions7h, 0);
  const totalViews = videos.reduce((s, v) => s + (v.views28h || v.views7h), 0);
  const avgCtr = videos.length
    ? Number((videos.reduce((s, v) => s + v.ctr7h, 0) / videos.length).toFixed(2))
    : 0;
  const avgAvd = videos.length
    ? Number((videos.reduce((s, v) => s + v.avdMenit, 0) / videos.length).toFixed(1))
    : 0;
  const avgApv = videos.length
    ? Number((videos.reduce((s, v) => s + v.apv, 0) / videos.length).toFixed(1))
    : 0;
  const avgRet30 = videos.length
    ? Number((videos.reduce((s, v) => s + v.retensi30d, 0) / videos.length).toFixed(1))
    : 0;
  const totalSubBaru = videos.reduce((s, v) => s + v.subBaru28h, 0);
  const subPer1k = totalViews > 0 ? Number(((totalSubBaru / totalViews) * 1000).toFixed(1)) : 0;
  const totalRevenue = videos.reduce((s, v) => s + getTotalRevenue(v), 0);
  const effectiveRpm = totalViews > 0 ? Math.round((totalRevenue / totalViews) * 1000) : 0;

  const ctrTarget = getCtrBenchmark(settings.faseKanal);
  const pillarSummaries = getPillarSummaries(videos).filter((p) => p.jumlahVideo > 0);

  // Traffic distribution
  const trafficMap: Record<string, number> = {};
  videos.forEach((v) => {
    trafficMap[v.trafikUtama] = (trafficMap[v.trafikUtama] || 0) + (v.views28h || v.views7h);
  });
  const trafficData = Object.entries(trafficMap).map(([name, value]) => ({
    name,
    value,
    pct: totalViews > 0 ? Math.round((value / totalViews) * 100) : 0,
  }));

  // Scatter data for CTR x Retensi Matrix
  const scatterData = videos.map((v) => ({
    id: v.id,
    kodeEp: v.kodeEp,
    judul: v.judul,
    ctr: v.ctr7h,
    apv: v.apv,
    views: v.views28h || v.views7h,
    status: getDecisionStatus(v),
  }));

  // YPP Progress
  const yppSubPct = Math.min(100, Math.round((settings.totalSubscriberSaatIni / 1000) * 100));
  const yppHoursPct = Math.min(100, Math.round((settings.totalJamTayangSaatIni / 4000) * 100));

  const repackagingCount = videos.filter((v) => v.apv >= 40 && v.ctr7h < 3.5).length;

  return (
    <div className="space-y-6">
      {/* YPP Progress Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-5 text-white shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-400">
              <Sparkles className="h-4 w-4" />
              Progres Program Partner YouTube (YPP Penuh) · Fase {settings.faseKanal}
            </div>
            <h2 className="mt-1 text-lg font-bold">
              {settings.namaKanal} — {videos.length} Video Terpantau
            </h2>
            {repackagingCount > 0 && (
              <p className="mt-1 text-xs text-amber-300">
                💡 Ditemukan <strong>{repackagingCount} video</strong> layak <em>Re-Packaging</em> (Retensi ≥40% tapi CTR &lt;3,5%). Cek tab Diagnosa!
              </p>
            )}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:w-[460px]">
            <div className="rounded-xl bg-white/10 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Subscriber (Target 1.000)</span>
                <span className="font-bold text-orange-300">
                  {formatNumber(settings.totalSubscriberSaatIni)} ({yppSubPct}%)
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-700">
                <div
                  className="h-full rounded-full bg-orange-500 transition-all"
                  style={{ width: `${yppSubPct}%` }}
                />
              </div>
            </div>
            <div className="rounded-xl bg-white/10 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Jam Tayang (Target 4.000)</span>
                <span className="font-bold text-emerald-300">
                  {formatNumber(settings.totalJamTayangSaatIni)} ({yppHoursPct}%)
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-700">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all"
                  style={{ width: `${yppHoursPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 7 Core Metrics KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="1. Impressions (7h Total)"
          value={formatNumber(totalImpressions)}
          subtitle={`Total Views: ${formatNumber(totalViews)}`}
          icon={<Eye className="h-5 w-5 text-sky-600" />}
          healthy={totalImpressions >= 3000}
          benchmark="Target: ≥3–5× subscriber / video"
        />
        <KpiCard
          title="2. Rata-rata CTR (7h)"
          value={`${avgCtr}%`}
          subtitle={`Target fase ${settings.faseKanal}: ≥${ctrTarget}%`}
          icon={<MousePointerClick className="h-5 w-5 text-orange-600" />}
          healthy={avgCtr >= ctrTarget}
          benchmark={avgCtr >= ctrTarget ? 'Di atas benchmark sehat' : 'Perlu perbaikan packaging'}
        />
        <KpiCard
          title="3. Rata-rata AVD & APV"
          value={`${avgAvd} mnt`}
          subtitle={`APV: ${avgApv}%`}
          icon={<Clock className="h-5 w-5 text-indigo-600" />}
          healthy={avgApv >= 40 && avgAvd >= 4}
          benchmark="Sehat: AVD ≥4 mnt & APV ≥40%"
        />
        <KpiCard
          title="4. Retensi 30 Detik"
          value={`${avgRet30}%`}
          subtitle="Penonton bertahan di 0:30"
          icon={<Activity className="h-5 w-5 text-emerald-600" />}
          healthy={avgRet30 >= 65}
          benchmark="Sehat: ≥65% (Red flag <50%)"
        />
        <KpiCard
          title="5. Konversi Subscriber"
          value={`${subPer1k} / 1k`}
          subtitle={`Total +${formatNumber(totalSubBaru)} subscriber`}
          icon={<UserPlus className="h-5 w-5 text-violet-600" />}
          healthy={subPer1k >= 10}
          benchmark="Sehat: ≥10–20 sub per 1.000 views"
        />
        <KpiCard
          title="6. Trafik Organik Utama"
          value={
            trafficData.length > 0
              ? `${[...trafficData].sort((a, b) => b.value - a.value)[0].name} (${
                  [...trafficData].sort((a, b) => b.value - a.value)[0].pct
                }%)`
              : '-'
          }
          subtitle="Search + Browse + Suggested"
          icon={<Compass className="h-5 w-5 text-cyan-600" />}
          healthy={true}
          benchmark="Seimbangkan Search & Browse"
        />
        <KpiCard
          title="7. Effective RPM (All-In)"
          value={formatRupiah(effectiveRpm)}
          subtitle={`Total: ${formatRupiah(totalRevenue)}`}
          icon={<Wallet className="h-5 w-5 text-emerald-600" />}
          healthy={effectiveRpm >= 40000}
          benchmark="Target bisnis: ≥Rp40.000 / 1k views"
          highlight
        />
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Distribusi Status Video
            </span>
            <TrendingUp className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            {(['DOUBLE DOWN', 'FIX PACKAGING', 'FIX HOOK', 'EVALUASI IDE'] as DecisionStatus[]).map(
              (st) => {
                const cnt = videos.filter((v) => getDecisionStatus(v) === st).length;
                return (
                  <div
                    key={st}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5"
                  >
                    <span className="truncate font-medium text-slate-600">{st.split(' ')[0]}</span>
                    <span className="font-bold text-slate-900">{cnt}</span>
                  </div>
                );
              }
            )}
          </div>
        </div>
      </div>

      {/* Charts Row 1: Scatter Matrix + Traffic Pie */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Scatter Matrix CTR vs APV */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Matriks Keputusan: CTR × Retensi (APV)
              </h3>
              <p className="text-xs text-slate-500">
                Klik titik video mana saja untuk membuka Pohon Diagnosa 4 Langkah. Garis putus: CTR 5% & APV 40%.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] font-medium">
              <span className="flex items-center gap-1 text-emerald-700">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Double Down
              </span>
              <span className="flex items-center gap-1 text-amber-700">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Fix Packaging
              </span>
              <span className="flex items-center gap-1 text-orange-700">
                <span className="h-2.5 w-2.5 rounded-full bg-orange-500" /> Fix Hook
              </span>
              <span className="flex items-center gap-1 text-rose-700">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Evaluasi Ide
              </span>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 20, bottom: 15, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  type="number"
                  dataKey="ctr"
                  name="CTR"
                  unit="%"
                  domain={[0, 'dataMax + 1.5']}
                  tick={{ fontSize: 12 }}
                  label={{ value: 'CTR (%)', position: 'insideBottom', offset: -8, fontSize: 12 }}
                />
                <YAxis
                  type="number"
                  dataKey="apv"
                  name="APV"
                  unit="%"
                  domain={[20, 65]}
                  tick={{ fontSize: 12 }}
                  label={{ value: 'Retensi APV (%)', angle: -90, position: 'insideLeft', fontSize: 12 }}
                />
                <ZAxis type="number" dataKey="views" range={[90, 380]} name="Views" />
                <ReferenceLine x={5} stroke="#94a3b8" strokeDasharray="4 4" />
                <ReferenceLine y={40} stroke="#94a3b8" strokeDasharray="4 4" />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="max-w-xs rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-lg">
                        <div className="font-bold text-slate-900">
                          {d.kodeEp}: {d.judul}
                        </div>
                        <div className="mt-1.5 flex items-center gap-3 text-slate-600">
                          <span>CTR: <strong>{d.ctr}%</strong></span>
                          <span>APV: <strong>{d.apv}%</strong></span>
                          <span>Views: <strong>{formatNumber(d.views)}</strong></span>
                        </div>
                        <div className="mt-2">
                          <StatusBadge status={d.status} />
                        </div>
                      </div>
                    );
                  }}
                />
                <Scatter
                  data={scatterData}
                  onClick={(point) => {
                    const payload = point?.payload as { id?: string } | undefined;
                    if (payload?.id) onSelectVideoForDiagnosis(payload.id);
                  }}
                  className="cursor-pointer"
                >
                  {scatterData.map((entry) => (
                    <Cell key={entry.id} fill={STATUS_COLORS[entry.status]} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Traffic Sources */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-base font-bold text-slate-900">Distribusi Sumber Trafik</h3>
          <p className="text-xs text-slate-500">Proporsi views berdasarkan sumber utama</p>
          <div className="mt-2 h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={trafficData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={3}
                >
                  {trafficData.map((entry) => (
                    <Cell key={entry.name} fill={TRAFFIC_COLORS[entry.name] || '#94a3b8'} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatNumber(Number(val))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-2">
            {trafficData
              .sort((a, b) => b.value - a.value)
              .map((t) => (
                <div key={t.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: TRAFFIC_COLORS[t.name] || '#94a3b8' }}
                    />
                    <span className="font-medium text-slate-700">{t.name}</span>
                  </div>
                  <span className="font-semibold text-slate-900">
                    {formatNumber(t.value)} ({t.pct}%)
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Pillar Performance Comparison */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Ringkasan Performa per Pilar Konten (Penarik Trafik vs Penghasil Uang)
            </h3>
            <p className="text-xs text-slate-500">
              Bandingkan Effective RPM dan Konversi Subscriber tiap pilar agar strategi konten tetap seimbang.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pillarSummaries} margin={{ top: 5, right: 15, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="pilar" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}rb`} />
                <Tooltip formatter={(val) => formatRupiah(Number(val))} />
                <Bar dataKey="effectiveRpm" name="Effective RPM" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 font-semibold">Pilar</th>
                  <th className="py-2 font-semibold text-right">Video</th>
                  <th className="py-2 font-semibold text-right">Avg CTR</th>
                  <th className="py-2 font-semibold text-right">Avg APV</th>
                  <th className="py-2 font-semibold text-right">Sub/1k</th>
                  <th className="py-2 font-semibold text-right">Pendapatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pillarSummaries.map((p) => (
                  <tr key={p.pilar} className="hover:bg-slate-50">
                    <td className="py-2.5 font-semibold text-slate-900">{p.pilar}</td>
                    <td className="py-2.5 text-right text-slate-600">{p.jumlahVideo}</td>
                    <td className="py-2.5 text-right font-medium text-slate-800">{p.avgCtr}%</td>
                    <td className="py-2.5 text-right font-medium text-slate-800">{p.avgApv}%</td>
                    <td className="py-2.5 text-right font-medium text-indigo-700">{p.avgSubPer1k}</td>
                    <td className="py-2.5 text-right font-semibold text-emerald-700">
                      {formatRupiah(p.totalPendapatan)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  title,
  value,
  subtitle,
  icon,
  healthy,
  benchmark,
  highlight,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  healthy: boolean;
  benchmark: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 shadow-xs transition ${
        highlight
          ? 'border-orange-200 bg-gradient-to-br from-orange-50/70 to-white'
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex items-start justify-between">
        <span className="text-xs font-semibold text-slate-500">{title}</span>
        <div className="rounded-lg bg-slate-100 p-1.5">{icon}</div>
      </div>
      <div className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">{value}</div>
      <div className="mt-0.5 text-xs font-medium text-slate-600">{subtitle}</div>
      <div className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-2 text-[11px]">
        {healthy ? (
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
        ) : (
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
        )}
        <span className={healthy ? 'text-emerald-700' : 'text-amber-700'}>{benchmark}</span>
      </div>
    </div>
  );
}
