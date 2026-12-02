import type {
  VideoEntry,
  DecisionStatus,
  DiagnosticResult,
  Pilar,
  ChannelSettings,
  WeeklyReview,
  MonthlyReview,
} from '../types';

export function getTotalRevenue(v: VideoEntry): number {
  return (
    (v.pendapatanAdSense || 0) +
    (v.pendapatanProduk || 0) +
    (v.pendapatanAfiliasi || 0) +
    (v.pendapatanSponsor || 0)
  );
}

export function getSubPer1kViews(v: VideoEntry): number {
  const views = v.views28h > 0 ? v.views28h : v.views7h;
  if (!views) return 0;
  return Number(((v.subBaru28h / views) * 1000).toFixed(1));
}

export function getEffectiveRpm(v: VideoEntry): number {
  const views = v.views28h > 0 ? v.views28h : v.views7h;
  if (!views) return 0;
  return Math.round((getTotalRevenue(v) / views) * 1000);
}

export function getWatchHours(v: VideoEntry): number {
  const views = v.views28h > 0 ? v.views28h : v.views7h;
  return Number(((views * v.avdMenit) / 60).toFixed(1));
}

/**
 * Matches the formula in sistem_analitik_dan_evaluasi_youtube.md:
 * =IF(AND(CTR>=5%, APV>=40%), "DOUBLE DOWN",
 *   IF(AND(CTR<4%, APV>=40%), "FIX PACKAGING",
 *     IF(AND(CTR>=5%, APV<35%), "FIX HOOK", "EVALUASI IDE")))
 */
export function getDecisionStatus(v: VideoEntry): DecisionStatus {
  if (v.ctr7h >= 5 && v.apv >= 40) return 'DOUBLE DOWN';
  if (v.ctr7h < 4 && v.apv >= 40) return 'FIX PACKAGING';
  if (v.ctr7h >= 5 && v.apv < 35) return 'FIX HOOK';
  if (v.ctr7h >= 4 && v.apv >= 40) return 'DOUBLE DOWN';
  if (v.ctr7h < 4 && v.apv >= 35) return 'FIX PACKAGING';
  return 'EVALUASI IDE';
}

export function getCtrBenchmark(fase: ChannelSettings['faseKanal']): number {
  if (fase === 'Bulan 1-3') return 3.5;
  if (fase === 'Bulan 4-6') return 5.0;
  return 6.0;
}

export function diagnoseVideo(v: VideoEntry, settings: ChannelSettings): DiagnosticResult {
  const status = getDecisionStatus(v);
  const ctrTarget = getCtrBenchmark(settings.faseKanal);
  const subPer1k = getSubPer1kViews(v);
  const layakRepackaging = v.apv >= 40 && v.ctr7h < 3.5;

  const langkahDiagnosa: DiagnosticResult['langkahDiagnosa'] = [];
  const rekomendasiAksi: string[] = [];

  // Langkah 1: Cek Impressions
  if (v.impressions7h < 300) {
    langkahDiagnosa.push({
      langkah: 1,
      judul: 'Cek Impressions (Tayangan)',
      status: 'danger',
      detail: `Impressions 7 hari masih sangat kecil (${formatNumber(v.impressions7h)}). Indikasi permintaan topik rendah, kata kunci belum tepat, atau topik terlalu jauh dari video sebelumnya.`,
    });
    rekomendasiAksi.push(
      'Evaluasi kata kunci di judul menggunakan YouTube Autocomplete dan pastikan relevan dengan topik inti kanal.'
    );
  } else if (v.impressions7h < settings.totalSubscriberSaatIni * 3 && settings.totalSubscriberSaatIni > 100) {
    langkahDiagnosa.push({
      langkah: 1,
      judul: 'Cek Impressions (Tayangan)',
      status: 'warning',
      detail: `Impressions (${formatNumber(v.impressions7h)}) masih di bawah 3× jumlah subscriber. Algoritma belum memperluas distribusi ke gelombang berikutnya.`,
    });
  } else {
    langkahDiagnosa.push({
      langkah: 1,
      judul: 'Cek Impressions (Tayangan)',
      status: 'ok',
      detail: `Distribusi tayangan sehat (${formatNumber(v.impressions7h)} tayangan dalam 7 hari). Algoritma aktif menguji video ini.`,
    });
  }

  // Langkah 2: Cek CTR
  if (v.ctr7h < 3.5) {
    langkahDiagnosa.push({
      langkah: 2,
      judul: 'Cek CTR (Rasio Klik-Tayang)',
      status: 'danger',
      detail: `CTR ${v.ctr7h}% berada di bawah batas aman 3,5% (target fase ${settings.faseKanal}: ≥${ctrTarget}%). Kemasan judul/thumbnail kurang memicu rasa penasaran atau terlalu ramai di layar HP.`,
    });
    rekomendasiAksi.push(
      'Segera lakukan Re-Packaging: buat 2 varian thumbnail baru (maks. 3 elemen visual, teks ≤4 kata) lalu aktifkan Test & Compare.'
    );
  } else if (v.ctr7h < ctrTarget) {
    langkahDiagnosa.push({
      langkah: 2,
      judul: 'Cek CTR (Rasio Klik-Tayang)',
      status: 'warning',
      detail: `CTR ${v.ctr7h}% cukup baik namun belum menyentuh target fase ${settings.faseKanal} (≥${ctrTarget}%).`,
    });
    rekomendasiAksi.push(
      'Pertajam judul dengan kontras waktu/hasil konkret dan pastikan teks thumbnail tidak mengulang judul.'
    );
  } else {
    langkahDiagnosa.push({
      langkah: 2,
      judul: 'Cek CTR (Rasio Klik-Tayang)',
      status: 'ok',
      detail: `CTR ${v.ctr7h}% melampaui target (≥${ctrTarget}%). Daya tarik ide, judul, dan thumbnail sudah kuat.`,
    });
  }

  // Langkah 3: Cek Retensi 30 Detik Pertama
  if (v.retensi30d < 50) {
    langkahDiagnosa.push({
      langkah: 3,
      judul: 'Cek Retensi 30 Detik Pertama',
      status: 'danger',
      detail: `Retensi 0:30 hanya ${v.retensi30d}% (<50%). Penonton cepat kabur karena pembukaan lambat, tidak langsung memenuhi janji thumbnail, atau audio kurang jernih.`,
    });
    rekomendasiAksi.push(
      'Gunakan YouTube Studio Editor (Trim) jika ada intro bertele-tele, dan di video berikutnya wajib tampilkan hasil akhir dalam 5 detik pertama.'
    );
  } else if (v.retensi30d < 65) {
    langkahDiagnosa.push({
      langkah: 3,
      judul: 'Cek Retensi 30 Detik Pertama',
      status: 'warning',
      detail: `Retensi 0:30 sebesar ${v.retensi30d}% (target sehat ≥65%). Masih ada celah untuk mempercepat validasi klik dan memasang open loop.`,
    });
    rekomendasiAksi.push(
      'Perkuat kalimat open loop di detik 0:15–0:25 agar penonton punya alasan kuat menunggu hingga pertengahan video.'
    );
  } else {
    langkahDiagnosa.push({
      langkah: 3,
      judul: 'Cek Retensi 30 Detik Pertama',
      status: 'ok',
      detail: `Retensi 0:30 sangat baik (${v.retensi30d}%). Hook berhasil mengonfirmasi klik tanpa terasa clickbait.`,
    });
  }

  // Langkah 4: Cek AVD/APV & Konversi
  if (v.apv < 30 || v.avdMenit < 2.5) {
    langkahDiagnosa.push({
      langkah: 4,
      judul: 'Cek Retensi Menit 1 s/d Akhir & Konversi',
      status: 'danger',
      detail: `APV ${v.apv}% (AVD ${v.avdMenit} mnt) masih rendah. Kemungkinan layar statis terlalu lama, penjelasan berputar-putar, atau tempo editing kurang lincah.`,
    });
    rekomendasiAksi.push(
      'Tambahkan zoom-in 150–200% setiap 5–10 detik, percepat proses mengetik/loading 3×–6×, dan hapus jeda diam >1 detik.'
    );
  } else if (v.apv < 40) {
    langkahDiagnosa.push({
      langkah: 4,
      judul: 'Cek Retensi Menit 1 s/d Akhir & Konversi',
      status: 'warning',
      detail: `APV ${v.apv}% (AVD ${v.avdMenit} mnt) mendekati target sehat (≥40%). Konversi subscriber: ${subPer1k} sub/1k views.`,
    });
    rekomendasiAksi.push(
      'Hapus kalimat perpisahan ("sekian dulu") di akhir dan ganti dengan End-Screen Bridge menuju video pasangan di playlist yang sama.'
    );
  } else {
    langkahDiagnosa.push({
      langkah: 4,
      judul: 'Cek Retensi Menit 1 s/d Akhir & Konversi',
      status: 'ok',
      detail: `Isi video kuat! APV ${v.apv}% (AVD ${v.avdMenit} mnt) dan konversi subscriber ${subPer1k} sub per 1.000 views.`,
    });
  }

  if (subPer1k < 5) {
    rekomendasiAksi.push(
      `Konversi subscriber rendah (${subPer1k}/1k views). Sisipkan Value-First CTA di menit ke-3–5 tepat setelah trik utama berhasil.`
    );
  }

  if (status === 'DOUBLE DOWN') {
    rekomendasiAksi.unshift(
      'Video pemenang! Jangan ubah judul/thumbnail. Segera jadwalkan Part 2 / topik serumpun dan arahkan End Screen video ini ke sana.'
    );
  }

  let akarMasalah = 'Performa seimbang dan sangat baik — layak dijadikan pola utama (Double Down).';
  if (status === 'FIX PACKAGING') {
    akarMasalah = 'Isi video disukai penonton (retensi bagus), namun kemasan judul & thumbnail belum cukup menarik klik.';
  } else if (status === 'FIX HOOK') {
    akarMasalah = 'Judul & thumbnail menarik klik, tetapi 30 detik pertama atau tempo isi video gagal menahan penonton.';
  } else if (status === 'EVALUASI IDE') {
    akarMasalah = 'Permintaan topik/sudut pandang kurang kuat dan eksekusi belum optimal. Gunakan aturan 3 data sebelum mengubah pilar.';
  }

  return {
    status,
    akarMasalah,
    langkahDiagnosa,
    rekomendasiAksi,
    layakRepackaging,
  };
}

export interface PillarSummary {
  pilar: Pilar;
  jumlahVideo: number;
  totalViews: number;
  avgCtr: number;
  avgApv: number;
  avgSubPer1k: number;
  totalPendapatan: number;
  effectiveRpm: number;
}

export function getPillarSummaries(videos: VideoEntry[]): PillarSummary[] {
  const pilars: Pilar[] = ['AI', 'Excel', 'Karier', 'Eksperimen', 'Tools'];
  return pilars.map((pilar) => {
    const list = videos.filter((v) => v.pilar === pilar);
    if (list.length === 0) {
      return {
        pilar,
        jumlahVideo: 0,
        totalViews: 0,
        avgCtr: 0,
        avgApv: 0,
        avgSubPer1k: 0,
        totalPendapatan: 0,
        effectiveRpm: 0,
      };
    }
    const totalViews = list.reduce((s, v) => s + (v.views28h || v.views7h), 0);
    const totalPendapatan = list.reduce((s, v) => s + getTotalRevenue(v), 0);
    const avgCtr = Number((list.reduce((s, v) => s + v.ctr7h, 0) / list.length).toFixed(2));
    const avgApv = Number((list.reduce((s, v) => s + v.apv, 0) / list.length).toFixed(1));
    const avgSubPer1k = Number((list.reduce((s, v) => s + getSubPer1kViews(v), 0) / list.length).toFixed(1));
    const effectiveRpm = totalViews > 0 ? Math.round((totalPendapatan / totalViews) * 1000) : 0;

    return {
      pilar,
      jumlahVideo: list.length,
      totalViews,
      avgCtr,
      avgApv,
      avgSubPer1k,
      totalPendapatan,
      effectiveRpm,
    };
  });
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('id-ID').format(Math.round(n));
}

export function formatRupiah(n: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}

export function exportVideosToCsv(videos: VideoEntry[]): string {
  const headers = [
    'Kode EP',
    'Tanggal Tayang',
    'Judul',
    'Pilar',
    'Format',
    'Durasi (mnt)',
    'Impressions (7h)',
    'CTR 7h (%)',
    'Views (7h)',
    'Views (28h)',
    'AVD (mnt)',
    'APV (%)',
    'Retensi 0:30 (%)',
    'Sub Baru (28h)',
    'Sub/1k Views',
    'Trafik Utama',
    'Klik Lead Magnet',
    'AdSense (Rp)',
    'Produk Digital (Rp)',
    'Afiliasi (Rp)',
    'Sponsor (Rp)',
    'Pendapatan Total (Rp)',
    'Effective RPM (Rp)',
    'Status Otomatis',
  ];

  const rows = videos.map((v) => [
    v.kodeEp,
    v.tanggalTayang,
    `"${v.judul.replace(/"/g, '""')}"`,
    v.pilar,
    v.format,
    v.durasiMenit,
    v.impressions7h,
    v.ctr7h,
    v.views7h,
    v.views28h,
    v.avdMenit,
    v.apv,
    v.retensi30d,
    v.subBaru28h,
    getSubPer1kViews(v),
    v.trafikUtama,
    v.klikLeadMagnet,
    v.pendapatanAdSense,
    v.pendapatanProduk,
    v.pendapatanAfiliasi,
    v.pendapatanSponsor,
    getTotalRevenue(v),
    getEffectiveRpm(v),
    getDecisionStatus(v),
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function generateWeeklyMarkdown(review: WeeklyReview, video?: VideoEntry): string {
  const status = video ? getDecisionStatus(video) : '-';
  return `# Ulasan Mingguan Kanal — Minggu ke-${review.mingguKe} (${review.tanggal})

## 1. Rapor Video Panjang Terbaru
- **Judul:** ${video ? `${video.kodeEp} — ${video.judul}` : '-'}
- **Pilar & Format:** ${video ? `${video.pilar} — ${video.format}` : '-'}
- **Usia Video Saat Dicek:** ${review.usiaCek}
- **Views:** ${video ? formatNumber(video.views7h) : '-'} | **Impressions:** ${video ? formatNumber(video.impressions7h) : '-'} | **CTR:** ${video ? `${video.ctr7h}%` : '-'}
- **AVD:** ${video ? `${video.avdMenit} mnt` : '-'} | **APV:** ${video ? `${video.apv}%` : '-'} | **Retensi 0:30:** ${video ? `${video.retensi30d}%` : '-'}
- **Sub Baru:** ${video ? video.subBaru28h : '-'} (**Konversi:** ${video ? `${getSubPer1kViews(video)} sub / 1.000 views` : '-'})
- **Sumber Trafik Dominan:** ${video ? video.trafikUtama : '-'}
- **Klik Link File Latihan / Produk:** ${video ? video.klikLeadMagnet : '-'}

## 2. Bedah Grafik Retensi & Komentar
- **Titik Penurunan Terbesar:** ${review.titikPenurunan || '-'}
- **Titik Lonjakan / Diputar Ulang:** ${review.titikLonjakan || '-'}
- **Pemenang Test & Compare Thumbnail:** ${review.pemenangThumbnail || '-'}
- **3 Pertanyaan Teratas dari Komentar:**
  1. ${review.pertanyaanKomentar[0] || '-'}
  2. ${review.pertanyaanKomentar[1] || '-'}
  3. ${review.pertanyaanKomentar[2] || '-'}

## 3. Diagnosa & 1 Keputusan Aksi Minggu Depan
- **Status Video:** ${status}
- **Tindakan Segera (hari ini):** ${review.tindakanSegera || '-'}
- **1 Perbaikan Wajib di Video Berikutnya:** ${review.perbaikanMingguDepan || '-'}
- **Ide Shorts Baru dari Titik Lonjakan / Komentar:** ${review.ideShortsBaru || '-'}
`;
}

export function generateMonthlyMarkdown(
  review: MonthlyReview,
  monthVideos: VideoEntry[],
  repackagingCandidates: VideoEntry[]
): string {
  const totalViews = monthVideos.reduce((s, v) => s + (v.views28h || v.views7h), 0);
  const totalWatchHours = monthVideos.reduce((s, v) => s + getWatchHours(v), 0);
  const totalSubs = monthVideos.reduce((s, v) => s + v.subBaru28h, 0);
  const totalRev = monthVideos.reduce((s, v) => s + getTotalRevenue(v), 0);
  const avgCtr = monthVideos.length
    ? (monthVideos.reduce((s, v) => s + v.ctr7h, 0) / monthVideos.length).toFixed(2)
    : '0';
  const avgApv = monthVideos.length
    ? (monthVideos.reduce((s, v) => s + v.apv, 0) / monthVideos.length).toFixed(1)
    : '0';
  const effRpm = totalViews > 0 ? Math.round((totalRev / totalViews) * 1000) : 0;

  const sortedByScore = [...monthVideos].sort(
    (a, b) => getWatchHours(b) + b.subBaru28h * 5 - (getWatchHours(a) + a.subBaru28h * 5)
  );
  const top2 = sortedByScore.slice(0, 2);
  const bottom2 = sortedByScore.slice(-2).reverse();

  return `# Ulasan Bulanan Kanal — ${review.bulan}

## 1. Ringkasan Eksekutif
- **Total Video Dirilis:** ${monthVideos.length}
- **Total Views:** ${formatNumber(totalViews)}
- **Estimasi Jam Tayang:** ${totalWatchHours.toFixed(1)} jam
- **Subscriber Baru:** ${formatNumber(totalSubs)}
- **Returning Viewers:** ${formatNumber(review.returningViewers)}
- **Rata-rata CTR:** ${avgCtr}% | **Rata-rata APV:** ${avgApv}%
- **Kontak Baru Email / WA:** ${formatNumber(review.kontakBaruEmailWA)}
- **Total Pendapatan:** ${formatRupiah(totalRev)}
- **Effective RPM:** ${formatRupiah(effRpm)}

## 2. Top 2 Video Terbaik vs Bottom 2 Video Terlemah
**Top 2:**
${top2.map((v, i) => `${i + 1}. ${v.kodeEp} — ${v.judul} (CTR ${v.ctr7h}%, APV ${v.apv}%, ${v.subBaru28h} sub)`).join('\n') || '-'}

**Bottom 2:**
${bottom2.map((v, i) => `${i + 1}. ${v.kodeEp} — ${v.judul} (CTR ${v.ctr7h}%, APV ${v.apv}%, ${v.subBaru28h} sub)`).join('\n') || '-'}

## 3. Kandidat Re-Packaging (APV ≥40%, CTR <3,5%)
${repackagingCandidates.map((v, i) => `${i + 1}. ${v.kodeEp} — ${v.judul} (CTR ${v.ctr7h}%, APV ${v.apv}%)`).join('\n') || '- Tidak ada kandidat bulan ini'}

## 4. Keputusan Strategis Bulan Depan
1. **Lipat Gandakan (Double Down):** ${review.keputusanDoubleDown || '-'}
2. **Hentikan / Kurangi:** ${review.keputusanStop || '-'}
3. **Penyesuaian Jadwal / Monetisasi:** ${review.penyesuaianMonetisasi || '-'}
`;
}
