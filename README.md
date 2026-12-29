# BIOPSIKOSPIRITUAL — Platform Skrining & Triase Kesehatan Jiwa Terpadu

**BIOPSIKOSPIRITUAL** adalah platform web alat bantu skrining dan triase kesehatan jiwa terpadu yang dibangun di atas fondasi arsitektur modern **Sembuhin** (React 19, TypeScript, Vite 7, TanStack Router, Tailwind CSS 4, Recharts, Supabase) dengan landasan klinis holistik berbasis dimensi **Biologis, Psikologis, dan Spiritual**.

## Landasan Klinis & Etika
- **Regulasi & Tujuan**: Sejalan dengan **UU No. 17 Tahun 2023 Pasal 74** tentang Kesehatan Jiwa dan mendukung **SDG 3** (Kehidupan Sehat dan Sejahtera).
- **Gerbang Keselamatan WHO mhGAP v2.0**: Pemeriksaan tanda bahaya akut (pikiran bunuh diri, halusinasi/psikosis, kejang, risiko membahayakan orang lain, mania akut, putus zat berat) + *safety override* otomatis pada **PHQ-9 Item #9**.
- **Instrumen Tervalidasi**: **PHQ-9** (Kroenke et al., 2001), **GAD-7** (Spitzer et al., 2006), **DASS-21** (skor resmi ×2; Rizqaarrafi et al., 2026), konteks durasi & fungsi **DSM-5**, serta **Dimensi Biologis & Spiritual/Pemaknaan Kultural** (Van Denend et al., 2022; Cooper & Wolfer, 2024).
- **Jalur Ahli Pertama Lintas-Profesi**:
  1. **Dokter / Psikiater (Sp.KJ)**
  2. **Psikolog Klinis / Konselor**
  3. **Pemuka Agama / Tokoh Adat + Kolaborasi Tenaga Kesehatan**
- **Tata Kelola Klinis**: Alat bantu keputusan (*decision support*), hasil tetap dinilai tenaga profesional di **Panel Profesional**, dan **rujukan hanya berjalan bila pengguna memberikan persetujuan eksplisit**.
- **Pendampingan Mandiri**: Protokol interaktif **SEFT** (*The Set-Up, The Tune-In, The Tapping* + skala SUDS sebelum/sesudah) dan **CBT** (Pernapasan 4-7-8, Grounding 5-4-3-2-1, Thought Record & Jurnal Syukur).

## Menjalankan Proyek

```bash
cd d:\medis1\BIOPSIKOSPIRITUAL
npm install
npm run dev
```

Aplikasi berjalan di `http://localhost:8081` dalam **Dual-Mode**:
- **Mode Demo Lokal (default tanpa `.env`)**: langsung dapat dijalankan & didemokan menggunakan penyimpanan lokal dengan data simulasi realistis.
- **Mode Supabase Live**: jalankan `supabase-biopsikospiritual-schema.sql` di Supabase SQL Editor, lalu isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` pada file `.env`.

## Verifikasi & Pengujian

```bash
npm run test       # Menjalankan unit test klinis (WHO mhGAP, PHQ-9 Item #9, GAD-7, DASS-21, routing)
npm run typecheck  # Pemeriksaan TypeScript strict
npm run build      # Build production Vite
```
