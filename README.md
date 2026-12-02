# Pulang Tepat Waktu — Sistem Analitik & Evaluasi YouTube

Aplikasi web analitik & evaluasi performa kanal YouTube berbasis referensi `sistem_analitik_dan_evaluasi_youtube.md`.

## Fitur Utama
- **Dashboard Ringkasan (7 Metrik Inti):** Impressions, CTR, AVD/APV, Retensi 30 Detik, Konversi Subscriber per 1.000 views, Distribusi Sumber Trafik, serta Effective RPM (AdSense + Produk Digital + Afiliasi + Sponsor).
- **Matriks Keputusan Interaktif (CTR × APV):** Memetakan setiap video ke kuadran `DOUBLE DOWN`, `FIX PACKAGING`, `FIX HOOK`, atau `EVALUASI IDE`.
- **Log Video & Export CSV:** Tambah/edit/hapus video dengan kalkulasi otomatis + ekspor ke CSV (Excel/Google Sheets).
- **Pohon Diagnosa 4 Langkah & Catalog Compounding:** Diagnosa otomatis akar masalah video dan deteksi video lama yang layak *Re-Packaging*.
- **Ulasan Mingguan & Bulanan:** Form terstruktur dengan fitur **Copy Markdown** siap tempel.
- **Penyimpanan Lokal + Backup JSON:** Data tersimpan otomatis di `localStorage` browser tanpa perlu backend/server berbayar.

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```
