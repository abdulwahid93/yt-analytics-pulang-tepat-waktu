export type Pilar = 'AI' | 'Excel' | 'Karier' | 'Eksperimen' | 'Tools';

export type VideoFormat = 'Tutorial' | 'Eksperimen' | 'Panduan Lengkap' | 'Daftar' | 'Penjelasan';

export type TrafficSource = 'Search' | 'Browse' | 'Suggested' | 'Shorts' | 'External';

export type DecisionStatus = 'DOUBLE DOWN' | 'FIX PACKAGING' | 'FIX HOOK' | 'EVALUASI IDE';

export interface VideoEntry {
  id: string;
  kodeEp: string;
  tanggalTayang: string; // YYYY-MM-DD
  judul: string;
  pilar: Pilar;
  format: VideoFormat;
  durasiMenit: number;
  impressions7h: number;
  ctr7h: number; // percent e.g. 5.8
  views7h: number;
  views28h: number;
  avdMenit: number;
  apv: number; // percent e.g. 44.5
  retensi30d: number; // percent e.g. 68
  subBaru28h: number;
  trafikUtama: TrafficSource;
  klikLeadMagnet: number;
  pendapatanAdSense: number; // Rp
  pendapatanProduk: number; // Rp
  pendapatanAfiliasi: number; // Rp
  pendapatanSponsor: number; // Rp
  catatan?: string;
}

export interface WeeklyReview {
  id: string;
  mingguKe: number;
  tanggal: string;
  videoId: string;
  usiaCek: '72 jam' | '7 hari';
  titikPenurunan: string;
  titikLonjakan: string;
  pemenangThumbnail: string;
  pertanyaanKomentar: [string, string, string];
  tindakanSegera: string;
  perbaikanMingguDepan: string;
  ideShortsBaru: string;
}

export interface MonthlyReview {
  id: string;
  bulan: string; // YYYY-MM
  returningViewers: number;
  kontakBaruEmailWA: number;
  keputusanDoubleDown: string;
  keputusanStop: string;
  penyesuaianMonetisasi: string;
}

export interface ChannelSettings {
  namaKanal: string;
  totalSubscriberSaatIni: number;
  totalJamTayangSaatIni: number;
  faseKanal: 'Bulan 1-3' | 'Bulan 4-6' | 'Bulan 7+';
}

export interface DiagnosticResult {
  status: DecisionStatus;
  akarMasalah: string;
  langkahDiagnosa: {
    langkah: number;
    judul: string;
    status: 'ok' | 'warning' | 'danger';
    detail: string;
  }[];
  rekomendasiAksi: string[];
  layakRepackaging: boolean;
}
