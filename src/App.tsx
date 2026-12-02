import { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  Table2,
  Stethoscope,
  CalendarClock,
  CalendarRange,
  BookOpen,
  Settings,
  Download,
  Upload,
  RotateCcw,
  Menu,
  X,
  Clock4,
} from 'lucide-react';
import type { VideoEntry, WeeklyReview, MonthlyReview, ChannelSettings } from './types';
import {
  DEFAULT_SETTINGS,
  SAMPLE_VIDEOS,
  SAMPLE_WEEKLY_REVIEWS,
  SAMPLE_MONTHLY_REVIEWS,
} from './data/sampleData';
import { OverviewTab } from './components/OverviewTab';
import { VideoLogTab } from './components/VideoLogTab';
import { DiagnosticTab } from './components/DiagnosticTab';
import { WeeklyReviewTab } from './components/WeeklyReviewTab';
import { MonthlyReviewTab } from './components/MonthlyReviewTab';
import { GuideTab } from './components/GuideTab';

type TabKey = 'overview' | 'log' | 'diagnostic' | 'weekly' | 'monthly' | 'guide';

const STORAGE_KEY = 'ptw_yt_analytics_v1';

interface PersistedState {
  videos: VideoEntry[];
  weeklyReviews: WeeklyReview[];
  monthlyReviews: MonthlyReview[];
  settings: ChannelSettings;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.videos)) {
        return {
          videos: parsed.videos,
          weeklyReviews: parsed.weeklyReviews || [],
          monthlyReviews: parsed.monthlyReviews || [],
          settings: parsed.settings || DEFAULT_SETTINGS,
        };
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    videos: SAMPLE_VIDEOS,
    weeklyReviews: SAMPLE_WEEKLY_REVIEWS,
    monthlyReviews: SAMPLE_MONTHLY_REVIEWS,
    settings: DEFAULT_SETTINGS,
  };
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [selectedVideoId, setSelectedVideoId] = useState<string>(
    () => state.videos[0]?.id || ''
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsForm, setSettingsForm] = useState<ChannelSettings>(state.settings);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
  }, [state]);

  const handleSelectForDiagnosis = (videoId: string) => {
    setSelectedVideoId(videoId);
    setActiveTab('diagnostic');
  };

  const handleAddVideo = (video: VideoEntry) => {
    setState((prev) => ({ ...prev, videos: [...prev.videos, video] }));
  };

  const handleUpdateVideo = (video: VideoEntry) => {
    setState((prev) => ({
      ...prev,
      videos: prev.videos.map((v) => (v.id === video.id ? video : v)),
    }));
  };

  const handleDeleteVideo = (id: string) => {
    setState((prev) => ({
      ...prev,
      videos: prev.videos.filter((v) => v.id !== id),
    }));
  };

  const handleSaveWeekly = (review: WeeklyReview) => {
    setState((prev) => ({
      ...prev,
      weeklyReviews: [review, ...prev.weeklyReviews],
    }));
  };

  const handleDeleteWeekly = (id: string) => {
    setState((prev) => ({
      ...prev,
      weeklyReviews: prev.weeklyReviews.filter((r) => r.id !== id),
    }));
  };

  const handleSaveMonthly = (review: MonthlyReview) => {
    setState((prev) => {
      const exists = prev.monthlyReviews.some((r) => r.bulan === review.bulan);
      return {
        ...prev,
        monthlyReviews: exists
          ? prev.monthlyReviews.map((r) => (r.bulan === review.bulan ? review : r))
          : [review, ...prev.monthlyReviews],
      };
    });
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_yt_analytics_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed.videos)) {
          setState({
            videos: parsed.videos,
            weeklyReviews: parsed.weeklyReviews || [],
            monthlyReviews: parsed.monthlyReviews || [],
            settings: parsed.settings || DEFAULT_SETTINGS,
          });
          alert('Backup berhasil dimuat!');
        } else {
          alert('Format file JSON tidak valid.');
        }
      } catch {
        alert('Gagal membaca file JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetDemo = () => {
    if (confirm('Muat ulang data contoh (demo)? Perubahan yang belum di-backup akan terganti.')) {
      setState({
        videos: SAMPLE_VIDEOS,
        weeklyReviews: SAMPLE_WEEKLY_REVIEWS,
        monthlyReviews: SAMPLE_MONTHLY_REVIEWS,
        settings: DEFAULT_SETTINGS,
      });
      setSelectedVideoId(SAMPLE_VIDEOS[0].id);
    }
  };

  const navItems: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'overview', label: 'Dashboard Ringkasan', icon: <LayoutDashboard className="h-4 w-4" /> },
    { key: 'log', label: 'Log Video & Matriks', icon: <Table2 className="h-4 w-4" /> },
    { key: 'diagnostic', label: 'Pohon Diagnosa', icon: <Stethoscope className="h-4 w-4" /> },
    { key: 'weekly', label: 'Ulasan Mingguan', icon: <CalendarClock className="h-4 w-4" /> },
    { key: 'monthly', label: 'Ulasan Bulanan', icon: <CalendarRange className="h-4 w-4" /> },
    { key: 'guide', label: 'Kamus Metrik & Aturan', icon: <BookOpen className="h-4 w-4" /> },
  ];

  const currentNav = navItems.find((n) => n.key === activeTab);

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-slate-950 text-slate-200 lg:flex">
        <div className="flex items-center gap-2.5 border-b border-slate-800 px-5 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-white shadow-sm">
            <Clock4 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-tight text-white">
              {state.settings.namaKanal}
            </div>
            <div className="text-[11px] text-slate-400">YouTube Analytics OS</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="space-y-1.5 border-t border-slate-800 p-3 text-xs">
          <button
            onClick={() => {
              setSettingsForm(state.settings);
              setSettingsOpen(true);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <Settings className="h-4 w-4" />
            Pengaturan Kanal
          </button>
          <button
            onClick={handleExportBackup}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <Download className="h-4 w-4" />
            Backup Data (JSON)
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <Upload className="h-4 w-4" />
            Import Backup
          </button>
          <button
            onClick={handleResetDemo}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-slate-400 hover:bg-slate-800 hover:text-amber-300"
          >
            <RotateCcw className="h-4 w-4" />
            Muat Data Demo
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImportBackup}
            className="hidden"
          />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 bg-slate-950 p-4 text-slate-200 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-white">
                  <Clock4 className="h-4 w-4" />
                </div>
                <span className="text-sm font-bold text-white">{state.settings.namaKanal}</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() => {
                    setActiveTab(item.key);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium ${
                    activeTab === item.key
                      ? 'bg-orange-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </nav>
            <div className="mt-6 space-y-1 border-t border-slate-800 pt-3 text-xs">
              <button
                onClick={() => {
                  setSettingsForm(state.settings);
                  setSettingsOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800"
              >
                <Settings className="h-4 w-4" /> Pengaturan Kanal
              </button>
              <button
                onClick={handleExportBackup}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800"
              >
                <Download className="h-4 w-4" /> Backup JSON
              </button>
            </div>
          </div>
          <div
            className="flex-1 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3.5 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                {currentNav?.label}
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Data tersimpan otomatis di browser (localStorage) · Referensi sistem_analitik_dan_evaluasi_youtube.md
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setSettingsForm(state.settings);
              setSettingsOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Settings className="h-3.5 w-3.5" />
            Fase: {state.settings.faseKanal}
          </button>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <div className="mx-auto max-w-7xl">
            {activeTab === 'overview' && (
              <OverviewTab
                videos={state.videos}
                settings={state.settings}
                onSelectVideoForDiagnosis={handleSelectForDiagnosis}
              />
            )}
            {activeTab === 'log' && (
              <VideoLogTab
                videos={state.videos}
                onAddVideo={handleAddVideo}
                onUpdateVideo={handleUpdateVideo}
                onDeleteVideo={handleDeleteVideo}
                onDiagnoseVideo={handleSelectForDiagnosis}
              />
            )}
            {activeTab === 'diagnostic' && (
              <DiagnosticTab
                videos={state.videos}
                settings={state.settings}
                selectedVideoId={selectedVideoId}
                onSelectVideo={setSelectedVideoId}
              />
            )}
            {activeTab === 'weekly' && (
              <WeeklyReviewTab
                videos={state.videos}
                reviews={state.weeklyReviews}
                onSaveReview={handleSaveWeekly}
                onDeleteReview={handleDeleteWeekly}
              />
            )}
            {activeTab === 'monthly' && (
              <MonthlyReviewTab
                videos={state.videos}
                reviews={state.monthlyReviews}
                onSaveReview={handleSaveMonthly}
              />
            )}
            {activeTab === 'guide' && <GuideTab />}
          </div>
        </main>
      </div>

      {/* Settings Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Pengaturan Kanal</h3>
              <button
                onClick={() => setSettingsOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setState((prev) => ({ ...prev, settings: settingsForm }));
                setSettingsOpen(false);
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Nama Kanal</label>
                <input
                  value={settingsForm.namaKanal}
                  onChange={(e) => setSettingsForm({ ...settingsForm, namaKanal: e.target.value })}
                  className="input-std"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Fase Kanal (Menentukan Benchmark CTR)
                </label>
                <select
                  value={settingsForm.faseKanal}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      faseKanal: e.target.value as ChannelSettings['faseKanal'],
                    })
                  }
                  className="input-std"
                >
                  <option value="Bulan 1-3">Bulan 1-3 (Target CTR ≥3,5%)</option>
                  <option value="Bulan 4-6">Bulan 4-6 (Target CTR ≥5,0%)</option>
                  <option value="Bulan 7+">Bulan 7+ (Target CTR ≥6,0%)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Total Subscriber Saat Ini
                  </label>
                  <input
                    type="number"
                    value={settingsForm.totalSubscriberSaatIni}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        totalSubscriberSaatIni: Number(e.target.value),
                      })
                    }
                    className="input-std"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Total Jam Tayang (12 bln)
                  </label>
                  <input
                    type="number"
                    value={settingsForm.totalJamTayangSaatIni}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        totalJamTayangSaatIni: Number(e.target.value),
                      })
                    }
                    className="input-std"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
