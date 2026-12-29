import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Brain,
  ClipboardCheck,
  HeartHandshake,
  LogIn,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";

export const Route = createFileRoute("/beranda")({
  component: BerandaPage,
});

function BerandaPage() {
  return (
    <div className="space-y-14 pb-10 max-w-5xl mx-auto">
      {/* ── HERO RINGKAS & FOKUS ─────────────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="glass-strong rounded-[2rem] p-8 sm:p-12 lg:p-14 border border-teal-200/60 text-center space-y-6"
      >
        <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-4 py-1.5 text-xs font-bold text-teal-800">
          <ShieldCheck className="h-4 w-4 text-teal-600" />
          <span>Skrining & Triase Kesehatan Jiwa Terpadu</span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-bold text-slate-900 leading-tight max-w-3xl mx-auto">
          Temukan Bantuan Kesehatan Jiwa yang{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-700 via-indigo-700 to-amber-600">
            Paling Tepat untuk Anda
          </span>
        </h1>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
          Jawab satu kuesioner singkat dari sisi <strong>biologis</strong>,{" "}
          <strong>psikologis</strong>, dan <strong>spiritual</strong>. Kami bantu arahkan apakah
          Anda cukup didampingi <strong>Psikolog</strong>, <strong>Ustadz/Pemuka Agama</strong>,
          atau perlu konsultasi <strong>Dokter/Psikiater</strong> — langsung tersedia{" "}
          <strong>Chat & Video Call</strong>.
        </p>

        {/* 2 Primary CTAs Only */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/triase"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-bps px-8 py-4 text-sm sm:text-base font-bold text-white shadow-lg shadow-teal-700/25 hover:opacity-95 transition-all"
          >
            <ClipboardCheck className="h-5 w-5" />
            Mulai Skrining Sekarang
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-4 text-sm font-bold text-slate-800 hover:bg-slate-50 transition-all"
          >
            <LogIn className="h-4 w-4 text-indigo-600" />
            Masuk (Pasien / Nakes)
          </Link>
        </div>

        <p className="text-xs text-slate-500">
          Gratis & rahasia • Alat bantu skrining (hasil tetap dinilai profesional) • Rujukan hanya
          atas persetujuan Anda
        </p>
      </motion.section>

      {/* ── CARA KERJA: 3 LANGKAH SIMPLE ──────────────────────────────── */}
      <section className="space-y-5">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 text-center">
          Cukup 3 Langkah Sederhana
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              step: "1",
              icon: ClipboardCheck,
              title: "Isi 1 Kuesioner Singkat",
              desc: "Jawab pertanyaan 1 per 1 mengenai kondisi fisik, pikiran/emosi, dan batin Anda.",
              color: "bg-teal-100 text-teal-700",
            },
            {
              step: "2",
              icon: Brain,
              title: "Lihat Faktor & Pendekatan",
              desc: "Ketahui faktor pemicu dominan dan pendekatan penanganan yang paling sesuai.",
              color: "bg-indigo-100 text-indigo-700",
            },
            {
              step: "3",
              icon: MessageCircle,
              title: "Chat / Video Call Ahli",
              desc: "Langsung konsultasi lewat Chat atau VC dengan Psikiater, Psikolog, atau Ustadz.",
              color: "bg-amber-100 text-amber-700",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="glass-strong rounded-3xl p-6 border border-slate-200/70 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Langkah {item.step}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 3 JALUR PENDAMPINGAN RINGKAS ─────────────────────────────── */}
      <section className="glass-strong rounded-3xl p-6 sm:p-8 border border-slate-200/70 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              3 Jalur Pendampingan Lintas-Profesi
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Disesuaikan dengan tingkat keparahan dan kebutuhan Anda.
            </p>
          </div>
          <Link
            to="/ahli"
            className="text-xs font-bold text-teal-700 hover:underline inline-flex items-center gap-1"
          >
            Lihat semua ahli <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-5 space-y-1.5">
            <div className="flex items-center gap-2 text-teal-800 font-bold text-sm">
              <Stethoscope className="h-4 w-4" />
              Dokter / Psikiater
            </div>
            <p className="text-xs text-teal-950/80 leading-relaxed">
              Untuk gejala berat atau tanda bahaya — evaluasi medis & pertimbangan terapi obat.
            </p>
          </div>
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 space-y-1.5">
            <div className="flex items-center gap-2 text-indigo-800 font-bold text-sm">
              <Brain className="h-4 w-4" />
              Psikolog / Konselor
            </div>
            <p className="text-xs text-indigo-950/80 leading-relaxed">
              Untuk depresi, cemas, atau stres ringan–sedang melalui konseling & CBT.
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 space-y-1.5">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
              <Sparkles className="h-4 w-4" />
              Ustadz / Tokoh Agama + Nakes
            </div>
            <p className="text-xs text-amber-950/80 leading-relaxed">
              Pendampingan rohani & terapi SEFT dalam kolaborasi aman bersama tenaga kesehatan.
            </p>
          </div>
        </div>
      </section>

      {/* ── AKSES SEKUNDER RINGKAS + DARURAT ─────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          to="/terapi"
          className="glass rounded-2xl p-4 border border-slate-200/80 hover:border-amber-300 transition-colors flex items-center gap-3"
        >
          <Sparkles className="h-5 w-5 text-amber-600 shrink-0" />
          <div>
            <div className="text-xs font-bold text-slate-900">Latihan Mandiri SEFT & CBT</div>
            <div className="text-[11px] text-slate-500">Relaksasi napas & ketukan SEFT</div>
          </div>
        </Link>
        <Link
          to="/edukasi"
          className="glass rounded-2xl p-4 border border-slate-200/80 hover:border-indigo-300 transition-colors flex items-center gap-3"
        >
          <BookOpen className="h-5 w-5 text-indigo-600 shrink-0" />
          <div>
            <div className="text-xs font-bold text-slate-900">Landasan Ilmiah & WHO mhGAP</div>
            <div className="text-[11px] text-slate-500">Data SKI 2023, UU 17/2023 & Referensi</div>
          </div>
        </Link>
        <a
          href="tel:119"
          className="rounded-2xl p-4 border border-red-200 bg-red-50/90 hover:bg-red-100/80 transition-colors flex items-center gap-3"
        >
          <PhoneCall className="h-5 w-5 text-red-600 shrink-0" />
          <div>
            <div className="text-xs font-bold text-red-900">Darurat Krisis? Hubungi 119</div>
            <div className="text-[11px] text-red-700">Layanan Sejiwa 119 ext 8 / IGD</div>
          </div>
        </a>
      </div>

      {/* Subtle shortcut for Nakes/Ustadz */}
      <div className="text-center">
        <Link
          to="/panel-profesional"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-teal-700"
        >
          <HeartHandshake className="h-3.5 w-3.5" />
          Anda Dokter, Psikolog, atau Ustadz? Buka Panel Tenaga Kesehatan →
        </Link>
      </div>
    </div>
  );
}
