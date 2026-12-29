import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  FileText,
  HeartHandshake,
  MessageCircle,
  PhoneCall,
  Pill,
  Printer,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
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

type ScreenStage = "intro" | "safety" | "questions" | "result";

interface UnifiedQuestionItem {
  uid: string;
  sectionIndex: 2 | 3 | 4;
  sectionLabel: string;
  sectionColor: "teal" | "indigo" | "amber";
  kind: "bio" | "phq9" | "gad7" | "dass21" | "framing" | "spiritual";
  key: string | number;
  prompt: string;
  subtitle?: string;
  isSafetyItem?: boolean;
  options: Array<{ value: string | number; label: string; desc?: string }>;
}

const AGE_GROUPS = ["15–24 tahun", "25–34 tahun", "35–49 tahun", "50+ tahun"];

function TriasePage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stage, setStage] = useState<ScreenStage>("intro");
  const [mode, setMode] = useState<ScreeningMode>("biopsikospiritual_lengkap");
  const [patientAlias, setPatientAlias] = useState("Pengguna Anonim");
  const [ageGroup, setAgeGroup] = useState("15–24 tahun");
  const [showAdvancedSetup, setShowAdvancedSetup] = useState(false);

  // Answers state
  const [redFlags, setRedFlags] = useState<Partial<Record<RedFlagId, boolean>>>({});
  const [bioAnswers, setBioAnswers] = useState<Record<string, number>>({});
  const [phq9Answers, setPhq9Answers] = useState<Record<number, number>>({});
  const [gad7Answers, setGad7Answers] = useState<Record<number, number>>({});
  const [dass21Answers, setDass21Answers] = useState<Record<number, number>>({});
  const [spiritualAnswers, setSpiritualAnswers] = useState<Record<string, number>>({});
  const [framing, setFraming] = useState<HelpSeekingFraming>("campuran");

  // Single-card deck pointer
  const [qIndex, setQIndex] = useState(0);
  const autoAdvanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Result & expandable sections
  const [result, setResult] = useState<TriageOutput | null>(null);
  const [savedAssessmentId, setSavedAssessmentId] = useState<string | null>(null);
  const [practitioners, setPractitioners] = useState<Practitioner[]>([]);
  const [showClinicalDetails, setShowClinicalDetails] = useState(false);
  const [showReferralPanel, setShowReferralPanel] = useState(false);
  const [selectedPathwayTab, setSelectedPathwayTab] = useState<ReferralPathway>("psikolog_konselor");
  const [selectedPractitionerId, setSelectedPractitionerId] = useState<string>("");
  const [referralConsentChecked, setReferralConsentChecked] = useState(false);
  const [referralSubmitted, setReferralSubmitted] = useState(false);
  const [submittingReferral, setSubmittingReferral] = useState(false);

  useEffect(() => {
    getPractitioners().then(setPractitioners);
    return () => {
      if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
    };
  }, []);

  useEffect(() => {
    if (user?.role === "patient" && user.name) {
      setPatientAlias(user.name);
      if (user.ageGroup) setAgeGroup(user.ageGroup);
    }
  }, [user]);

  // Build unified 1-question-at-a-time deck (preserves 100% of clinical instruments!)
  const questionDeck = useMemo<UnifiedQuestionItem[]>(() => {
    const items: UnifiedQuestionItem[] = [];

    // Section 2: Biological & DSM-5
    for (const bq of BIOLOGICAL_QUESTIONS) {
      items.push({
        uid: `bio-${bq.id}`,
        sectionIndex: 2,
        sectionLabel: "Bagian 2/4 • Kondisi Fisik & Tidur",
        sectionColor: "teal",
        kind: "bio",
        key: bq.id,
        prompt: bq.question,
        subtitle: bq.helper || bq.label,
        options: bq.options.map((o) => ({ value: o.value, label: o.label })),
      });
    }

    // Section 3: Psychological (PHQ-9 + GAD-7 default, or DASS-21 if selected in advanced)
    if (mode === "dass21_terpadu") {
      for (const dq of DASS21_QUESTIONS) {
        items.push({
          uid: `dass-${dq.index}`,
          sectionIndex: 3,
          sectionLabel: "Bagian 3/4 • Pikiran & Emosi (DASS-21)",
          sectionColor: "indigo",
          kind: "dass21",
          key: dq.index,
          prompt: dq.text,
          subtitle: "Dalam 1 minggu terakhir, seberapa sesuai pernyataan ini dengan Anda?",
          options: DASS21_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
        });
      }
    } else {
      for (const pq of PHQ9_QUESTIONS) {
        items.push({
          uid: `phq9-${pq.index}`,
          sectionIndex: 3,
          sectionLabel: "Bagian 3/4 • Suasana Hati (PHQ-9)",
          sectionColor: "indigo",
          kind: "phq9",
          key: pq.index,
          prompt: pq.text,
          subtitle: "Dalam 2 minggu terakhir, seberapa sering Anda mengalami ini?",
          isSafetyItem: pq.isRedFlagItem,
          options: PHQ9_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
        });
      }
      for (const gq of GAD7_QUESTIONS) {
        items.push({
          uid: `gad7-${gq.index}`,
          sectionIndex: 3,
          sectionLabel: "Bagian 3/4 • Kecemasan (GAD-7)",
          sectionColor: "indigo",
          kind: "gad7",
          key: gq.index,
          prompt: gq.text,
          subtitle: "Dalam 2 minggu terakhir, seberapa sering Anda terganggu oleh hal ini?",
          options: PHQ9_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
        });
      }
    }

    // Section 4: Framing + Spiritual
    items.push({
      uid: "spi-framing",
      sectionIndex: 4,
      sectionLabel: "Bagian 4/4 • Makna Hidup & Spiritual",
      sectionColor: "amber",
      kind: "framing",
      key: "framing",
      prompt: "Bagaimana Anda paling sering memaknai keluhan yang dirasakan saat ini?",
      subtitle: "Membantu kami menyesuaikan pendekatan pendampingan yang paling nyaman untuk Anda.",
      options: HELP_SEEKING_FRAMING_OPTIONS.map((o) => ({
        value: o.id,
        label: o.title,
        desc: o.desc,
      })),
    });

    for (const sq of SPIRITUAL_QUESTIONS) {
      items.push({
        uid: `spi-${sq.id}`,
        sectionIndex: 4,
        sectionLabel: "Bagian 4/4 • Makna Hidup & Spiritual",
        sectionColor: "amber",
        kind: "spiritual",
        key: sq.id,
        prompt: sq.question,
        subtitle: sq.label,
        options: sq.options.map((o) => ({ value: o.value, label: o.label })),
      });
    }

    return items;
  }, [mode]);

  const activeRedFlags = useMemo(
    () => RED_FLAG_QUESTIONS.filter((q) => redFlags[q.id]),
    [redFlags],
  );
  const hasCriticalFlagNow = activeRedFlags.some((q) => q.severity === "critical");

  const finalizeAssessment = async (
    overrideInput?: Parameters<typeof evaluateBiopsychospiritualTriage>[0],
  ) => {
    const payload = overrideInput ?? {
      mode,
      redFlags,
      bioAnswers,
      phq9Answers: mode === "dass21_terpadu" ? undefined : phq9Answers,
      gad7Answers: mode === "dass21_terpadu" ? undefined : gad7Answers,
      dass21Answers: mode === "dass21_terpadu" ? dass21Answers : undefined,
      spiritualAnswers,
      framing,
    };

    const output = evaluateBiopsychospiritualTriage(payload);
    setResult(output);
    setSelectedPathwayTab(output.primaryPathway);
    setShowClinicalDetails(false);
    setShowReferralPanel(false);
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
    setStage("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getCurrentAnswer = (item: UnifiedQuestionItem): string | number | undefined => {
    switch (item.kind) {
      case "bio":
        return bioAnswers[String(item.key)];
      case "phq9":
        return phq9Answers[Number(item.key)];
      case "gad7":
        return gad7Answers[Number(item.key)];
      case "dass21":
        return dass21Answers[Number(item.key)];
      case "framing":
        return framing;
      case "spiritual":
        return spiritualAnswers[String(item.key)];
    }
  };

  const handleSelectAnswer = (item: UnifiedQuestionItem, val: string | number) => {
    if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);

    let nextBio = bioAnswers;
    let nextPhq9 = phq9Answers;
    let nextGad7 = gad7Answers;
    let nextDass = dass21Answers;
    let nextSpiritual = spiritualAnswers;
    let nextFraming = framing;

    if (item.kind === "bio") {
      nextBio = { ...bioAnswers, [String(item.key)]: Number(val) };
      setBioAnswers(nextBio);
    } else if (item.kind === "phq9") {
      nextPhq9 = { ...phq9Answers, [Number(item.key)]: Number(val) };
      setPhq9Answers(nextPhq9);
    } else if (item.kind === "gad7") {
      nextGad7 = { ...gad7Answers, [Number(item.key)]: Number(val) };
      setGad7Answers(nextGad7);
    } else if (item.kind === "dass21") {
      nextDass = { ...dass21Answers, [Number(item.key)]: Number(val) };
      setDass21Answers(nextDass);
    } else if (item.kind === "framing") {
      nextFraming = val as HelpSeekingFraming;
      setFraming(nextFraming);
    } else if (item.kind === "spiritual") {
      nextSpiritual = { ...spiritualAnswers, [String(item.key)]: Number(val) };
      setSpiritualAnswers(nextSpiritual);
    }

    autoAdvanceTimer.current = setTimeout(() => {
      if (qIndex < questionDeck.length - 1) {
        setQIndex((prev) => prev + 1);
      } else {
        finalizeAssessment({
          mode,
          redFlags,
          bioAnswers: nextBio,
          phq9Answers: mode === "dass21_terpadu" ? undefined : nextPhq9,
          gad7Answers: mode === "dass21_terpadu" ? undefined : nextGad7,
          dass21Answers: mode === "dass21_terpadu" ? nextDass : undefined,
          spiritualAnswers: nextSpiritual,
          framing: nextFraming,
        });
      }
    }, 220);
  };

  const runDemoPreset = async (preset: "crisis" | "spiritual" | "psychologist") => {
    if (preset === "crisis") {
      setPatientAlias("Simulasi Kasus 1 (Darurat)");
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
      setPatientAlias("Simulasi Kasus 2 (Spiritual)");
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
      setPatientAlias("Simulasi Kasus 3 (Psikolog)");
      setMode("biopsikospiritual_lengkap");
      await finalizeAssessment({
        mode: "biopsikospiritual_lengkap",
        redFlags: {},
        bioAnswers: {
          bio_sleep: 2,
          bio_appetite: 1,
          bio_somatic: 1,
          bio_medical_history: 0,
          bio_functioning: 2,
          bio_duration: 1,
        },
        phq9Answers: { 0: 2, 1: 2, 2: 2, 3: 1, 4: 1, 5: 2, 6: 1, 7: 1, 8: 0 },
        gad7Answers: { 0: 2, 1: 2, 2: 2, 3: 2, 4: 1, 5: 1, 6: 1 },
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
    setStage("intro");
    setQIndex(0);
    setRedFlags({});
    setBioAnswers({});
    setPhq9Answers({});
    setGad7Answers({});
    setDass21Answers({});
    setSpiritualAnswers({});
    setFraming("campuran");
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
          "Pengguna menyetujui pengiriman ringkasan skor skrining dan profil biopsikospiritual untuk penilaian tenaga profesional.",
      });
      setReferralSubmitted(true);
    } finally {
      setSubmittingReferral(false);
    }
  };

  const currentItem = questionDeck[qIndex];
  const progressPct = Math.round(((qIndex + 1) / questionDeck.length) * 100);

  const recommendedPrac = useMemo(() => {
    if (!result) return null;
    return (
      practitioners.find((p) => p.id === selectedPractitionerId) ||
      practitioners.find((p) => p.pathway === result.primaryPathway) ||
      practitioners[0] ||
      null
    );
  }, [result, practitioners, selectedPractitionerId]);

  const radarData = result
    ? [
        { dimension: "Biologis", skor: result.dimensions.biological.score, fullMark: 100 },
        { dimension: "Psikologis", skor: result.dimensions.psychological.score, fullMark: 100 },
        { dimension: "Spiritual", skor: result.dimensions.spiritual.score, fullMark: 100 },
      ]
    : [];

  const filteredPractitioners = practitioners.filter((p) => p.pathway === selectedPathwayTab);

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      {/* ═══════════════════ STAGE 0: INTRO (1-KLIK MULAI) ═══════════════════ */}
      {stage === "intro" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="glass-strong rounded-[2rem] p-7 sm:p-10 border border-teal-200/70 space-y-6">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-3.5 py-1 text-xs font-bold text-teal-800">
                <ClipboardCheck className="h-3.5 w-3.5" />
                <span>1 Kuesioner Terpadu • ± 3 Menit</span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900">
                Skrining Kesehatan Jiwa
              </h1>
              <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                Jawab pertanyaan singkat <strong>satu per satu</strong>. Hasilnya membantu memetakan
                penyebab dominan dan mengarahkan Anda ke <strong>Psikolog</strong>,{" "}
                <strong>Ustadz/Pemuka Agama</strong>, atau <strong>Dokter/Psikiater</strong>.
              </p>
            </div>

            {/* Minimal optional profile */}
            <div className="grid gap-3 sm:grid-cols-2 pt-1">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Nama / Inisial (Opsional)
                </label>
                <input
                  type="text"
                  value={patientAlias}
                  onChange={(e) => setPatientAlias(e.target.value)}
                  placeholder="Contoh: A. Wijaya atau Anonim"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/40"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Kelompok Usia</label>
                <select
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
                >
                  {AGE_GROUPS.map((ag) => (
                    <option key={ag} value={ag}>
                      {ag}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setQIndex(0);
                  setStage("safety");
                }}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-bps px-7 py-4 text-base font-bold text-white shadow-lg shadow-teal-700/20 hover:opacity-95 transition-all"
              >
                Mulai Skrining Sekarang
                <ArrowRight className="h-5 w-5" />
              </button>
              <p className="text-center text-[11px] text-slate-500">
                Dengan memulai, Anda memahami ini adalah alat bantu skrining awal (bukan diagnosis
                final). Hasil tetap dinilai profesional & rujukan hanya berjalan atas persetujuan Anda.
              </p>
            </div>
          </div>

          {/* Collapsible Advanced / Tester Presets */}
          <div className="glass rounded-2xl border border-slate-200/80 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowAdvancedSetup((v) => !v)}
              className="w-full flex items-center justify-between px-5 py-3.5 text-xs font-bold text-slate-600 hover:text-slate-900"
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Opsi Lanjutan (Ganti ke DASS-21 / Simulasi Cepat Tester)
              </span>
              <ChevronDown
                className={cn("h-4 w-4 transition-transform", showAdvancedSetup && "rotate-180")}
              />
            </button>

            {showAdvancedSetup && (
              <div className="px-5 pb-5 pt-2 border-t border-slate-200/70 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-700">Instrumen Psikologis:</span>
                  <button
                    type="button"
                    onClick={() => setMode("biopsikospiritual_lengkap")}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-bold border",
                      mode !== "dass21_terpadu"
                        ? "bg-teal-600 text-white border-teal-600"
                        : "bg-white text-slate-600 border-slate-200",
                    )}
                  >
                    PHQ-9 + GAD-7 (Default)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("dass21_terpadu")}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-bold border",
                      mode === "dass21_terpadu"
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white text-slate-600 border-slate-200",
                    )}
                  >
                    DASS-21 (Depresi-Cemas-Stres)
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Simulasi Hasil Instan (Untuk Demo / Pengujian)
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    <button
                      type="button"
                      onClick={() => runDemoPreset("crisis")}
                      className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-left text-xs font-bold text-red-800 hover:bg-red-100"
                    >
                      1. Kasus Berat / Darurat
                    </button>
                    <button
                      type="button"
                      onClick={() => runDemoPreset("spiritual")}
                      className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-left text-xs font-bold text-amber-900 hover:bg-amber-100"
                    >
                      2. Kasus Spiritual / Agama
                    </button>
                    <button
                      type="button"
                      onClick={() => runDemoPreset("psychologist")}
                      className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-left text-xs font-bold text-indigo-900 hover:bg-indigo-100"
                    >
                      3. Kasus Ringan–Sedang (Psikolog)
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* ═══════════════════ STAGE 1: CEK KESELAMATAN CEPAT (mhGAP) ═══════════════════ */}
      {stage === "safety" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-[2rem] p-6 sm:p-9 border border-red-200/70 space-y-6"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-red-700">
              <span className="inline-flex items-center gap-1.5 uppercase tracking-wider">
                <ShieldAlert className="h-4 w-4" />
                Bagian 1/4 • Cek Keselamatan Cepat
              </span>
              <button
                type="button"
                onClick={() => setStage("intro")}
                className="text-slate-400 hover:text-slate-700 font-semibold"
              >
                Batal
              </button>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Apakah Anda mengalami salah satu tanda darurat ini?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Klik kotak di bawah <strong>hanya jika Anda mengalaminya</strong> dalam beberapa hari
              terakhir. Jika tidak ada, langsung tekan tombol <strong>Lanjut</strong>.
            </p>
          </div>

          <div className="space-y-2.5">
            {RED_FLAG_QUESTIONS.map((rf) => {
              const checked = Boolean(redFlags[rf.id]);
              return (
                <button
                  key={rf.id}
                  type="button"
                  onClick={() => setRedFlags((p) => ({ ...p, [rf.id]: !p[rf.id] }))}
                  className={cn(
                    "w-full rounded-2xl border-2 p-4 text-left transition-all flex items-start gap-3.5",
                    checked
                      ? "border-red-500 bg-red-50/90 shadow-sm"
                      : "border-slate-200 bg-white hover:border-red-200",
                  )}
                >
                  <div
                    className={cn(
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors",
                      checked
                        ? "border-red-600 bg-red-600 text-white"
                        : "border-slate-300 bg-white",
                    )}
                  >
                    {checked && <CheckCircle2 className="h-3.5 w-3.5" />}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{rf.title}</div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{rf.question}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {hasCriticalFlagNow && (
            <div className="rounded-2xl bg-red-600 p-5 text-white space-y-3 shadow-lg">
              <div className="flex items-start gap-3">
                <AlertOctagon className="h-6 w-6 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm leading-relaxed">
                  <strong>Keselamatan Anda prioritas utama.</strong> Anda memilih tanda bahaya akut.
                  Hubungi 119 sekarang atau langsung buka halaman rujukan darurat dokter/psikiater.
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href="tel:119"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-red-700"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  Telepon 119
                </a>
                <button
                  type="button"
                  onClick={() => finalizeAssessment()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-red-800 px-4 py-2 text-xs font-bold text-white hover:bg-red-900"
                >
                  Langsung ke Rujukan Darurat →
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStage("intro")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </button>
            <button
              type="button"
              onClick={() => {
                setQIndex(0);
                setStage("questions");
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-bps px-6 py-3 text-sm font-bold text-white shadow-md"
            >
              {activeRedFlags.length === 0 ? "Tidak Ada — Lanjut" : "Lanjut ke Pertanyaan"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* ═══════════════════ STAGE 2: 1 PERTANYAAN PER KARTU (AUTO-LANJUT) ═══════════════════ */}
      {stage === "questions" && currentItem && (
        <div className="space-y-5">
          {/* Clean Progress Header */}
          <div className="glass-strong rounded-2xl p-4 sm:p-5 border border-slate-200/70 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span
                className={cn(
                  "rounded-lg px-2.5 py-1 font-bold",
                  currentItem.sectionColor === "teal"
                    ? "bg-teal-50 text-teal-800"
                    : currentItem.sectionColor === "indigo"
                      ? "bg-indigo-50 text-indigo-800"
                      : "bg-amber-50 text-amber-900",
                )}
              >
                {currentItem.sectionLabel}
              </span>
              <span className="font-bold text-slate-600">
                {qIndex + 1} / {questionDeck.length} ({progressPct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <motion.div
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.25 }}
                className={cn(
                  "h-full rounded-full",
                  currentItem.sectionColor === "teal"
                    ? "bg-teal-600"
                    : currentItem.sectionColor === "indigo"
                      ? "bg-indigo-600"
                      : "bg-amber-500",
                )}
              />
            </div>
          </div>

          {/* Single Focused Question Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentItem.uid}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.18 }}
              className="glass-strong rounded-[2rem] p-6 sm:p-9 border border-slate-200/80 space-y-6"
            >
              <div className="space-y-2">
                {currentItem.subtitle && (
                  <p className="text-xs font-semibold text-slate-500">{currentItem.subtitle}</p>
                )}
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                  {currentItem.prompt}
                </h2>
                {currentItem.isSafetyItem && (
                  <span className="inline-block rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1 text-[11px] font-bold text-rose-800">
                    Butir Keselamatan — Jawab jujur, privasi Anda terjaga
                  </span>
                )}
              </div>

              <div className="space-y-2.5">
                {currentItem.options.map((opt) => {
                  const selected = getCurrentAnswer(currentItem) === opt.value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => handleSelectAnswer(currentItem, opt.value)}
                      className={cn(
                        "w-full rounded-2xl border-2 px-5 py-4 text-left transition-all flex items-center justify-between gap-3",
                        selected
                          ? currentItem.isSafetyItem && Number(opt.value) >= 1
                            ? "border-red-600 bg-red-50 text-red-950"
                            : "border-teal-600 bg-teal-50 text-teal-950 shadow-sm"
                          : "border-slate-200 bg-white text-slate-800 hover:border-teal-300 hover:bg-slate-50/70",
                      )}
                    >
                      <div>
                        <div className="text-sm sm:text-base font-semibold">{opt.label}</div>
                        {opt.desc && <p className="text-xs text-slate-500 mt-0.5">{opt.desc}</p>}
                      </div>
                      <div
                        className={cn(
                          "h-5 w-5 shrink-0 rounded-full border-2 flex items-center justify-center",
                          selected ? "border-teal-600 bg-teal-600 text-white" : "border-slate-300",
                        )}
                      >
                        {selected && <CheckCircle2 className="h-3.5 w-3.5" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    if (qIndex > 0) setQIndex((i) => i - 1);
                    else setStage("safety");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Sebelumnya
                </button>
                <span className="text-[11px] text-slate-400">
                  Klik jawaban untuk lanjut otomatis
                </span>
                <button
                  type="button"
                  onClick={resetAll}
                  className="text-xs font-semibold text-slate-400 hover:text-rose-600"
                >
                  Ulangi
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* ═══════════════════ STAGE 3: HASIL RINGKAS + DETAIL BUKA-TUTUP ═══════════════════ */}
      {stage === "result" && result && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* 1. Emergency Red Flag Banner (only when critical) */}
          {result.hasCriticalRedFlag && (
            <div className="rounded-3xl border-2 border-red-500 bg-red-600 p-6 text-white shadow-xl space-y-3 print-card">
              <div className="flex items-start gap-3">
                <AlertOctagon className="h-7 w-7 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-xl font-bold">
                    Butuh Bantuan Medis Darurat — Anda Tidak Sendirian
                  </h2>
                  <p className="text-xs sm:text-sm text-red-50 mt-1 leading-relaxed">
                    Terdeteksi tanda bahaya:{" "}
                    <strong>{result.redFlagsTriggered.map((r) => r.title).join("; ")}</strong>.
                    Hubungi 119 atau minta keluarga menemani Anda ke IGD/psikiater sekarang.
                  </p>
                </div>
              </div>
              <a
                href="tel:119"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-red-700"
              >
                <PhoneCall className="h-4 w-4" />
                Hubungi Darurat 119 / Sejiwa (ext 8)
              </a>
            </div>
          )}

          {/* 2. KARTU RINGKASAN UTAMA (Paling Mudah Dipahami dalam 3 Detik) */}
          {(() => {
            const st = getUrgencyStyles(result.urgency);
            const primaryInfo = PATHWAY_CATALOG[result.primaryPathway];
            return (
              <div
                className={cn(
                  "rounded-[2rem] border-2 p-6 sm:p-8 shadow-lg space-y-6 print-card",
                  st.border,
                  st.bg,
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={cn("rounded-xl px-3.5 py-1.5 text-xs font-bold uppercase", st.badge)}>
                    {result.urgencyLabel}
                  </span>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 no-print"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Skrining Ulang
                  </button>
                </div>

                {/* Penyebab Dominan + Pendekatan */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl bg-white p-5 border border-slate-200/80 space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                      Faktor Pemicu Dominan
                    </span>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      {result.dominantFactor.title}
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {result.dominantFactor.summary}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white p-5 border border-slate-200/80 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                        Pendekatan Pengobatan
                      </span>
                      {result.dominantFactor.medicationConsideration && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                          <Pill className="h-3 w-3" /> Evaluasi Obat
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      {primaryInfo.title}
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {result.dominantFactor.treatmentApproachDetail}
                    </p>
                  </div>
                </div>

                {/* 3. AKSI LANGSUNG: CHAT & VIDEO CALL */}
                <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4 no-print">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-teal-700">
                        Langkah Selanjutnya — Mulai Konsultasi
                      </div>
                      <div className="text-base font-bold text-slate-900 mt-0.5">
                        {recommendedPrac ? recommendedPrac.name : primaryInfo.title}
                      </div>
                      {recommendedPrac && (
                        <div className="text-xs text-slate-500">{recommendedPrac.title}</div>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        navigate({
                          to: "/konsultasi",
                          search: {
                            practitionerId: recommendedPrac?.id,
                            mode: "chat",
                            patientAlias: patientAlias.trim() || "Pengguna Anonim",
                          },
                        })
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-600 px-5 py-3.5 text-sm font-bold text-white shadow-md hover:bg-teal-700 transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Mulai Chat Sekarang
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        navigate({
                          to: "/konsultasi",
                          search: {
                            practitionerId: recommendedPrac?.id,
                            mode: "vc",
                            patientAlias: patientAlias.trim() || "Pengguna Anonim",
                          },
                        })
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-md hover:bg-indigo-700 transition-colors"
                    >
                      <Video className="h-4 w-4" />
                      Mulai Video Call (VC)
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                    <Link
                      to="/terapi"
                      className="inline-flex items-center gap-1.5 font-bold text-amber-800 hover:underline"
                    >
                      <Sparkles className="h-4 w-4 text-amber-600" />
                      Atau coba Latihan Mandiri SEFT & CBT dulu →
                    </Link>
                    <Link to="/riwayat" className="font-semibold text-slate-500 hover:text-teal-700">
                      Tersimpan di Riwayat
                    </Link>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* EXPANDABLE 1: DETAIL SKOR KLINIS & GRAFIK 3 DIMENSI */}
          <div className="glass-strong rounded-3xl border border-slate-200/80 overflow-hidden print-card">
            <button
              type="button"
              onClick={() => setShowClinicalDetails((v) => !v)}
              className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-slate-50/50 transition-colors no-print"
            >
              <div className="flex items-center gap-2.5">
                <Activity className="h-5 w-5 text-teal-600" />
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    Lihat Detail Skor Klinis & Grafik 3 Dimensi
                  </div>
                  <div className="text-xs text-slate-500">
                    Radar Biopsikospiritual, PHQ-9/GAD-7/DASS-21, dan alasan triase WHO mhGAP
                  </div>
                </div>
              </div>
              <ChevronDown
                className={cn(
                  "h-5 w-5 text-slate-400 transition-transform",
                  showClinicalDetails && "rotate-180",
                )}
              />
            </button>

            {showClinicalDetails && (
              <div className="px-6 pb-6 pt-2 border-t border-slate-200/70 space-y-5">
                <div className="grid gap-5 md:grid-cols-2 items-center">
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                        <PolarGrid stroke="#cbd5e1" />
                        <PolarAngleAxis dataKey="dimension" tick={{ fill: "#334155", fontSize: 12 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                        <Radar
                          name="Skor"
                          dataKey="skor"
                          stroke="#0d9488"
                          fill="#0d9488"
                          fillOpacity={0.35}
                        />
                        <Tooltip />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl bg-teal-50 p-3">
                        <div className="text-[11px] font-bold text-teal-800">Biologis</div>
                        <div className="font-display text-xl font-bold text-teal-950">
                          {result.dimensions.biological.score}
                        </div>
                      </div>
                      <div className="rounded-xl bg-indigo-50 p-3">
                        <div className="text-[11px] font-bold text-indigo-800">Psikologis</div>
                        <div className="font-display text-xl font-bold text-indigo-950">
                          {result.dimensions.psychological.score}
                        </div>
                      </div>
                      <div className="rounded-xl bg-amber-50 p-3">
                        <div className="text-[11px] font-bold text-amber-800">Spiritual</div>
                        <div className="font-display text-xl font-bold text-amber-950">
                          {result.dimensions.spiritual.score}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs font-semibold">
                      {result.scores.phq9 && (
                        <span className="rounded-lg bg-indigo-50 border border-indigo-100 px-3 py-1.5 text-indigo-900">
                          PHQ-9: {result.scores.phq9.score}/27 ({result.scores.phq9.severityLabel})
                        </span>
                      )}
                      {result.scores.gad7 && (
                        <span className="rounded-lg bg-violet-50 border border-violet-100 px-3 py-1.5 text-violet-900">
                          GAD-7: {result.scores.gad7.score}/21 ({result.scores.gad7.severityLabel})
                        </span>
                      )}
                      {result.scores.dass21 && (
                        <span className="rounded-lg bg-indigo-50 border border-indigo-100 px-3 py-1.5 text-indigo-900">
                          DASS-21: D={result.scores.dass21.depression.score}, A=
                          {result.scores.dass21.anxiety.score}, S={result.scores.dass21.stress.score}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Alasan Keputusan Triase (WHO mhGAP & DSM-5)
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {result.clinicalRationale.map((r) => (
                      <li key={r} className="flex items-start gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                    {result.dsm5AndMhgapNotes.map((n) => (
                      <li key={n} className="flex items-start gap-2">
                        <FileText className="h-3.5 w-3.5 text-indigo-600 shrink-0 mt-0.5" />
                        <span>{n}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 no-print"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Cetak Ringkasan Klinis
                </button>
              </div>
            )}
          </div>

          {/* EXPANDABLE 2: KIRIM RUJUKAN RESMI BERBASIS PERSETUJUAN */}
          <div className="glass-strong rounded-3xl border border-slate-200/80 overflow-hidden no-print">
            <button
              type="button"
              onClick={() => setShowReferralPanel((v) => !v)}
              className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-slate-50/50 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <UserCheck className="h-5 w-5 text-indigo-600" />
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    Kirim Rujukan Resmi ke Panel Tenaga Kesehatan (Dengan Persetujuan)
                  </div>
                  <div className="text-xs text-slate-500">
                    Pilih ahli & setujui pengiriman data agar hasil dinilai secara profesional
                  </div>
                </div>
              </div>
              <ChevronDown
                className={cn(
                  "h-5 w-5 text-slate-400 transition-transform",
                  showReferralPanel && "rotate-180",
                )}
              />
            </button>

            {showReferralPanel && (
              <div className="px-6 pb-6 pt-3 border-t border-slate-200/70 space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      "dokter_psikiater",
                      "psikolog_konselor",
                      "kolaborasi_spiritual_nakes",
                    ] as ReferralPathway[]
                  ).map((pw) => (
                    <button
                      key={pw}
                      type="button"
                      onClick={() => {
                        setSelectedPathwayTab(pw);
                        const first = practitioners.find((p) => p.pathway === pw);
                        if (first) setSelectedPractitionerId(first.id);
                      }}
                      className={cn(
                        "rounded-xl border px-3 py-1.5 text-xs font-bold",
                        selectedPathwayTab === pw
                          ? "border-teal-600 bg-teal-600 text-white"
                          : "border-slate-200 bg-white text-slate-700",
                      )}
                    >
                      {PATHWAY_CATALOG[pw].title}
                    </button>
                  ))}
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {filteredPractitioners.map((prac) => (
                    <button
                      key={prac.id}
                      type="button"
                      onClick={() => setSelectedPractitionerId(prac.id)}
                      className={cn(
                        "rounded-xl border-2 p-3.5 text-left transition-all",
                        selectedPractitionerId === prac.id
                          ? "border-teal-600 bg-teal-50/70"
                          : "border-slate-200 bg-white",
                      )}
                    >
                      <div className="text-xs font-bold text-slate-900">{prac.name}</div>
                      <div className="text-[11px] text-slate-500">{prac.title}</div>
                    </button>
                  ))}
                </div>

                {referralSubmitted ? (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between gap-3 text-xs font-bold text-emerald-900">
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Rujukan resmi terkirim dengan persetujuan Anda!
                    </span>
                    <Link
                      to="/panel-profesional"
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-white"
                    >
                      Lihat Panel Nakes
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3 rounded-xl bg-slate-50 border border-slate-200 p-4">
                    <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={referralConsentChecked}
                        onChange={(e) => setReferralConsentChecked(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded accent-teal-600"
                      />
                      <span>
                        Saya <strong>setuju</strong> membagikan ringkasan hasil skrining ini kepada
                        ahli terpilih untuk dinilai secara profesional.
                      </span>
                    </label>
                    <button
                      type="button"
                      disabled={!referralConsentChecked || submittingReferral}
                      onClick={handleConfirmReferral}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-bps px-5 py-2.5 text-xs font-bold text-white disabled:opacity-40"
                    >
                      <HeartHandshake className="h-4 w-4" />
                      {submittingReferral ? "Mengirim..." : "Setujui & Kirim Rujukan"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Brief Clinical Notice */}
          <div className="flex items-start gap-2.5 px-2 text-[11px] text-slate-500">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <p>
              Hasil skrining ini adalah alat bantu keputusan (PHQ-9, GAD-7, DASS-21, WHO mhGAP) dan
              bukan pengganti diagnosis medis final.
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
