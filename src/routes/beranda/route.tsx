import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Activity,
  AlertOctagon,
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  ClipboardCheck,
  HeartHandshake,
  PhoneCall,
  Scale,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";

export const Route = createFileRoute("/beranda")({
  component: BerandaPage,
});

const GAP_STATS = [
  {
    value: "1,4%",
    label: "Prevalensi Depresi (>15 th)",
    detail: "SKI 2023 (~2,5–3 juta jiwa; tertinggi pada usia 15–24 tahun)",
    accent: "text-indigo-700 bg-indigo-50 border-indigo-100",
  },
  {
    value: "87,3%",
    label: "Belum Mendapat Pengobatan",
    detail: "Baru 12,7% yang tertangani; 9 dari 10 belum terjangkau layanan",
    accent: "text-rose-700 bg-rose-50 border-rose-100",
  },
  {
    value: "1 : 180rb",
    label: "Rasio Psikiater Nasional",
    detail: "1.495 psikiater per 1 September 2026 melayani seluruh Indonesia",
    accent: "text-teal-700 bg-teal-50 border-teal-100",
  },
  {
    value: "213 / 3.513",
    label: "Psikolog Klinis di Puskesmas",
    detail: "Keterbatasan nakes jiwa menuntut ketepatan triase langkah pertama",
    accent: "text-amber-700 bg-amber-50 border-amber-100",
  },
];

const THREE_DIMENSIONS = [
  {
    title: "Dimensi Biologis",
    subtitle: "Kondisi Tubuh, Tidur, Somatik & Kriteria DSM-5",
    icon: Activity,
    color: "teal",
    badge: "Bio-Medis",
    points: [
      "Evaluasi pola tidur, nafsu makan, energi fisik, dan gejala somatik berulang",
      "Identifikasi durasi gejala (≥ 2 minggu) serta dampak terhadap fungsi harian",
      "Deteksi tanda bahaya medis (kejang, putus zat, gangguan organik, mania akut)",
    ],
  },
  {
    title: "Dimensi Psikologis",
    subtitle: "Instrumen Tervalidasi PHQ-9, GAD-7 & DASS-21",
    icon: Brain,
    color: "indigo",
    badge: "Psikometrik",
    points: [
      "Skrining depresi (PHQ-9), kecemasan (GAD-7), dan DASS-21 (Depresi-Cemas-Stres)",
      "Deteksi otomatis red flag pikiran bunuh diri pada Item #9 PHQ-9 & mhGAP",
      "Rekomendasi psikoterapi terstruktur (CBT) dan konseling psikolog klinis",
    ],
  },
  {
    title: "Dimensi Spiritual & Kultural",
    subtitle: "Makna Hidup, Keyakinan & Terapi Psikospiritual SEFT",
    icon: Sparkles,
    color: "amber",
    badge: "Psikospiritual",
    points: [
      "Mengenali pemaknaan gejala (penyakit, tekanan hidup, ujian iman, atau gaib)",
      "Asesmen krisis makna, harapan, ketenangan ibadah, dan dukungan keluarga/komunitas",
      "Integrasi terapi SEFT & rujukan pemuka agama/tokoh adat bersama tenaga kesehatan",
    ],
  },
];

const SPECIALIST_PATHWAYS = [
  {
    title: "Dokter / Psikiater (Sp.KJ)",
    tag: "Jalur Medis & Krisis",
    desc: "Prioritas utama bila terdeteksi tanda bahaya WHO mhGAP (pikiran bunuh diri, halusinasi, kejang), gejala berat, atau beban biologis tinggi.",
    color: "border-teal-200 bg-teal-50/70 text-teal-900",
    pill: "bg-teal-600 text-white",
  },
  {
    title: "Psikolog Klinis / Konselor",
    tag: "Jalur Psikoterapi",
    desc: "Ahli pertama untuk gejala depresi, kecemasan, dan stres ringan hingga sedang tanpa tanda bahaya medis akut melalui asesmen dan CBT.",
    color: "border-indigo-200 bg-indigo-50/70 text-indigo-900",
    pill: "bg-indigo-600 text-white",
  },
  {
    title: "Pemuka Agama / Tokoh Adat + Tenaga Kesehatan",
    tag: "Jalur Kolaborasi Biopsikospiritual",
    desc: "Menjembatani pengguna yang memaknai keluhan secara spiritual/kultural melalui pendampingan rohani & SEFT dalam jejaring pengawasan nakes.",
    color: "border-amber-200 bg-amber-50/70 text-amber-900",
    pill: "bg-amber-600 text-white",
  },
];

function BerandaPage() {
  return (
    <div className="space-y-20 pb-10">
      {/* ── HERO SECTION ──────────────────────────────────────────────── */}
      <section className="relative pt-4 sm:pt-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="glass-strong rounded-[2rem] p-8 sm:p-12 lg:p-16 border border-teal-200/50 relative overflow-hidden"
        >
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-teal-200/30 blur-3xl pointer-events-none" />
          <div className="absolute -left-24 -bottom-24 h-80 w-80 rounded-full bg-indigo-200/25 blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-4xl">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-teal-200 bg-teal-50/90 px-4 py-1.5 text-xs font-bold text-teal-800 mb-6">
              <ShieldCheck className="h-4 w-4 text-teal-600" />
              <span>Berbasis UU No. 17/2023 Pasal 74 • WHO mhGAP • PHQ-9, GAD-7, DASS-21 • SDG 3</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold text-slate-900 leading-[1.08] tracking-tight">
              Skrining & Triase Kesehatan Jiwa yang{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-700 via-indigo-700 to-amber-600">
                Biopsikospiritual
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
              <strong>BIOPSIKOSPIRITUAL</strong> memandang manusia secara utuh dari dimensi{" "}
              <strong>biologis</strong>, <strong>psikologis</strong>, dan <strong>spiritual</strong>,
              lalu membantu mengarahkan Anda ke <strong>ahli pertama yang paling tepat</strong> —
              dokter/psikiater, psikolog/konselor, atau pemuka agama/tokoh adat yang berkolaborasi
              bersama tenaga kesehatan.
            </p>

            {/* Governance pills */}
            <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold text-slate-700">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/90 border border-slate-200 px-3.5 py-2">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Alat bantu keputusan, bukan diagnosis final
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/90 border border-slate-200 px-3.5 py-2">
                <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                Hasil tetap dinilai tenaga profesional
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/90 border border-slate-200 px-3.5 py-2">
                <CheckCircle2 className="h-4 w-4 text-amber-600" />
                Rujukan hanya berjalan atas persetujuan Anda
              </span>
            </div>

            {/* CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3.5">
              <Link
                to="/triase"
                className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-bps px-7 py-4 text-sm sm:text-base font-bold text-white shadow-lg shadow-teal-700/25 hover:opacity-95 transition-all"
              >
                <ClipboardCheck className="h-5 w-5" />
                Mulai Skrining & Triase Terpadu
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/terapi"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-4 text-sm sm:text-base font-bold text-slate-800 hover:bg-slate-50 transition-all"
              >
                <Sparkles className="h-5 w-5 text-amber-600" />
                Latihan SEFT & CBT
              </Link>
              <Link
                to="/edukasi"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white/70 px-6 py-4 text-sm font-semibold text-slate-700 hover:bg-white transition-all"
              >
                <BookOpen className="h-4 w-4 text-indigo-600" />
                Landasan Ilmiah
              </Link>
            </div>
          </div>

          {/* Emergency strip */}
          <div className="relative z-10 mt-10 rounded-2xl border border-red-200 bg-red-50/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertOctagon className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-red-900">
                <strong>Mengalami tanda bahaya sekarang?</strong> Seperti pikiran mengakhiri hidup,
                halusinasi, atau kejang — jangan menunggu hasil skrining mandiri.
              </div>
            </div>
            <a
              href="tel:119"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700 transition-colors"
            >
              <PhoneCall className="h-4 w-4" />
              Hubungi 119 / Sejiwa (ext 8)
            </a>
          </div>
        </motion.div>
      </section>

      {/* ── DATA KESENJANGAN KESEHATAN JIWA INDONESIA ─────────────────── */}
      <section className="space-y-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
            Mengapa BIOPSIKOSPIRITUAL Dibutuhkan
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Menjembatani Kesenjangan Penanganan Kesehatan Jiwa di Indonesia
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Keterbatasan tenaga profesional dan beragamnya pemaknaan gejala di masyarakat sering
            membuat langkah pertama mencari bantuan terlambat, termasuk pada kasus berisiko tinggi.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GAP_STATS.map((stat) => (
            <div
              key={stat.label}
              className="glass-strong rounded-2xl p-6 border border-slate-200/70 flex flex-col justify-between"
            >
              <span
                className={`inline-flex w-fit rounded-xl border px-3 py-1 font-display text-2xl font-bold ${stat.accent}`}
              >
                {stat.value}
              </span>
              <div className="mt-4">
                <h3 className="text-sm font-bold text-slate-900">{stat.label}</h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{stat.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── TIGA PILAR BIOPSIKOSPIRITUAL ──────────────────────────────── */}
      <section className="space-y-8">
        <div className="text-center max-w-3xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-700">
            Pendekatan Holistik Terintegrasi
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold text-slate-900">
            Tiga Dimensi Asesmen yang Saling Melengkapi
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            Rekomendasi penanganan tidak hanya didasarkan pada skor gejala semata, tetapi juga
            mempertimbangkan kondisi biologis, beban psikologis, serta konteks keyakinan dan makna
            hidup individu.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {THREE_DIMENSIONS.map((dim) => {
            const Icon = dim.icon;
            const theme =
              dim.color === "teal"
                ? {
                    ring: "border-teal-200/80",
                    iconBg: "bg-teal-100 text-teal-700",
                    badge: "bg-teal-50 text-teal-800 border-teal-200",
                    bullet: "text-teal-600",
                  }
                : dim.color === "indigo"
                  ? {
                      ring: "border-indigo-200/80",
                      iconBg: "bg-indigo-100 text-indigo-700",
                      badge: "bg-indigo-50 text-indigo-800 border-indigo-200",
                      bullet: "text-indigo-600",
                    }
                  : {
                      ring: "border-amber-200/80",
                      iconBg: "bg-amber-100 text-amber-700",
                      badge: "bg-amber-50 text-amber-800 border-amber-200",
                      bullet: "text-amber-600",
                    };

            return (
              <div
                key={dim.title}
                className={`glass-strong rounded-3xl p-7 border ${theme.ring} flex flex-col`}
              >
                <div className="flex items-center justify-between mb-5">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${theme.iconBg}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-[11px] font-bold ${theme.badge}`}>
                    {dim.badge}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900">{dim.title}</h3>
                <p className="mt-1 text-xs font-semibold text-slate-500">{dim.subtitle}</p>
                <ul className="mt-5 space-y-3 text-sm text-slate-600 flex-1">
                  {dim.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2 className={`h-4 w-4 shrink-0 mt-0.5 ${theme.bullet}`} />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── JALUR AHLI PERTAMA & ALUR KERJA ───────────────────────────── */}
      <section className="glass-strong rounded-[2rem] p-8 sm:p-12 border border-slate-200/70 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
              Ketepatan Langkah Pertama
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Tiga Jalur Rujukan Ahli Pertama Berbasis Persetujuan
            </h2>
          </div>
          <Link
            to="/ahli"
            className="inline-flex items-center gap-2 text-sm font-bold text-teal-700 hover:text-teal-800"
          >
            Lihat Direktori Ahli Lintas-Profesi
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {SPECIALIST_PATHWAYS.map((p) => (
            <div key={p.title} className={`rounded-2xl border p-6 ${p.color}`}>
              <span className={`inline-block rounded-lg px-2.5 py-1 text-[11px] font-bold ${p.pill}`}>
                {p.tag}
              </span>
              <h3 className="mt-4 font-display text-lg font-bold">{p.title}</h3>
              <p className="mt-2 text-sm opacity-90 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>

        {/* 4-step workflow */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-4 border-t border-slate-200/80">
          {[
            {
              step: "01",
              icon: AlertOctagon,
              title: "Gerbang Tanda Bahaya",
              desc: "Skrining cepat WHO mhGAP (bunuh diri, halusinasi, kejang, mania, zat).",
            },
            {
              step: "02",
              icon: ClipboardCheck,
              title: "Asesmen 3 Dimensi",
              desc: "Isi profil Biologis, Psikologis (PHQ-9/GAD-7/DASS-21), dan Spiritual.",
            },
            {
              step: "03",
              icon: Scale,
              title: "Persetujuan Rujukan",
              desc: "Tinjau hasil triase; rujukan hanya dikirim bila Anda memberi persetujuan.",
            },
            {
              step: "04",
              icon: Stethoscope,
              title: "Validasi Profesional",
              desc: "Dokter/psikolog memverifikasi hasil di Panel Profesional untuk tindak lanjut.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="rounded-2xl bg-white/80 border border-slate-200/70 p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg">
                    Langkah {item.step}
                  </span>
                  <Icon className="h-4 w-4 text-slate-400" />
                </div>
                <h4 className="font-bold text-sm text-slate-900">{item.title}</h4>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── CTA BOTTOM ────────────────────────────────────────────────── */}
      <section className="rounded-3xl bg-gradient-bps p-8 sm:p-12 text-white shadow-xl shadow-teal-900/15 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold mb-3">
            <Users className="h-3.5 w-3.5" />
            <span>Gratis, Rahasia, dan Berpusat pada Keselamatan Anda</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            Siap Mengetahui Langkah Pertama yang Paling Tepat?
          </h2>
          <p className="mt-2 text-sm text-white/85 leading-relaxed">
            Lakukan skrining biopsikospiritual dalam 3–5 menit, pahami profil kondisi Anda secara
            transparan, dan pilih sendiri apakah ingin meneruskan rujukan ke tenaga ahli.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            to="/triase"
            className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-bold text-teal-800 hover:bg-slate-50 transition-colors shadow-md"
          >
            Mulai Triase Sekarang
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/panel-profesional"
            className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
          >
            <HeartHandshake className="h-4 w-4" />
            Demo Panel Profesional
          </Link>
        </div>
      </section>
    </div>
  );
}
