import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  HeartHandshake,
  Info,
  MessageCircle,
  PhoneCall,
  Pill,
  Printer,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Video,
} from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  BIOLOGICAL_QUESTIONS,
  DASS21_OPTIONS,
  DASS21_QUESTIONS,
  GAD7_QUESTIONS,
  HELP_SEEKING_FRAMING_OPTIONS,
  PHQ9_OPTIONS,
  PHQ9_QUESTIONS,
  RED_FLAG_QUESTIONS,
  SPIRITUAL_QUESTIONS,
  type HelpSeekingFraming,
  type RedFlagId,
  type ReferralPathway,
  type ScreeningMode,
} from "@/lib/clinical/instruments";
import {
  evaluateBiopsychospiritualTriage,
  getUrgencyStyles,
  PATHWAY_CATALOG,
  type TriageOutput,
} from "@/lib/clinical/triageEngine";
import {
  getPractitioners,
  saveAssessment,
  saveReferral,
  type Practitioner,
} from "@/lib/storage";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/triase")({
  component: TriasePage,
});

type WizardStep = "setup" | "red_flag" | "biologis" | "psikologis" | "spiritual" | "result";

const STEP_ORDER: Array<{ id: WizardStep; label: string }> = [
  { id: "setup", label: "Persiapan" },
  { id: "red_flag", label: "1. Tanda Bahaya" },
  { id: "biologis", label: "2. Biologis" },
  { id: "psikologis", label: "3. Psikologis" },
  { id: "spiritual", label: "4. Spiritual" },
  { id: "result", label: "5. Hasil & Rujukan" },
];

const AGE_GROUPS = ["15–24 tahun", "25–34 tahun", "35–49 tahun", "50+ tahun"];

function TriasePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState<WizardStep>("setup");
  const [mode, setMode] = useState<ScreeningMode>("biopsikospiritual_lengkap");
  const [patientAlias, setPatientAlias] = useState("Pengguna Anonim");
  const [ageGroup, setAgeGroup] = useState("15–24 tahun");
  const [noticeAccepted, setNoticeAccepted] = useState(false);

  useEffect(() => {
    if (user?.role === "patient" && user.name) {
      setPatientAlias(user.name);
      if (user.ageGroup) setAgeGroup(user.ageGroup);
    }
  }, [user]);

  // Answers
  const [redFlags, setRedFlags] = useState<Partial<Record<RedFlagId, boolean>>>({});
  const [bioAnswers, setBioAnswers] = useState<Record<string, number>>({});
  const [phq9Answers, setPhq9Answers] = useState<Record<number, number>>({});
  const [gad7Answers, setGad7Answers] = useState<Record<number, number>>({});
  const [dass21Answers, setDass21Answers] = useState<Record<number, number>>({});
  const [spiritualAnswers, setSpiritualAnswers] = useState<Record<string, number>>({});
  const [framing, setFraming] = useState<HelpSeekingFraming>("campuran");
  const [narrativeNote, setNarrativeNote] = useState("");

  // Result & Referral state
  const [result, setResult] = useState<TriageOutput | null>(null);
  const [savedAssessmentId, setSavedAssessmentId] = useState<string | null>(null);
  const [practitioners, setPractitioners] = useState<Practitioner[]>([]);
  const [selectedPathwayTab, setSelectedPathwayTab] = useState<ReferralPathway>("psikolog_konselor");
  const [selectedPractitionerId, setSelectedPractitionerId] = useState<string>("");
  const [referralConsentChecked, setReferralConsentChecked] = useState(false);
  const [referralSubmitted, setReferralSubmitted] = useState(false);
  const [submittingReferral, setSubmittingReferral] = useState(false);

  useEffect(() => {
    getPractitioners().then(setPractitioners);
  }, []);

  const activeRedFlags = useMemo(
    () => RED_FLAG_QUESTIONS.filter((q) => redFlags[q.id]),
    [redFlags],
  );
  const hasCriticalFlagNow = activeRedFlags.some((q) => q.severity === "critical");

  const bioComplete =
    mode === "cepat_phq9_gad7"
      ? true
      : BIOLOGICAL_QUESTIONS.every((q) => bioAnswers[q.id] !== undefined);

  const psychoComplete = useMemo(() => {
    if (mode === "dass21_terpadu") {
      return DASS21_QUESTIONS.every((q) => dass21Answers[q.index] !== undefined);
    }
    return (
      PHQ9_QUESTIONS.every((q) => phq9Answers[q.index] !== undefined) &&
      GAD7_QUESTIONS.every((q) => gad7Answers[q.index] !== undefined)
    );
  }, [mode, phq9Answers, gad7Answers, dass21Answers]);

  const spiritualComplete = SPIRITUAL_QUESTIONS.every((q) => spiritualAnswers[q.id] !== undefined);

  const finalizeAssessment = async (overrideInput?: Parameters<typeof evaluateBiopsychospiritualTriage>[0]) => {
    const payload = overrideInput ?? {
      mode,
      redFlags,
      bioAnswers,
      phq9Answers: mode === "dass21_terpadu" ? undefined : phq9Answers,
      gad7Answers: mode === "dass21_terpadu" ? undefined : gad7Answers,
      dass21Answers: mode === "dass21_terpadu" ? dass21Answers : undefined,
      spiritualAnswers,
      framing,
      narrativeNote,
    };

    const output = evaluateBiopsychospiritualTriage(payload);
    setResult(output);
    setSelectedPathwayTab(output.primaryPathway);
    setReferralConsentChecked(false);
    setReferralSubmitted(false);

    const matchingPracs = practitioners.filter((p) => p.pathway === output.primaryPathway);
    if (matchingPracs.length > 0) {
      setSelectedPractitionerId(matchingPracs[0].id);
    }

    const saved = await saveAssessment({
      patientAlias: patientAlias.trim() || "Pengguna Anonim",
      ageGroup,
      result: output,
    });
    setSavedAssessmentId(saved.id);
    setStep("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const runDemoPreset = async (preset: "crisis" | "spiritual" | "psychologist") => {
    setNoticeAccepted(true);
    if (preset === "crisis") {
      setPatientAlias("Simulasi Kasus 1 (Red Flag)");
      setMode("biopsikospiritual_lengkap");
      await finalizeAssessment({
        mode: "biopsikospiritual_lengkap",
        redFlags: { psychosis_hallucination: true },
        bioAnswers: {
          bio_sleep: 3,
          bio_appetite: 2,
          bio_somatic: 2,
          bio_medical_history: 1,
          bio_functioning: 3,
          bio_duration: 2,
        },
        phq9Answers: { 0: 2, 1: 2, 2: 3, 3: 2, 4: 1, 5: 2, 6: 2, 7: 1, 8: 2 },
        gad7Answers: { 0: 2, 1: 2, 2: 2, 3: 2, 4: 2, 5: 1, 6: 3 },
        spiritualAnswers: {
          spi_meaning: 2,
          spi_crisis: 3,
          spi_practice: 3,
          spi_support: 2,
          spi_openness: 3,
        },
        framing: "gangguan_gaib",
      });
    } else if (preset === "spiritual") {
      setPatientAlias("Simulasi Kasus 2 (Psikospiritual)");
      setMode("biopsikospiritual_lengkap");
      await finalizeAssessment({
        mode: "biopsikospiritual_lengkap",
        redFlags: {},
        bioAnswers: {
          bio_sleep: 1,
          bio_appetite: 1,
          bio_somatic: 1,
          bio_medical_history: 0,
          bio_functioning: 1,
          bio_duration: 1,
        },
        phq9Answers: { 0: 1, 1: 2, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 0, 8: 0 },
        gad7Answers: { 0: 2, 1: 1, 2: 2, 3: 1, 4: 1, 5: 1, 6: 1 },
        spiritualAnswers: {
          spi_meaning: 3,
          spi_crisis: 3,
          spi_practice: 3,
          spi_support: 2,
          spi_openness: 3,
        },
        framing: "ujian_iman",
      });
    } else {
      setPatientAlias("Simulasi Kasus 3 (Psikolog/DASS-21)");
      setMode("dass21_terpadu");
      const dassMock: Record<number, number> = {};
      DASS21_QUESTIONS.forEach((q) => {
        dassMock[q.index] = q.subscale === "anxiety" ? 2 : 1;
      });
      await finalizeAssessment({
        mode: "dass21_terpadu",
        redFlags: {},
        bioAnswers: {
          bio_sleep: 2,
          bio_appetite: 1,
          bio_somatic: 1,
          bio_medical_history: 0,
          bio_functioning: 2,
          bio_duration: 1,
        },
        dass21Answers: dassMock,
        spiritualAnswers: {
          spi_meaning: 1,
          spi_crisis: 1,
          spi_practice: 1,
          spi_support: 1,
          spi_openness: 2,
        },
        framing: "tekanan_psikologis",
      });
    }
  };

  const resetAll = () => {
    setStep("setup");
    setRedFlags({});
    setBioAnswers({});
    setPhq9Answers({});
    setGad7Answers({});
    setDass21Answers({});
    setSpiritualAnswers({});
    setFraming("campuran");
    setNarrativeNote("");
    setResult(null);
    setSavedAssessmentId(null);
    setReferralConsentChecked(false);
    setReferralSubmitted(false);
  };

  const handleConfirmReferral = async () => {
    if (!result || !savedAssessmentId || !referralConsentChecked) return;
    const practitioner = practitioners.find((p) => p.id === selectedPractitionerId);
    if (!practitioner) return;

    setSubmittingReferral(true);
    try {
      await saveReferral({
        assessmentId: savedAssessmentId,
        patientAlias: patientAlias.trim() || "Pengguna Anonim",
        urgency: result.urgency,
        targetPathway: practitioner.pathway,
        practitionerId: practitioner.id,
        practitionerName: practitioner.name,
        userConsentGiven: true,
        consentTimestamp: new Date().toISOString(),
        consentScope:
          "Pengguna menyetujui pengiriman ringkasan skor skrining (PHQ-9/GAD-7/DASS-21), indikator red flag mhGAP, dan profil biopsikospiritual untuk penilaian tenaga profesional.",
      });
      setReferralSubmitted(true);
    } finally {
      setSubmittingReferral(false);
    }
  };

  const currentStepIndex = STEP_ORDER.findIndex((s) => s.id === step);

  const radarData = result
    ? [
        { dimension: "Biologis", skor: result.dimensions.biological.score, fullMark: 100 },
        { dimension: "Psikologis", skor: result.dimensions.psychological.score, fullMark: 100 },
        { dimension: "Spiritual", skor: result.dimensions.spiritual.score, fullMark: 100 },
      ]
    : [];

  const filteredPractitioners = practitioners.filter((p) => p.pathway === selectedPathwayTab);

  return (
    <div className="space-y-8 pb-16">
      {/* ── TOP HEADER & STEPPER ──────────────────────────────────────── */}
      <div className="glass-strong rounded-3xl p-6 sm:p-8 border border-teal-200/60 no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-[11px] font-bold text-teal-800 uppercase tracking-wider">
              <ClipboardCheck className="h-3.5 w-3.5" />
              Triase Klinis Terpadu • WHO mhGAP + DSM-5 + Biopsikospiritual
            </div>
            <h1 className="mt-2.5 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Skrining & Triase Kesehatan Jiwa
            </h1>
          </div>
          {step !== "setup" && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Ulangi Skrining
            </button>
          )}
        </div>

        {/* Stepper */}
        <div className="mt-6 grid grid-cols-3 sm:grid-cols-6 gap-2">
          {STEP_ORDER.map((s, idx) => {
            const done = idx < currentStepIndex;
            const active = idx === currentStepIndex;
            return (
              <div
                key={s.id}
                className={cn(
                  "rounded-xl border px-3 py-2 text-xs font-semibold transition-all text-center",
                  active
                    ? "bg-teal-600 text-white border-teal-600 shadow-sm"
                    : done
                      ? "bg-teal-50 text-teal-800 border-teal-200"
                      : "bg-white/60 text-slate-400 border-slate-200/70",
                )}
              >
                {s.label}
              </div>
            );
          })}
        </div>
      </div>

      {/* ═══════════════════ STEP 0: SETUP & INFORMED NOTICE ═══════════════════ */}
      {step === "setup" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Mode Selection */}
          <div className="glass-strong rounded-3xl p-6 sm:p-8 border border-slate-200/70 space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                1 Kuesioner Terpadu (4 Indikator Biopsikospiritual)
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Isi satu rangkaian kuesioner terpadu per indikator (Tanda Bahaya mhGAP → Biologis →
                Psikologis → Spiritual) untuk memetakan faktor pemicu dominan dan pendekatan
                pengobatan yang paling tepat.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {[
                {
                  id: "biopsikospiritual_lengkap" as ScreeningMode,
                  badge: "Direkomendasikan",
                  title: "Biopsikospiritual Lengkap",
                  desc: "WHO mhGAP Red Flag + Biologis (DSM-5) + PHQ-9 + GAD-7 + Dimensi Spiritual & Pemaknaan.",
                  est: "± 4 menit • 33 butir",
                },
                {
                  id: "dass21_terpadu" as ScreeningMode,
                  badge: "Depresi-Cemas-Stres",
                  title: "DASS-21 Biopsikospiritual",
                  desc: "WHO mhGAP Red Flag + Biologis + DASS-21 (3 subskala lengkap) + Dimensi Spiritual.",
                  est: "± 5 menit • 38 butir",
                },
                {
                  id: "cepat_phq9_gad7" as ScreeningMode,
                  badge: "Skrining Cepat",
                  title: "Cepat: Red Flag + PHQ-9 & GAD-7",
                  desc: "Pemeriksaan tanda bahaya, depresi, kecemasan, dan pemaknaan spiritual secara ringkas.",
                  est: "± 2–3 menit • 27 butir",
                },
              ].map((opt) => {
                const selected = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMode(opt.id)}
                    className={cn(
                      "rounded-2xl border-2 p-5 text-left transition-all flex flex-col justify-between",
                      selected
                        ? "border-teal-600 bg-teal-50/70 shadow-md shadow-teal-600/10"
                        : "border-slate-200 bg-white/80 hover:border-teal-300",
                    )}
                  >
                    <div>
                      <span
                        className={cn(
                          "inline-block rounded-lg px-2.5 py-0.5 text-[11px] font-bold",
                          selected ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-600",
                        )}
                      >
                        {opt.badge}
                      </span>
                      <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                        {opt.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{opt.desc}</p>
                    </div>
                    <p className="mt-4 text-[11px] font-semibold text-teal-700">{opt.est}</p>
                  </button>
                );
              })}
            </div>

            {/* Alias & Age */}
            <div className="grid gap-4 sm:grid-cols-2 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Inisial / Nama Panggilan (Opsional, Privasi Terjaga)
                </label>
                <input
                  type="text"
                  value={patientAlias}
                  onChange={(e) => setPatientAlias(e.target.value)}
                  placeholder="Contoh: A. Wijaya atau Anonim"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Kelompok Usia
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {AGE_GROUPS.map((ag) => (
                    <button
                      key={ag}
                      type="button"
                      onClick={() => setAgeGroup(ag)}
                      className={cn(
                        "rounded-xl border px-3 py-2 text-xs font-semibold transition-all",
                        ageGroup === ag
                          ? "border-teal-600 bg-teal-600 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                      )}
                    >
                      {ag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Informed Notice */}
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 space-y-3">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-indigo-700 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-indigo-950 leading-relaxed">
                  <strong>Pemberitahuan Klinis & Etika:</strong> BIOPSIKOSPIRITUAL berfungsi sebagai{" "}
                  <strong>alat bantu skrining dan pengambilan keputusan</strong>, bukan pengganti
                  diagnosis dokter atau psikolog. Hasil skrining Anda tetap perlu dinilai oleh tenaga
                  profesional, dan <strong>rujukan hanya akan berjalan jika Anda menyetujuinya</strong>.
                </div>
              </div>
              <label className="flex items-start gap-3 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={noticeAccepted}
                  onChange={(e) => setNoticeAccepted(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-indigo-300 text-teal-600 focus:ring-teal-500"
                />
                <span className="text-xs font-semibold text-indigo-900">
                  Saya memahami tujuan skrining ini dan bersedia menjawab sesuai kondisi sebenarnya.
                </span>
              </label>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
              <button
                type="button"
                disabled={!noticeAccepted}
                onClick={() => setStep("red_flag")}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-bps px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-700/20 disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-95 transition-all"
              >
                Lanjut ke Tahap 1: Tanda Bahaya (mhGAP)
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Quick Clinical Simulation Presets */}
          <div className="glass rounded-2xl p-5 border border-slate-200/70">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Simulasi Cepat Uji Algoritma Triase (Untuk Demo / Evaluasi Klinis)
            </p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => runDemoPreset("crisis")}
                className="rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-left hover:bg-red-100/70 transition-colors"
              >
                <div className="text-xs font-bold text-red-800">Kasus 1: Red Flag + Gangguan Gaib</div>
                <div className="text-[11px] text-red-700/90 mt-0.5">
                  Menguji override keselamatan mhGAP → wajib ke Psikiater/IGD
                </div>
              </button>
              <button
                type="button"
                onClick={() => runDemoPreset("spiritual")}
                className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-left hover:bg-amber-100/70 transition-colors"
              >
                <div className="text-xs font-bold text-amber-900">Kasus 2: Ujian Iman & Distres Spiritual</div>
                <div className="text-[11px] text-amber-800/90 mt-0.5">
                  Tanpa red flag → jalur Kolaborasi Pemuka Agama + Nakes & SEFT
                </div>
              </button>
              <button
                type="button"
                onClick={() => runDemoPreset("psychologist")}
                className="rounded-xl border border-indigo-200 bg-indigo-50/80 px-4 py-3 text-left hover:bg-indigo-100/70 transition-colors"
              >
                <div className="text-xs font-bold text-indigo-900">Kasus 3: DASS-21 Kecemasan Sedang</div>
                <div className="text-[11px] text-indigo-800/90 mt-0.5">
                  Tekanan akademik/hidup → jalur Psikolog Klinis / Konselor
                </div>
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* ═══════════════════ STEP 1: WHO mhGAP RED FLAG GATE ═══════════════════ */}
      {step === "red_flag" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="glass-strong rounded-3xl p-6 sm:p-8 border border-red-200/70 space-y-6">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-700">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-red-700">
                  Tahap 1 • Gerbang Keselamatan WHO mhGAP
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  Pemeriksaan Tanda Bahaya Akut
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Pilih <strong>"Ya, saya mengalaminya"</strong> hanya jika kondisi di bawah ini
                  sedang terjadi dalam beberapa hari terakhir. Jika tidak, biarkan pada posisi{" "}
                  <strong>Tidak</strong>.
                </p>
              </div>
            </div>

            <div className="space-y-3.5">
              {RED_FLAG_QUESTIONS.map((rf) => {
                const isYes = Boolean(redFlags[rf.id]);
                return (
                  <div
                    key={rf.id}
                    className={cn(
                      "rounded-2xl border-2 p-5 transition-all",
                      isYes ? "border-red-400 bg-red-50/80" : "border-slate-200 bg-white/85",
                    )}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                            {rf.code}
                          </span>
                          <h3 className="text-sm font-bold text-slate-900">{rf.title}</h3>
                        </div>
                        <p className="text-sm text-slate-800">{rf.question}</p>
                        <p className="text-xs text-slate-500">Contoh: {rf.examples}</p>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          onClick={() => setRedFlags((p) => ({ ...p, [rf.id]: false }))}
                          className={cn(
                            "rounded-xl border px-4 py-2 text-xs font-bold transition-all",
                            !isYes
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                          )}
                        >
                          Tidak
                        </button>
                        <button
                          type="button"
                          onClick={() => setRedFlags((p) => ({ ...p, [rf.id]: true }))}
                          className={cn(
                            "rounded-xl border px-4 py-2 text-xs font-bold transition-all",
                            isYes
                              ? "border-red-600 bg-red-600 text-white shadow-sm"
                              : "border-red-200 bg-white text-red-700 hover:bg-red-50",
                          )}
                        >
                          Ya, Ada
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Emergency Alert when Critical Flag triggered */}
            {hasCriticalFlagNow && (
              <div className="rounded-2xl border-2 border-red-500 bg-red-600 p-6 text-white space-y-4 shadow-xl shadow-red-600/20">
                <div className="flex items-start gap-3">
                  <AlertOctagon className="h-7 w-7 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-lg font-bold">
                      Peringatan Keselamatan Darurat Aktif
                    </h3>
                    <p className="mt-1 text-sm text-red-50 leading-relaxed">
                      Anda melaporkan tanda bahaya klinis ({activeRedFlags.map((r) => r.code).join(", ")}).
                      Keselamatan Anda adalah prioritas utama. Hubungi layanan darurat 119 / Sejiwa
                      atau minta keluarga menemani Anda ke IGD terdekat sekarang.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <a
                    href="tel:119"
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-red-700 hover:bg-red-50"
                  >
                    <PhoneCall className="h-4 w-4" />
                    Telepon Darurat 119 Sekarang
                  </a>
                  <button
                    type="button"
                    onClick={() => finalizeAssessment()}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-red-700/60 px-5 py-2.5 text-xs font-bold text-white hover:bg-red-700"
                  >
                    Langsung Buka Protokol Rujukan Darurat
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep("setup")}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali
              </button>
              <button
                type="button"
                onClick={() => setStep(mode === "cepat_phq9_gad7" ? "psikologis" : "biologis")}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-bps px-6 py-3 text-sm font-bold text-white shadow-md"
              >
                {mode === "cepat_phq9_gad7"
                  ? "Lanjut ke Tahap Psikologis"
                  : "Lanjut ke Tahap 2: Dimensi Biologis"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* ═══════════════════ STEP 2: DIMENSI BIOLOGIS & DSM-5 ═══════════════════ */}
      {step === "biologis" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-3xl p-6 sm:p-8 border border-teal-200/70 space-y-6"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Tahap 2 • Dimensi Biologis & Konteks DSM-5
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                Evaluasi Kondisi Fisik, Somatik & Durasi Gejala
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Faktor biologis membantu membedakan apakah keluhan memerlukan pemeriksaan medis/dokter
                lebih awal.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {BIOLOGICAL_QUESTIONS.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white/90 p-5 space-y-3"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                    {idx + 1}. {q.label}
                  </span>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{q.question}</p>
                  {q.helper && <p className="mt-1 text-xs text-slate-500">{q.helper}</p>}
                </div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {q.options.map((opt) => {
                    const selected = bioAnswers[q.id] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setBioAnswers((p) => ({ ...p, [q.id]: opt.value }))}
                        className={cn(
                          "rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-all",
                          selected
                            ? "border-teal-600 bg-teal-600 text-white shadow-sm"
                            : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-teal-300",
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep("red_flag")}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </button>
            <button
              type="button"
              disabled={!bioComplete}
              onClick={() => setStep("psikologis")}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-bps px-6 py-3 text-sm font-bold text-white shadow-md disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Lanjut ke Tahap 3: Dimensi Psikologis
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* ═══════════════════ STEP 3: DIMENSI PSIKOLOGIS ═══════════════════ */}
      {step === "psikologis" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-3xl p-6 sm:p-8 border border-indigo-200/70 space-y-8"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
              <Brain className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                Tahap 3 • Dimensi Psikologis Tervalidasi
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                {mode === "dass21_terpadu"
                  ? "Instrumen DASS-21 (Depresi, Kecemasan, dan Stres)"
                  : "Instrumen PHQ-9 (Depresi) & GAD-7 (Kecemasan)"}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {mode === "dass21_terpadu"
                  ? "Jawab seberapa sesuai pernyataan berikut dengan kondisi Anda dalam 1 minggu terakhir."
                  : "Jawab seberapa sering Anda terganggu oleh masalah berikut dalam 2 minggu terakhir."}
              </p>
            </div>
          </div>

          {mode === "dass21_terpadu" ? (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-indigo-800 bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-2.5">
                <span>Kemajuan DASS-21</span>
                <span>
                  {Object.keys(dass21Answers).length} / {DASS21_QUESTIONS.length} terjawab
                </span>
              </div>
              {DASS21_QUESTIONS.map((q) => (
                <div
                  key={q.index}
                  className="rounded-2xl border border-slate-200 bg-white/90 p-4 sm:p-5 space-y-3"
                >
                  <p className="text-sm font-semibold text-slate-900">
                    {q.index + 1}. {q.text}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {DASS21_OPTIONS.map((opt) => {
                      const selected = dass21Answers[q.index] === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            setDass21Answers((p) => ({ ...p, [q.index]: opt.value }))
                          }
                          className={cn(
                            "rounded-xl border px-3 py-2 text-xs font-semibold transition-all text-left",
                            selected
                              ? "border-indigo-600 bg-indigo-600 text-white"
                              : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-indigo-300",
                          )}
                        >
                          <span className="font-mono mr-1.5 opacity-75">{opt.value}</span>
                          {opt.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-8">
              {/* PHQ-9 */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between rounded-xl bg-indigo-50 border border-indigo-100 px-4 py-2.5">
                  <h3 className="text-sm font-bold text-indigo-900">
                    Bagian A: PHQ-9 (Skrining Depresi — Kroenke et al., 2001)
                  </h3>
                  <span className="text-xs font-bold text-indigo-700">
                    {Object.keys(phq9Answers).length} / {PHQ9_QUESTIONS.length}
                  </span>
                </div>
                {PHQ9_QUESTIONS.map((q) => (
                  <div
                    key={q.index}
                    className={cn(
                      "rounded-2xl border p-4 sm:p-5 space-y-3",
                      q.isRedFlagItem
                        ? "border-rose-200 bg-rose-50/40"
                        : "border-slate-200 bg-white/90",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {q.index + 1}. {q.text}
                      </p>
                      {q.isRedFlagItem && (
                        <span className="shrink-0 rounded-md bg-rose-100 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                          Butir Keselamatan
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {PHQ9_OPTIONS.map((opt) => {
                        const selected = phq9Answers[q.index] === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              setPhq9Answers((p) => ({ ...p, [q.index]: opt.value }))
                            }
                            className={cn(
                              "rounded-xl border px-3 py-2 text-xs font-semibold transition-all text-left",
                              selected
                                ? q.isRedFlagItem && opt.value >= 1
                                  ? "border-red-600 bg-red-600 text-white"
                                  : "border-indigo-600 bg-indigo-600 text-white"
                                : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300",
                            )}
                          >
                            <span className="font-mono mr-1.5 opacity-75">{opt.value}</span>
                            {opt.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* GAD-7 */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between rounded-xl bg-violet-50 border border-violet-100 px-4 py-2.5">
                  <h3 className="text-sm font-bold text-violet-900">
                    Bagian B: GAD-7 (Skrining Kecemasan — Spitzer et al., 2006)
                  </h3>
                  <span className="text-xs font-bold text-violet-700">
                    {Object.keys(gad7Answers).length} / {GAD7_QUESTIONS.length}
                  </span>
                </div>
                {GAD7_QUESTIONS.map((q) => (
                  <div
                    key={q.index}
                    className="rounded-2xl border border-slate-200 bg-white/90 p-4 sm:p-5 space-y-3"
                  >
                    <p className="text-sm font-semibold text-slate-900">
                      {q.index + 1}. {q.text}
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {PHQ9_OPTIONS.map((opt) => {
                        const selected = gad7Answers[q.index] === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              setGad7Answers((p) => ({ ...p, [q.index]: opt.value }))
                            }
                            className={cn(
                              "rounded-xl border px-3 py-2 text-xs font-semibold transition-all text-left",
                              selected
                                ? "border-violet-600 bg-violet-600 text-white"
                                : "border-slate-200 bg-white text-slate-700 hover:border-violet-300",
                            )}
                          >
                            <span className="font-mono mr-1.5 opacity-75">{opt.value}</span>
                            {opt.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(mode === "cepat_phq9_gad7" ? "red_flag" : "biologis")}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </button>
            <button
              type="button"
              disabled={!psychoComplete}
              onClick={() => setStep("spiritual")}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-bps px-6 py-3 text-sm font-bold text-white shadow-md disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Lanjut ke Tahap 4: Dimensi Spiritual
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* ═══════════════════ STEP 4: DIMENSI SPIRITUAL & PEMAKNAAN ═══════════════════ */}
      {step === "spiritual" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-3xl p-6 sm:p-8 border border-amber-200/70 space-y-6"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Tahap 4 • Dimensi Spiritual, Makna Hidup & Konteks Kultural
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                Pemaknaan Gejala & Kebutuhan Pendampingan Psikospiritual
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Cara Anda memaknai gejala membantu kami memilihkan pintu pertama bantuan yang paling
                nyaman, tanpa mengabaikan standar keselamatan medis.
              </p>
            </div>
          </div>

          {/* Pemaknaan Gejala */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-900">
              Saat ini, bagaimana Anda (atau keluarga) paling sering memaknai keluhan yang dialami?
            </label>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {HELP_SEEKING_FRAMING_OPTIONS.map((opt) => {
                const selected = framing === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFraming(opt.id)}
                    className={cn(
                      "rounded-2xl border-2 p-4 text-left transition-all",
                      selected
                        ? "border-amber-600 bg-amber-50/90 shadow-sm"
                        : "border-slate-200 bg-white/85 hover:border-amber-300",
                    )}
                  >
                    <div className="text-sm font-bold text-slate-900">{opt.title}</div>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5 Spiritual questions */}
          <div className="space-y-4">
            {SPIRITUAL_QUESTIONS.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white/90 p-5 space-y-3"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                    {idx + 1}. {q.label}
                  </span>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{q.question}</p>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {q.options.map((opt) => {
                    const selected = spiritualAnswers[q.id] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setSpiritualAnswers((p) => ({ ...p, [q.id]: opt.value }))
                        }
                        className={cn(
                          "rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-all",
                          selected
                            ? "border-amber-600 bg-amber-600 text-white shadow-sm"
                            : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-amber-300",
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Optional note */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Catatan Tambahan untuk Tenaga Profesional (Opsional)
            </label>
            <textarea
              rows={3}
              value={narrativeNote}
              onChange={(e) => setNarrativeNote(e.target.value)}
              placeholder="Ceritakan singkat konteks yang sedang dihadapi jika ingin dibagikan saat rujukan..."
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep("psikologis")}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </button>
            <button
              type="button"
              disabled={!spiritualComplete}
              onClick={() => finalizeAssessment()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-bps px-7 py-3.5 text-sm font-bold text-white shadow-lg disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ShieldCheck className="h-4 w-4" />
              Analisis & Lihat Hasil Triase Klinis
            </button>
          </div>
        </motion.div>
      )}

      {/* ═══════════════════ STEP 5: HASIL TRIASE & PERSETUJUAN RUJUKAN ═══════════════════ */}
      {step === "result" && result && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Emergency Red Flag Banner */}
          {result.hasCriticalRedFlag && (
            <div className="rounded-3xl border-2 border-red-500 bg-red-600 p-6 sm:p-8 text-white shadow-xl shadow-red-600/20 space-y-4 print-card">
              <div className="flex items-start gap-4">
                <AlertOctagon className="h-8 w-8 shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <span className="inline-block rounded-lg bg-white/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">
                    Protokol Keselamatan WHO mhGAP Aktif
                  </span>
                  <h2 className="font-display text-2xl font-bold">
                    Segera Cari Bantuan Medis Darurat — Anda Tidak Sendirian
                  </h2>
                  <p className="text-sm text-red-50 leading-relaxed">
                    Sistem mendeteksi tanda bahaya klinis:{" "}
                    <strong>{result.redFlagsTriggered.map((r) => r.title).join("; ")}</strong>.
                    Hubungi 119 atau minta anggota keluarga/sahabat menemani Anda ke IGD/psikiater
                    sekarang juga.
                  </p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3 pt-2">
                {result.emergencyContacts.map((c) => (
                  <div key={c.name} className="rounded-2xl bg-white/15 border border-white/25 p-4">
                    <div className="text-xs font-semibold text-red-100">{c.name}</div>
                    <div className="font-display text-lg font-bold mt-0.5">{c.number}</div>
                    <p className="text-[11px] text-red-50/90 mt-1">{c.note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Urgency & Primary Pathway Summary */}
          {(() => {
            const styles = getUrgencyStyles(result.urgency);
            const primaryInfo = PATHWAY_CATALOG[result.primaryPathway];
            return (
              <div
                className={cn(
                  "rounded-3xl border-2 p-6 sm:p-8 shadow-lg print-card",
                  styles.border,
                  styles.bg,
                )}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                  <div className="space-y-3 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "rounded-xl px-3.5 py-1 text-xs font-bold uppercase tracking-wider",
                          styles.badge,
                        )}
                      >
                        {result.urgencyLabel}
                      </span>
                      <span className="rounded-xl bg-white/80 border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">
                        ID: {savedAssessmentId}
                      </span>
                    </div>
                    <p className={cn("text-sm sm:text-base leading-relaxed font-medium", styles.text)}>
                      {result.urgencyDescription}
                    </p>
                  </div>

                  <div className="flex gap-2 shrink-0 no-print">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                    >
                      <Printer className="h-4 w-4" />
                      Cetak Ringkasan Klinis
                    </button>
                  </div>
                </div>

                {/* Dominant Factor & Treatment Approach Card */}
                {result.dominantFactor && (
                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm space-y-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                        Indikasi Faktor Pemicu Dominan
                      </span>
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {result.dominantFactor.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {result.dominantFactor.summary}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                          Keputusan Pendekatan Pengobatan
                        </span>
                        {result.dominantFactor.medicationConsideration && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                            <Pill className="h-3 w-3" /> Evaluasi Obat Dokter
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                        {result.dominantFactor.treatmentApproachTitle}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {result.dominantFactor.treatmentApproachDetail}
                      </p>
                    </div>
                  </div>
                )}

                {/* Recommended First-Line Specialist Card + Direct Chat & VC */}
                <div className="mt-4 rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                        Rekomendasi Ahli Pertama Paling Sesuai
                      </span>
                      <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                        {primaryInfo.title}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500">{primaryInfo.subtitle}</p>
                    </div>
                    {result.secondaryPathways.length > 0 && (
                      <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2">
                        <span className="font-bold text-slate-800">Pendukung / Kolaborasi:</span>{" "}
                        {result.secondaryPathways.map((p) => PATHWAY_CATALOG[p].title).join(", ")}
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {primaryInfo.roleDescription}
                  </p>

                  {/* Direct Chat & VC Action Buttons */}
                  <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100 no-print">
                    <button
                      type="button"
                      onClick={() =>
                        navigate({
                          to: "/konsultasi",
                          search: {
                            practitionerId:
                              selectedPractitionerId ||
                              practitioners.find((p) => p.pathway === result.primaryPathway)?.id,
                            mode: "chat",
                            patientAlias: patientAlias.trim() || "Pengguna Anonim",
                          },
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-teal-700 transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Mulai Chat Pengobatan Sekarang
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        navigate({
                          to: "/konsultasi",
                          search: {
                            practitionerId:
                              selectedPractitionerId ||
                              practitioners.find((p) => p.pathway === result.primaryPathway)?.id,
                            mode: "vc",
                            patientAlias: patientAlias.trim() || "Pengguna Anonim",
                          },
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition-colors"
                    >
                      <Video className="h-4 w-4" />
                      Mulai Video Call (VC)
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 3-Axis Biopsychospiritual Chart + Psychometric Scores */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Radar Chart */}
            <div className="glass-strong rounded-3xl p-6 border border-slate-200/70 print-card">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Profil Tiga Dimensi Biopsikospiritual
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Skala 0–100 menggambarkan intensitas beban/kebutuhan pada tiap dimensi.
              </p>

              <div className="h-64 w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                    <PolarGrid stroke="#cbd5e1" />
                    <PolarAngleAxis dataKey="dimension" tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                    <Radar
                      name="Skor Dimensi"
                      dataKey="skor"
                      stroke="#0d9488"
                      fill="#0d9488"
                      fillOpacity={0.35}
                    />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-2">
                <div className="rounded-xl bg-teal-50 border border-teal-100 p-3 text-center">
                  <div className="text-[11px] font-bold text-teal-800">Biologis</div>
                  <div className="font-display text-xl font-bold text-teal-900">
                    {result.dimensions.biological.score}
                  </div>
                  <div className="text-[11px] text-teal-700">{result.dimensions.biological.label}</div>
                </div>
                <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-3 text-center">
                  <div className="text-[11px] font-bold text-indigo-800">Psikologis</div>
                  <div className="font-display text-xl font-bold text-indigo-900">
                    {result.dimensions.psychological.score}
                  </div>
                  <div className="text-[11px] text-indigo-700">
                    {result.dimensions.psychological.label}
                  </div>
                </div>
                <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 text-center">
                  <div className="text-[11px] font-bold text-amber-800">Spiritual</div>
                  <div className="font-display text-xl font-bold text-amber-900">
                    {result.dimensions.spiritual.score}
                  </div>
                  <div className="text-[11px] text-amber-700">{result.dimensions.spiritual.label}</div>
                </div>
              </div>
            </div>

            {/* Psychometric Scores & Clinical Rationale */}
            <div className="glass-strong rounded-3xl p-6 border border-slate-200/70 space-y-5 print-card">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Rincian Skor Instrumen & Rasional Klinis
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Transparansi aturan forward-chaining, WHO mhGAP, dan kriteria DSM-5.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {result.scores.phq9 && (
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4">
                    <div className="text-xs font-bold text-indigo-800">PHQ-9 (Depresi)</div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-display text-3xl font-bold text-indigo-950">
                        {result.scores.phq9.score}
                      </span>
                      <span className="text-xs text-indigo-700">/ 27 ({result.scores.phq9.severityLabel})</span>
                    </div>
                    <div className="mt-1 text-[11px] text-indigo-800">
                      Item #9 (Risiko Diri):{" "}
                      <strong>
                        {result.scores.phq9.item9Score > 0
                          ? `AKTIF (Skor ${result.scores.phq9.item9Score})`
                          : "Tidak ada (0)"}
                      </strong>
                    </div>
                  </div>
                )}

                {result.scores.gad7 && (
                  <div className="rounded-2xl border border-violet-100 bg-violet-50/70 p-4">
                    <div className="text-xs font-bold text-violet-800">GAD-7 (Kecemasan)</div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-display text-3xl font-bold text-violet-950">
                        {result.scores.gad7.score}
                      </span>
                      <span className="text-xs text-violet-700">/ 21 ({result.scores.gad7.severityLabel})</span>
                    </div>
                    <div className="mt-1 text-[11px] text-violet-800">
                      Rentang klinis: 0–4 Minimal • 5–9 Ringan • 10–14 Sedang • 15–21 Berat
                    </div>
                  </div>
                )}

                {result.scores.dass21 && (
                  <div className="sm:col-span-2 grid grid-cols-3 gap-2.5">
                    {[
                      { label: "DASS Depresi", data: result.scores.dass21.depression },
                      { label: "DASS Kecemasan", data: result.scores.dass21.anxiety },
                      { label: "DASS Stres", data: result.scores.dass21.stress },
                    ].map((d) => (
                      <div
                        key={d.label}
                        className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-3.5"
                      >
                        <div className="text-[11px] font-bold text-indigo-800">{d.label}</div>
                        <div className="font-display text-2xl font-bold text-indigo-950 mt-0.5">
                          {d.data.score}
                        </div>
                        <div className="text-[11px] font-semibold text-indigo-700">
                          {d.data.severityLabel}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Alasan Keputusan Triase
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                  {result.clinicalRationale.map((r) => (
                    <li key={r} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                      <span>{r}</span>
                    </li>
                  ))}
                  {result.dsm5AndMhgapNotes.map((n) => (
                    <li key={n} className="flex items-start gap-2">
                      <FileText className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                      <span className="text-slate-600">{n}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* ── EXPLICIT CONSENT-BASED REFERRAL PANEL ──────────────────── */}
          <div className="glass-strong rounded-3xl p-6 sm:p-8 border border-teal-200/80 space-y-6 no-print">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
                  <UserCheck className="h-4 w-4" />
                  Rujukan Berbasis Persetujuan (Informed Consent)
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                  Ingin Meneruskan Ringkasan Ini ke Tenaga Ahli?
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  Rujukan bersifat opsional dan <strong>hanya berjalan bila Anda menyetujuinya</strong>.
                  Tenaga profesional akan meninjau hasil Anda melalui Panel Profesional.
                </p>
              </div>
            </div>

            {/* Pathway tabs */}
            <div className="flex flex-wrap gap-2">
              {(["dokter_psikiater", "psikolog_konselor", "kolaborasi_spiritual_nakes"] as ReferralPathway[]).map(
                (pw) => {
                  const isRec = pw === result.primaryPathway;
                  const active = selectedPathwayTab === pw;
                  return (
                    <button
                      key={pw}
                      type="button"
                      onClick={() => {
                        setSelectedPathwayTab(pw);
                        const first = practitioners.find((p) => p.pathway === pw);
                        if (first) setSelectedPractitionerId(first.id);
                      }}
                      className={cn(
                        "rounded-xl border px-4 py-2 text-xs font-bold transition-all flex items-center gap-2",
                        active
                          ? "border-teal-600 bg-teal-600 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                      )}
                    >
                      <span>{PATHWAY_CATALOG[pw].title}</span>
                      {isRec && (
                        <span
                          className={cn(
                            "rounded-md px-1.5 py-0.5 text-[10px]",
                            active ? "bg-white/20 text-white" : "bg-teal-100 text-teal-800",
                          )}
                        >
                          Disarankan
                        </span>
                      )}
                    </button>
                  );
                },
              )}
            </div>

            {/* Practitioner cards */}
            <div className="grid gap-3 md:grid-cols-2">
              {filteredPractitioners.map((prac) => {
                const selected = selectedPractitionerId === prac.id;
                return (
                  <button
                    key={prac.id}
                    type="button"
                    onClick={() => setSelectedPractitionerId(prac.id)}
                    className={cn(
                      "rounded-2xl border-2 p-4 text-left transition-all",
                      selected
                        ? "border-teal-600 bg-teal-50/70 shadow-sm"
                        : "border-slate-200 bg-white hover:border-teal-300",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-slate-900">{prac.name}</div>
                        <div className="text-xs text-slate-600">{prac.title}</div>
                      </div>
                      <span className="shrink-0 rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        Terverifikasi
                      </span>
                    </div>
                    <div className="mt-2 text-[11px] text-slate-500">
                      {prac.institution} • {prac.city} • {prac.availableSchedule}
                    </div>
                    {prac.collaborationPartner && (
                      <div className="mt-2 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-medium text-amber-900">
                        Kolaborasi Nakes: {prac.collaborationPartner}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {referralSubmitted ? (
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-sm text-emerald-950">
                      Rujukan Terkirim dengan Persetujuan Anda
                    </h4>
                    <p className="text-xs text-emerald-800 mt-0.5">
                      Ringkasan skrining telah diteruskan ke antrean tinjauan profesional untuk
                      divalidasi. Anda dapat memantau statusnya di halaman Riwayat atau menguji
                      validasinya di Panel Profesional.
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Link
                    to="/panel-profesional"
                    className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    Buka Panel Profesional
                  </Link>
                  <Link
                    to="/riwayat"
                    className="rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
                  >
                    Lihat Riwayat
                  </Link>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 space-y-4">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={referralConsentChecked}
                    onChange={(e) => setReferralConsentChecked(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <strong>Persetujuan Rujukan:</strong> Saya setuju secara sadar untuk membagikan
                    ringkasan hasil skrining biopsikospiritual saya kepada ahli yang saya pilih di
                    atas agar dapat dinilai dan ditindaklanjuti secara profesional.
                  </span>
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={!referralConsentChecked || !selectedPractitionerId || submittingReferral}
                    onClick={handleConfirmReferral}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-bps px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-md disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <HeartHandshake className="h-4 w-4" />
                    {submittingReferral ? "Mengirim Rujukan..." : "Setujui & Kirim Rujukan"}
                  </button>
                  <span className="text-xs text-slate-500">
                    Tidak ingin merujuk sekarang? Hasil tetap aman tersimpan di menu Riwayat.
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* ── RECOMMENDED SELF-CARE (SEFT & CBT) ────────────────────── */}
          {result.recommendedSelfCare.length > 0 && (
            <div className="glass-strong rounded-3xl p-6 sm:p-8 border border-slate-200/70 space-y-4 no-print">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Pendampingan Mandiri yang Disarankan
                  </h3>
                  <p className="text-xs text-slate-500">
                    Disesuaikan dengan profil biopsikospiritual Anda (SEFT, CBT & pemulihan biologis).
                  </p>
                </div>
                <Link
                  to="/terapi"
                  className="text-xs font-bold text-teal-700 hover:underline inline-flex items-center gap-1"
                >
                  Buka Semua Modul <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {result.recommendedSelfCare.map((sc) => (
                  <Link
                    key={sc.id}
                    to="/terapi"
                    className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-teal-300 hover:shadow-sm transition-all flex flex-col justify-between"
                  >
                    <div>
                      <span className="inline-block rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                        {sc.category}
                      </span>
                      <h4 className="mt-2 font-bold text-sm text-slate-900">{sc.title}</h4>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">{sc.description}</p>
                    </div>
                    <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-teal-700">
                      Mulai Latihan <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Clinical Governance Footer Note */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-950 leading-relaxed">
              <strong>Disclaimer Klinis:</strong> Laporan ini dihasilkan oleh sistem bantu keputusan
              BIOPSIKOSPIRITUAL berdasarkan PHQ-9, GAD-7, DASS-21, DSM-5, dan WHO mhGAP v2.0. Laporan
              ini bukan diagnosis klinis final dan wajib diverifikasi oleh tenaga kesehatan jiwa
              berkompeten.
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
