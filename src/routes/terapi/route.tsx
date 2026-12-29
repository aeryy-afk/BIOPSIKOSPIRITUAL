import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Brain,
  CheckCircle2,
  Hand,
  Heart,
  Info,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Square,
  Wind,
} from "lucide-react";
import { saveTherapySession } from "@/lib/storage";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/terapi")({
  component: TerapiPage,
});

const SEFT_POINTS = [
  {
    name: "1. Crown (Ubun-Ubun)",
    location: "Puncak kepala bagian tengah",
    instruction: "Ketuk lembut 7 kali dengan dua jari sambil tetap fokus dan pasrah.",
  },
  {
    name: "2. Eyebrow (Pangkal Alis)",
    location: "Titik permulaan alis dekat pangkal hidung",
    instruction: "Ketuk lembut 7 kali sambil mengucapkan: 'Saya ikhlas... saya pasrah...'",
  },
  {
    name: "3. Side of Eye (Samping Mata)",
    location: "Tulang di ujung luar kelopak mata",
    instruction: "Ketuk lembut 7 kali, biarkan ketegangan di pelipis meluruh perlahan.",
  },
  {
    name: "4. Under Eye (Bawah Mata)",
    location: "Tulang tepat di bawah kelopak mata",
    instruction: "Ketuk lembut 7 kali sambil menarik napas tenang.",
  },
  {
    name: "5. Under Nose (Bawah Hidung)",
    location: "Antara hidung dan bibir atas",
    instruction: "Ketuk lembut 7 kali sambil menjaga hati tetap tenang dan menerima.",
  },
  {
    name: "6. Chin (Dagu)",
    location: "Lekukan antara bibir bawah dan dagu",
    instruction: "Ketuk lembut 7 kali, lepaskan beban yang mengganjal di dada.",
  },
  {
    name: "7. Collarbone (Tulang Selangka)",
    location: "Tepat di bawah pertemuan tulang selangka kanan/kiri",
    instruction: "Ketuk lembut 7 kali sambil merasakan kelapangan di dada.",
  },
  {
    name: "8. Under Arm (Bawah Ketiak)",
    location: "Sekitar 10 cm di bawah ketiak sejajar dada",
    instruction: "Ketuk lembut 7 kali sambil menghembuskan napas panjang.",
  },
  {
    name: "9. Karate Chop (Sisi Tangan)",
    location: "Sisi luar telapak tangan di bawah jari kelingking",
    instruction: "Akhiri dengan tarikan napas dalam, hembuskan perlahan, dan ucapkan syukur.",
  },
];

const SPIRITUAL_FRAMES = [
  {
    id: "islami",
    label: "Bingkai Islami",
    template: (issue: string) =>
      `Ya Allah, meskipun saat ini saya merasakan ${issue}, saya ikhlas menerima perasaan ini, dan saya pasrahkan ketenangan hati serta kesembuhan saya sepenuhnya kepada-Mu.`,
  },
  {
    id: "kristiani",
    label: "Bingkai Kristiani",
    template: (issue: string) =>
      `Tuhan Yang Maha Kasih, meskipun saat ini saya merasakan ${issue}, saya menerima diri saya dengan penuh belas kasih dan menyerahkan kedamaian batin saya ke dalam tangan-Mu.`,
  },
  {
    id: "universal",
    label: "Bingkai Spiritual Universal",
    template: (issue: string) =>
      `Tuhan Yang Maha Esa, meskipun saat ini saya merasakan ${issue}, saya menerima perasaan ini dengan lapang dada dan memohon ketenangan, kekuatan, serta kebijaksanaan.`,
  },
];

const GROUNDING_STEPS = [
  "5 benda yang dapat Anda LIHAT di sekitar Anda saat ini",
  "4 tekstur atau benda yang dapat Anda SENTUH",
  "3 suara yang dapat Anda DENGAR dengan tenang",
  "2 aroma yang dapat Anda CIUM di udara sekitar",
  "1 hal yang dapat Anda RASAKAN atau syukuri detik ini",
];

function TerapiPage() {
  const [activeTab, setActiveTab] = useState<"seft" | "cbt">("seft");

  // SEFT State
  const [seftStep, setSeftStep] = useState<1 | 2 | 3 | 4>(1);
  const [seftIssue, setSeftIssue] = useState("kecemasan dan dada terasa sesak");
  const [spiritualFrame, setSpiritualFrame] = useState(SPIRITUAL_FRAMES[0].id);
  const [sudsBefore, setSudsBefore] = useState(7);
  const [sudsAfter, setSudsAfter] = useState(3);
  const [tappingIndex, setTappingIndex] = useState(0);
  const [seftNote, setSeftNote] = useState("");
  const [seftSaved, setSeftSaved] = useState(false);

  // CBT Breathing State
  const [breathRunning, setBreathRunning] = useState(false);
  const [breathPhase, setBreathPhase] = useState<"Tarik Napas (4s)" | "Tahan (7s)" | "Hembuskan (8s)">(
    "Tarik Napas (4s)",
  );
  const [breathSeconds, setBreathSeconds] = useState(4);
  const [breathCycles, setBreathCycles] = useState(0);
  const breathTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // CBT Grounding & Thought Record State
  const [groundingChecked, setGroundingChecked] = useState<Record<number, boolean>>({});
  const [thoughtNegative, setThoughtNegative] = useState("");
  const [thoughtBalanced, setThoughtBalanced] = useState("");
  const [gratitudeNote, setGratitudeNote] = useState("");
  const [cbtSaved, setCbtSaved] = useState(false);

  useEffect(() => {
    return () => {
      if (breathTimerRef.current) clearInterval(breathTimerRef.current);
    };
  }, []);

  const toggleBreathing = () => {
    if (breathRunning) {
      if (breathTimerRef.current) clearInterval(breathTimerRef.current);
      setBreathRunning(false);
      return;
    }

    setBreathRunning(true);
    let phase: "in" | "hold" | "out" = "in";
    let sec = 4;
    setBreathPhase("Tarik Napas (4s)");
    setBreathSeconds(4);

    breathTimerRef.current = setInterval(() => {
      sec -= 1;
      if (sec <= 0) {
        if (phase === "in") {
          phase = "hold";
          sec = 7;
          setBreathPhase("Tahan (7s)");
        } else if (phase === "hold") {
          phase = "out";
          sec = 8;
          setBreathPhase("Hembuskan (8s)");
        } else {
          phase = "in";
          sec = 4;
          setBreathPhase("Tarik Napas (4s)");
          setBreathCycles((c) => c + 1);
        }
      }
      setBreathSeconds(sec);
    }, 1000);
  };

  const selectedFrameObj =
    SPIRITUAL_FRAMES.find((f) => f.id === spiritualFrame) ?? SPIRITUAL_FRAMES[0];

  const handleSaveSeft = async () => {
    await saveTherapySession({
      modality: "SEFT",
      exerciseTitle: `Protokol SEFT (${seftIssue.slice(0, 40)})`,
      sudsBefore,
      sudsAfter,
      reflectionNote: seftNote,
    });
    setSeftSaved(true);
  };

  const handleSaveCbt = async () => {
    await saveTherapySession({
      modality: "CBT",
      exerciseTitle: "Thought Record & Jurnal Syukur CBT",
      sudsBefore: 6,
      sudsAfter: 3,
      reflectionNote: `Pikiran: ${thoughtNegative || "-"} | Penyeimbang: ${thoughtBalanced || "-"} | Syukur: ${gratitudeNote || "-"}`,
    });
    setCbtSaved(true);
  };

  const resetSeft = () => {
    setSeftStep(1);
    setTappingIndex(0);
    setSeftSaved(false);
    setSeftNote("");
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="glass-strong rounded-3xl p-6 sm:p-10 border border-amber-200/70 relative overflow-hidden">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200 px-3.5 py-1 text-xs font-bold text-amber-900">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            <span>Pendampingan Psikospiritual & Psikososial Mandiri</span>
          </div>
          <h1 className="mt-3 font-display text-2xl sm:text-4xl font-bold text-slate-900">
            Terapi SEFT & Modul CBT Interaktif
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Mengintegrasikan <strong>Spiritual Emotional Freedom Technique (SEFT)</strong>{" "}
            (Ahsanuddin et al., 2024; Suyani & Wardaningsih, 2023) dengan teknik{" "}
            <strong>Cognitive Behavioral Therapy (CBT)</strong> untuk membantu meredakan kecemasan,
            stres, dan menguatkan emosi positif.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("seft")}
            className={cn(
              "inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-all",
              activeTab === "seft"
                ? "bg-amber-600 text-white shadow-md shadow-amber-600/20"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50",
            )}
          >
            <Hand className="h-4 w-4" />
            Terapi Psikospiritual SEFT (3 Tahap)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("cbt")}
            className={cn(
              "inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-all",
              activeTab === "cbt"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50",
            )}
          >
            <Brain className="h-4 w-4" />
            Modul CBT & Relaksasi Biologis
          </button>
        </div>
      </div>

      {/* ═══════════════════ TAB 1: SEFT INTERAKTIF ═══════════════════ */}
      {activeTab === "seft" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-3xl p-6 sm:p-8 border border-amber-200/70 space-y-6"
        >
          {/* SEFT Step indicator */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { n: 1, label: "1. Fokus & SUDS Awal" },
              { n: 2, label: "2. The Set-Up" },
              { n: 3, label: "3. Tune-In & Tapping" },
              { n: 4, label: "4. Evaluasi & Simpan" },
            ].map((s) => (
              <button
                key={s.n}
                type="button"
                onClick={() => setSeftStep(s.n as 1 | 2 | 3 | 4)}
                className={cn(
                  "rounded-xl border px-3 py-2 text-xs font-bold transition-all",
                  seftStep === s.n
                    ? "border-amber-600 bg-amber-600 text-white"
                    : seftStep > s.n
                      ? "border-amber-200 bg-amber-50 text-amber-900"
                      : "border-slate-200 bg-white text-slate-500",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>

          {seftStep === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Tahap Persiapan: Tentukan Keluhan & Skala Ketegangan (SUDS)
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Ukur intensitas kecemasan atau beban emosi Anda saat ini pada skala 0 (sangat
                  tenang) hingga 10 (sangat berat).
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Perasaan / Keluhan yang Ingin Diredakan
                </label>
                <input
                  type="text"
                  value={seftIssue}
                  onChange={(e) => setSeftIssue(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900"
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  {[
                    "kecemasan dan dada terasa sesak",
                    "pikiran gelisah sulit tidur",
                    "rasa sedih dan putus asa",
                    "tekanan tugas/pekerjaan yang berat",
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSeftIssue(preset)}
                      className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Pilih Bingkai Kalimat Spiritual Sesuai Keyakinan Anda
                </label>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {SPIRITUAL_FRAMES.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSpiritualFrame(f.id)}
                      className={cn(
                        "rounded-xl border-2 px-4 py-3 text-left text-xs font-bold transition-all",
                        spiritualFrame === f.id
                          ? "border-amber-600 bg-amber-50 text-amber-950"
                          : "border-slate-200 bg-white text-slate-700 hover:border-amber-300",
                      )}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Skala Ketegangan Sebelum SEFT (SUDS Awal)
                  </span>
                  <span className="font-display text-2xl font-bold text-amber-700">
                    {sudsBefore} / 10
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={sudsBefore}
                  onChange={(e) => setSudsBefore(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>0 — Sangat Tenang</span>
                  <span>5 — Cukup Tegang</span>
                  <span>10 — Sangat Berat</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSeftStep(2)}
                className="rounded-xl bg-amber-600 px-6 py-3 text-sm font-bold text-white hover:bg-amber-700"
              >
                Lanjut ke Tahap 2: The Set-Up
              </button>
            </div>
          )}

          {seftStep === 2 && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Tahap 2: The Set-Up (Kalimat Penerimaan & Kepasrahan)
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Tekan perlahan titik <strong>Sore Spot</strong> (dada kiri bagian atas agak nyeri
                bila ditekan) atau ketuk sisi tangan (<strong>Karate Chop</strong>), lalu ucapkan
                kalimat di bawah ini dengan khusyuk dan penuh kesadaran sebanyak{" "}
                <strong>3 kali</strong>:
              </p>

              <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50/70 p-6 sm:p-8">
                <p className="font-display text-lg sm:text-xl font-bold text-amber-950 leading-relaxed">
                  “{selectedFrameObj.template(seftIssue || "beban emosi ini")}”
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSeftStep(1)}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTappingIndex(0);
                    setSeftStep(3);
                  }}
                  className="rounded-xl bg-amber-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-amber-700"
                >
                  Sudah 3× — Lanjut ke Tune-In & Tapping
                </button>
              </div>
            </div>
          )}

          {seftStep === 3 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Tahap 3: The Tune-In & The Tapping (9 Titik Meridian)
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Rasakan keluhan sejenak sambil hati terus berdoa/pasrah, lalu ketuk lembut setiap
                    titik 5–7 kali.
                  </p>
                </div>
                <span className="rounded-xl bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                  Titik {tappingIndex + 1} / {SEFT_POINTS.length}
                </span>
              </div>

              <div className="rounded-2xl border-2 border-amber-300 bg-white p-6 space-y-3 shadow-sm">
                <span className="inline-block rounded-lg bg-amber-600 px-3 py-1 text-xs font-bold text-white">
                  {SEFT_POINTS[tappingIndex].name}
                </span>
                <p className="text-sm font-bold text-slate-800">
                  Lokasi: {SEFT_POINTS[tappingIndex].location}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {SEFT_POINTS[tappingIndex].instruction}
                </p>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5">
                {SEFT_POINTS.map((pt, idx) => (
                  <button
                    key={pt.name}
                    type="button"
                    onClick={() => setTappingIndex(idx)}
                    className={cn(
                      "rounded-lg py-2 text-xs font-bold border transition-all",
                      idx === tappingIndex
                        ? "border-amber-600 bg-amber-600 text-white"
                        : idx < tappingIndex
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 bg-white text-slate-400",
                    )}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() =>
                    tappingIndex > 0 ? setTappingIndex((i) => i - 1) : setSeftStep(2)
                  }
                  className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700"
                >
                  Titik Sebelumnya
                </button>
                {tappingIndex < SEFT_POINTS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setTappingIndex((i) => i + 1)}
                    className="rounded-xl bg-amber-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-amber-700"
                  >
                    Lanjut ke Titik {tappingIndex + 2}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSeftStep(4)}
                    className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                  >
                    Selesai Tapping — Evaluasi SUDS
                  </button>
                )}
              </div>
            </div>
          )}

          {seftStep === 4 && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Tahap 4: Evaluasi Skala Ketegangan Sesudah SEFT
              </h2>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Skala Ketegangan Sesudah SEFT (SUDS Akhir)
                  </span>
                  <span className="font-display text-2xl font-bold text-emerald-700">
                    {sudsAfter} / 10
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={sudsAfter}
                  onChange={(e) => setSudsAfter(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-900">
                  Perubahan SUDS: <strong>{sudsBefore} → {sudsAfter}</strong> (
                  {sudsBefore - sudsAfter > 0
                    ? `Turun ${sudsBefore - sudsAfter} poin — kemajuan baik!`
                    : sudsBefore === sudsAfter
                      ? "Tetap — Anda dapat mengulang 1 putaran lagi atau beristirahat."
                      : "Meningkat — disarankan berhenti sejenak dan berkonsultasi dengan profesional."}
                  )
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Catatan Refleksi Singkat (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={seftNote}
                  onChange={(e) => setSeftNote(e.target.value)}
                  placeholder="Apa yang Anda rasakan di tubuh dan hati setelah sesi ini?"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm"
                />
              </div>

              {seftSaved ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 text-sm font-bold text-emerald-900">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    Sesi SEFT berhasil disimpan ke Riwayat Anda!
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={resetSeft}
                      className="rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5 inline mr-1" />
                      Ulangi Sesi
                    </button>
                    <Link
                      to="/riwayat"
                      className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white"
                    >
                      Lihat Riwayat
                    </Link>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSaveSeft}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  <Save className="h-4 w-4" />
                  Simpan Progres SEFT ke Riwayat
                </button>
              )}
            </div>
          )}
        </motion.div>
      )}

      {/* ═══════════════════ TAB 2: CBT & RELAKSASI BIOLOGIS ═══════════════════ */}
      {activeTab === "cbt" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-6 lg:grid-cols-2"
        >
          {/* Breathing 4-7-8 */}
          <div className="glass-strong rounded-3xl p-6 border border-teal-200/70 space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
                <Wind className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Pernapasan 4-7-8 (Regulasi Saraf Otonom)
                </h2>
                <p className="text-xs text-slate-500">Menurunkan detak jantung & respons panik</p>
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-teal-50 to-indigo-50 border border-teal-100 p-8 text-center space-y-3">
              <div className="text-xs font-bold uppercase tracking-widest text-teal-700">
                {breathRunning ? breathPhase : "Siap Memulai"}
              </div>
              <div className="font-display text-6xl font-bold text-slate-900">
                {breathRunning ? breathSeconds : "4-7-8"}
              </div>
              <p className="text-xs text-slate-600">Siklus selesai: {breathCycles}× (Target: 4×)</p>
              <button
                type="button"
                onClick={toggleBreathing}
                className={cn(
                  "mt-2 inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold text-white",
                  breathRunning ? "bg-rose-600 hover:bg-rose-700" : "bg-teal-600 hover:bg-teal-700",
                )}
              >
                {breathRunning ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {breathRunning ? "Hentikan Timer" : "Mulai Panduan Napas"}
              </button>
            </div>
          </div>

          {/* Grounding 5-4-3-2-1 */}
          <div className="glass-strong rounded-3xl p-6 border border-indigo-200/70 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                <Heart className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Grounding 5-4-3-2-1
                </h2>
                <p className="text-xs text-slate-500">
                  Menarik kesadaran kembali ke saat ini saat pikiran melayang/cemas
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {GROUNDING_STEPS.map((item, idx) => (
                <label
                  key={item}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-3.5 cursor-pointer transition-all",
                    groundingChecked[idx]
                      ? "border-emerald-300 bg-emerald-50/70 text-emerald-950"
                      : "border-slate-200 bg-white text-slate-700",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(groundingChecked[idx])}
                    onChange={(e) =>
                      setGroundingChecked((p) => ({ ...p, [idx]: e.target.checked }))
                    }
                    className="h-4 w-4 rounded accent-emerald-600"
                  />
                  <span className="text-xs sm:text-sm font-medium">{item}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Thought Record & Gratitude Journal */}
          <div className="lg:col-span-2 glass-strong rounded-3xl p-6 sm:p-8 border border-slate-200/70 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Thought Record (CBT) & Jurnal Syukur / Makna Hidup
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  1. Pikiran Cemas / Beban yang Muncul
                </label>
                <textarea
                  rows={3}
                  value={thoughtNegative}
                  onChange={(e) => setThoughtNegative(e.target.value)}
                  placeholder="Contoh: Saya merasa gagal dan tidak sanggup menyelesaikan semua ini..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  2. Sudut Pandang yang Lebih Seimbang
                </label>
                <textarea
                  rows={3}
                  value={thoughtBalanced}
                  onChange={(e) => setThoughtBalanced(e.target.value)}
                  placeholder="Contoh: Saya sedang lelah, bukan gagal. Saya bisa mengerjakannya satu langkah kecil dulu..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  3. Satu Hal yang Disyukuri / Bermakna Hari Ini
                </label>
                <textarea
                  rows={3}
                  value={gratitudeNote}
                  onChange={(e) => setGratitudeNote(e.target.value)}
                  placeholder="Contoh: Masih bisa bernapas tenang dan punya teman/keluarga yang peduli..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
                />
              </div>
            </div>
            {cbtSaved ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Catatan CBT & Jurnal Syukur tersimpan ke Riwayat.
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSaveCbt}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
              >
                <Save className="h-4 w-4" />
                Simpan Jurnal ke Riwayat
              </button>
            )}
          </div>
        </motion.div>
      )}

      {/* Safety reminder */}
      <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 flex items-start gap-3">
        <Info className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
        <p className="text-xs text-slate-600 leading-relaxed">
          Terapi mandiri SEFT dan CBT adalah pendampingan suportif. Bila Anda mengalami pikiran
          bunuh diri, halusinasi, atau gejala berat, segera lakukan{" "}
          <Link to="/triase" className="font-bold text-teal-700 underline">
            Triase Klinis
          </Link>{" "}
          atau hubungi layanan darurat 119.
        </p>
      </div>
    </div>
  );
}
