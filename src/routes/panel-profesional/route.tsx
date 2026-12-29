import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  AlertOctagon,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  History,
  LogIn,
  MessageCircle,
  Pill,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserCheck,
  Users,
  Video,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  getAssessments,
  getConsultationMessages,
  getReferrals,
  getTherapySessions,
  getTreatmentPlans,
  saveTreatmentPlan,
  submitProfessionalReview,
  type ConsultationMessage,
  type StoredAssessment,
  type StoredReferral,
  type StoredTherapySession,
  type TreatmentPlanRecord,
} from "@/lib/storage";
import { getUrgencyStyles, PATHWAY_CATALOG } from "@/lib/clinical/triageEngine";
import { DEMO_ACCOUNTS, useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/panel-profesional")({
  component: PanelProfesionalPage,
});

const URGENCY_RANK = {
  darurat: 0,
  prioritas_tinggi: 1,
  sedang: 2,
  ringan_mandiri: 3,
} as const;

function PanelProfesionalPage() {
  const navigate = useNavigate();
  const { user, isProfessional, loginAsDemo } = useAuth();

  const [activeTab, setActiveTab] = useState<"queue" | "handled">("handled");
  const [assessments, setAssessments] = useState<StoredAssessment[]>([]);
  const [referrals, setReferrals] = useState<StoredReferral[]>([]);
  const [messages, setMessages] = useState<ConsultationMessage[]>([]);
  const [plans, setPlans] = useState<TreatmentPlanRecord[]>([]);
  const [therapySessions, setTherapySessions] = useState<StoredTherapySession[]>([]);

  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string | null>(null);
  const [selectedPatientAlias, setSelectedPatientAlias] = useState<string | null>(null);

  // Review & Treatment Plan form state
  const [reviewNote, setReviewNote] = useState("");
  const [workingImpression, setWorkingImpression] = useState("");
  const [treatmentApproach, setTreatmentApproach] = useState("");
  const [medicationPlan, setMedicationPlan] = useState("");
  const [psychospiritualPlan, setPsychospiritualPlan] = useState("");
  const [followUpSchedule, setFollowUpSchedule] = useState("Kontrol ulang dalam 7–14 hari");
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const activePractitionerId = user?.practitionerId || "prac-psikiater-1";
  const activeReviewerName = isProfessional && user ? user.name : "dr. Ratna Kusumawati, Sp.KJ";
  const activeProfRole: "psychiatrist" | "psychologist" | "spiritual_counselor" =
    user?.role === "psychologist"
      ? "psychologist"
      : user?.role === "spiritual_counselor"
        ? "spiritual_counselor"
        : "psychiatrist";

  const loadData = async () => {
    const [asmList, refList, msgList, planList, thList] = await Promise.all([
      getAssessments(),
      getReferrals(),
      getConsultationMessages(),
      getTreatmentPlans(),
      getTherapySessions(),
    ]);
    const sorted = [...asmList].sort(
      (a, b) => URGENCY_RANK[a.result.urgency] - URGENCY_RANK[b.result.urgency],
    );
    setAssessments(sorted);
    setReferrals(refList);
    setMessages(msgList);
    setPlans(planList);
    setTherapySessions(thList);

    if (!selectedAssessmentId && sorted.length > 0) {
      setSelectedAssessmentId(sorted[0].id);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Build unique patients ever handled by THIS practitioner (via referrals, assessments, messages, or plans)
  const myHandledPatients = useMemo(() => {
    const map = new Map<
      string,
      {
        patientAlias: string;
        assessments: StoredAssessment[];
        referrals: StoredReferral[];
        messages: ConsultationMessage[];
        plans: TreatmentPlanRecord[];
        therapy: StoredTherapySession[];
      }
    >();

    const register = (alias: string) => {
      if (!map.has(alias)) {
        map.set(alias, {
          patientAlias: alias,
          assessments: [],
          referrals: [],
          messages: [],
          plans: [],
          therapy: [],
        });
      }
      return map.get(alias)!;
    };

    referrals
      .filter((r) => r.practitionerId === activePractitionerId)
      .forEach((r) => register(r.patientAlias));

    assessments
      .filter(
        (a) =>
          a.assignedPractitionerId === activePractitionerId ||
          a.reviewedBy === activeReviewerName,
      )
      .forEach((a) => register(a.patientAlias));

    messages
      .filter((m) => m.practitionerId === activePractitionerId)
      .forEach((m) => register(m.patientAlias));

    plans
      .filter((p) => p.practitionerId === activePractitionerId)
      .forEach((p) => register(p.patientAlias));

    // Populate full patient timeline for every handled patient
    for (const [alias, bucket] of map.entries()) {
      bucket.assessments = assessments.filter((a) => a.patientAlias === alias);
      bucket.referrals = referrals.filter((r) => r.patientAlias === alias);
      bucket.messages = messages.filter(
        (m) => m.patientAlias === alias && m.practitionerId === activePractitionerId,
      );
      bucket.plans = plans.filter((p) => p.patientAlias === alias);
      bucket.therapy = therapySessions.filter((t) => t.patientAlias === alias);
    }

    return Array.from(map.values());
  }, [
    activePractitionerId,
    activeReviewerName,
    assessments,
    referrals,
    messages,
    plans,
    therapySessions,
  ]);

  useEffect(() => {
    if (
      myHandledPatients.length > 0 &&
      (!selectedPatientAlias ||
        !myHandledPatients.some((p) => p.patientAlias === selectedPatientAlias))
    ) {
      setSelectedPatientAlias(myHandledPatients[0].patientAlias);
    }
  }, [myHandledPatients, selectedPatientAlias]);

  const activePatientRecord = useMemo(
    () => myHandledPatients.find((p) => p.patientAlias === selectedPatientAlias) ?? null,
    [myHandledPatients, selectedPatientAlias],
  );

  const selectedAssessment = useMemo(
    () => assessments.find((a) => a.id === selectedAssessmentId) ?? assessments[0] ?? null,
    [assessments, selectedAssessmentId],
  );

  const linkedReferral = useMemo(
    () =>
      selectedAssessment
        ? referrals.find((r) => r.assessmentId === selectedAssessment.id)
        : undefined,
    [referrals, selectedAssessment],
  );

  const stats = useMemo(() => {
    return {
      myPatients: myHandledPatients.length,
      darurat: assessments.filter((a) => a.result.urgency === "darurat").length,
      pending: assessments.filter((a) => a.clinicalStatus === "pending_review").length,
      plansCount: plans.filter((p) => p.practitionerId === activePractitionerId).length,
    };
  }, [myHandledPatients, assessments, plans, activePractitionerId]);

  const chartData = useMemo(
    () => [
      { name: "Darurat", jumlah: assessments.filter((a) => a.result.urgency === "darurat").length },
      {
        name: "Prioritas",
        jumlah: assessments.filter((a) => a.result.urgency === "prioritas_tinggi").length,
      },
      { name: "Sedang", jumlah: assessments.filter((a) => a.result.urgency === "sedang").length },
      {
        name: "Ringan",
        jumlah: assessments.filter((a) => a.result.urgency === "ringan_mandiri").length,
      },
    ],
    [assessments],
  );

  const handleReviewAction = async (action: "approve" | "escalate") => {
    if (!selectedAssessment) return;
    setSaving(true);
    try {
      const defaultNote =
        action === "escalate"
          ? "Eskalasi prioritas medis ke Psikiater / IGD sesuai protokol WHO mhGAP."
          : "Hasil skrining telah divalidasi secara klinis dan masuk daftar pasien aktif saya.";

      await submitProfessionalReview({
        assessmentId: selectedAssessment.id,
        referralId: linkedReferral?.id,
        reviewerName: activeReviewerName,
        practitionerId: activePractitionerId,
        clinicalStatus: action === "escalate" ? "escalated" : "reviewed",
        referralStatus: action === "escalate" ? "eskalasi_medis" : "disetujui_profesional",
        note: reviewNote.trim() || defaultNote,
      });
      setReviewNote("");
      setSavedToast("Validasi klinis disimpan & pasien ditambahkan ke Riwayat Pasien Anda.");
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTreatmentPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePatientRecord || !workingImpression.trim()) return;
    setSaving(true);
    try {
      const latestAsm = activePatientRecord.assessments[0];
      await saveTreatmentPlan({
        assessmentId: latestAsm?.id || "manual-plan",
        patientAlias: activePatientRecord.patientAlias,
        practitionerId: activePractitionerId,
        practitionerName: activeReviewerName,
        practitionerRole: activeProfRole,
        workingImpression: workingImpression.trim(),
        treatmentApproach:
          treatmentApproach.trim() ||
          (activeProfRole === "psychiatrist"
            ? "Evaluasi Medis & Pertimbangan Farmakoterapi + Psikoterapi"
            : activeProfRole === "spiritual_counselor"
              ? "Pendampingan Psikospiritual SEFT + Kolaborasi Nakes"
              : "Psikoterapi CBT Terstruktur"),
        medicationPlan: activeProfRole === "psychiatrist" ? medicationPlan.trim() || undefined : undefined,
        psychospiritualPlan: psychospiritualPlan.trim() || undefined,
        followUpSchedule: followUpSchedule.trim() || undefined,
      });
      setWorkingImpression("");
      setTreatmentApproach("");
      setMedicationPlan("");
      setPsychospiritualPlan("");
      setSavedToast("Rencana terapi & catatan klinis tersimpan ke rekam pasien.");
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Role Banner if not logged in as Nakes/Ustadz */}
      {!isProfessional && (
        <div className="rounded-3xl border-2 border-indigo-200 bg-indigo-50/90 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-800">
              Mode Pratinjau Panel Tenaga Kesehatan / Ustadz
            </div>
            <p className="text-xs sm:text-sm text-indigo-950">
              Untuk melihat riwayat pasien sesuai akun profesi masing-masing, silakan masuk sebagai{" "}
              <strong>Dokter/Psikiater</strong>, <strong>Psikolog</strong>, atau{" "}
              <strong>Ustadz/Konselor Spiritual</strong>:
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            {DEMO_ACCOUNTS.filter((a) => a.role !== "patient").map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => loginAsDemo(acc.id)}
                className="rounded-xl bg-white border border-indigo-200 px-3 py-2 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
              >
                Masuk: {acc.role === "psychiatrist" ? "Psikiater" : acc.role === "psychologist" ? "Psikolog" : "Ustadz"}
              </button>
            ))}
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
            >
              <LogIn className="h-3.5 w-3.5" />
              Halaman Login
            </Link>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="glass-strong rounded-3xl p-6 sm:p-8 border border-indigo-200/70 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 border border-indigo-200 px-3.5 py-1 text-xs font-bold text-indigo-800">
              <Stethoscope className="h-3.5 w-3.5" />
              <span>
                {isProfessional && user ? user.roleLabel : "Panel Tenaga Kesehatan & Ustadz"}
              </span>
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {activeReviewerName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Kelola riwayat pasien yang pernah ditangani, tinjau hasil skrining biopsikospiritual,
              lanjutkan Chat/VC, dan catat rencana terapi atau evaluasi obat.
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex gap-2 p-1.5 rounded-2xl bg-slate-100 border border-slate-200 self-start">
            <button
              type="button"
              onClick={() => setActiveTab("handled")}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all",
                activeTab === "handled"
                  ? "bg-teal-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900",
              )}
            >
              <Users className="h-4 w-4" />
              Riwayat Pasien Saya ({stats.myPatients})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("queue")}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all",
                activeTab === "queue"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900",
              )}
            >
              <ClipboardList className="h-4 w-4" />
              Antrean Rujukan ({assessments.length})
            </button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Pasien Pernah Ditangani", value: stats.myPatients, color: "text-teal-700" },
            { label: "Kasus Darurat / Red Flag", value: stats.darurat, color: "text-red-600" },
            { label: "Menunggu Validasi Baru", value: stats.pending, color: "text-amber-700" },
            { label: "Rencana Terapi Tercatat", value: stats.plansCount, color: "text-indigo-700" },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl bg-white/90 border border-slate-200/80 p-4">
              <div className="text-xs font-semibold text-slate-500">{k.label}</div>
              <div className={cn("mt-1 font-display text-3xl font-bold", k.color)}>{k.value}</div>
            </div>
          ))}
        </div>

        {savedToast && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {savedToast}
            </span>
            <button
              type="button"
              onClick={() => setSavedToast(null)}
              className="text-emerald-700 underline"
            >
              Tutup
            </button>
          </div>
        )}
      </div>

      {/* ═══════════════════ TAB 1: RIWAYAT PASIEN YANG PERNAH DITANGANI ═══════════════════ */}
      {activeTab === "handled" && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Patient list */}
          <div className="lg:col-span-4 glass-strong rounded-3xl p-5 border border-slate-200/70 space-y-3 h-fit">
            <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <History className="h-4 w-4 text-teal-600" />
              Daftar Pasien Ditangani
            </h2>
            {myHandledPatients.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-xs text-slate-500">
                Belum ada pasien yang tercatat di bawah akun ini. Validasi kasus dari tab{" "}
                <strong>Antrean Rujukan</strong> untuk mulai menangani pasien.
              </div>
            ) : (
              <div className="space-y-2.5">
                {myHandledPatients.map((pat) => {
                  const latest = pat.assessments[0];
                  const selected = activePatientRecord?.patientAlias === pat.patientAlias;
                  return (
                    <button
                      key={pat.patientAlias}
                      type="button"
                      onClick={() => setSelectedPatientAlias(pat.patientAlias)}
                      className={cn(
                        "w-full rounded-2xl border-2 p-4 text-left transition-all space-y-1.5",
                        selected
                          ? "border-teal-600 bg-teal-50/70 shadow-sm"
                          : "border-slate-200 bg-white hover:border-teal-300",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900">{pat.patientAlias}</span>
                        {latest && (
                          <span
                            className={cn(
                              "rounded-md px-2 py-0.5 text-[10px] font-bold uppercase",
                              getUrgencyStyles(latest.result.urgency).badge,
                            )}
                          >
                            {latest.result.urgency.replace("_", " ")}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {pat.assessments.length} skrining • {pat.messages.length} pesan/VC •{" "}
                        {pat.plans.length} rencana terapi
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Patient Full Clinical Timeline */}
          <div className="lg:col-span-8 space-y-6">
            {activePatientRecord ? (
              <>
                <div className="glass-strong rounded-3xl p-6 sm:p-8 border border-slate-200/70 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                        Rekam Riwayat Pasien Terpadu
                      </span>
                      <h2 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                        {activePatientRecord.patientAlias}
                      </h2>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          navigate({
                            to: "/konsultasi",
                            search: {
                              practitionerId: activePractitionerId,
                              mode: "chat",
                              patientAlias: activePatientRecord.patientAlias,
                            },
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Buka Chat
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigate({
                            to: "/konsultasi",
                            search: {
                              practitionerId: activePractitionerId,
                              mode: "vc",
                              patientAlias: activePatientRecord.patientAlias,
                            },
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                      >
                        <Video className="h-3.5 w-3.5" />
                        Mulai VC
                      </button>
                    </div>
                  </div>

                  {/* Screening History Timeline */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Riwayat Skrining Biopsikospiritual ({activePatientRecord.assessments.length})
                    </h3>
                    {activePatientRecord.assessments.map((asm) => (
                      <div
                        key={asm.id}
                        className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            {new Date(asm.createdAt).toLocaleString("id-ID")} • {asm.id}
                          </span>
                          <span
                            className={cn(
                              "rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase",
                              getUrgencyStyles(asm.result.urgency).badge,
                            )}
                          >
                            {asm.result.urgencyLabel}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                          <span className="rounded-lg bg-teal-50 text-teal-800 px-2.5 py-1">
                            Biologis: {asm.result.dimensions.biological.score}
                          </span>
                          <span className="rounded-lg bg-indigo-50 text-indigo-800 px-2.5 py-1">
                            Psikologis: {asm.result.dimensions.psychological.score}
                          </span>
                          <span className="rounded-lg bg-amber-50 text-amber-800 px-2.5 py-1">
                            Spiritual: {asm.result.dimensions.spiritual.score}
                          </span>
                          {asm.result.scores.phq9 && (
                            <span className="rounded-lg bg-slate-100 text-slate-800 px-2.5 py-1">
                              PHQ-9: {asm.result.scores.phq9.score}/27 (Item #9:{" "}
                              {asm.result.scores.phq9.item9Score})
                            </span>
                          )}
                          {asm.result.scores.gad7 && (
                            <span className="rounded-lg bg-slate-100 text-slate-800 px-2.5 py-1">
                              GAD-7: {asm.result.scores.gad7.score}/21
                            </span>
                          )}
                        </div>
                        {asm.result.dominantFactor && (
                          <p className="text-xs text-slate-600">
                            <strong>Faktor Dominan:</strong> {asm.result.dominantFactor.title} —{" "}
                            {asm.result.dominantFactor.treatmentApproachTitle}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Treatment Plans / Prescriptions History */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Riwayat Rencana Terapi & Evaluasi Obat ({activePatientRecord.plans.length})
                    </h3>
                    {activePatientRecord.plans.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        Belum ada rencana terapi tertulis untuk pasien ini.
                      </p>
                    ) : (
                      activePatientRecord.plans.map((pl) => (
                        <div
                          key={pl.id}
                          className="rounded-2xl border border-teal-200 bg-teal-50/60 p-4 space-y-1.5 text-xs"
                        >
                          <div className="flex items-center justify-between font-bold text-teal-950">
                            <span>{pl.practitionerName}</span>
                            <span className="text-[11px] font-normal text-teal-700">
                              {new Date(pl.createdAt).toLocaleString("id-ID")}
                            </span>
                          </div>
                          <div>
                            <strong>Kesan Klinis:</strong> {pl.workingImpression}
                          </div>
                          <div>
                            <strong>Pendekatan:</strong> {pl.treatmentApproach}
                          </div>
                          {pl.medicationPlan && (
                            <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-rose-950">
                              <strong className="inline-flex items-center gap-1">
                                <Pill className="h-3.5 w-3.5" /> Rencana Terapi Obat / Resep Dokter:
                              </strong>{" "}
                              {pl.medicationPlan}
                            </div>
                          )}
                          {pl.psychospiritualPlan && (
                            <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-amber-950">
                              <strong className="inline-flex items-center gap-1">
                                <Sparkles className="h-3.5 w-3.5" /> Rencana SEFT / CBT / Spiritual:
                              </strong>{" "}
                              {pl.psychospiritualPlan}
                            </div>
                          )}
                          {pl.followUpSchedule && (
                            <div className="text-teal-800">
                              <strong>Jadwal Kontrol:</strong> {pl.followUpSchedule}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  {/* SEFT / CBT Self-care progress */}
                  {activePatientRecord.therapy.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Perkembangan Latihan Mandiri Pasien (SEFT / CBT)
                      </h3>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {activePatientRecord.therapy.map((th) => (
                          <div
                            key={th.id}
                            className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 text-xs"
                          >
                            <div className="flex justify-between font-bold text-amber-950">
                              <span>{th.modality}</span>
                              <span className="text-emerald-700">
                                SUDS: {th.sudsBefore} → {th.sudsAfter}
                              </span>
                            </div>
                            <div className="text-slate-700 mt-0.5">{th.exerciseTitle}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Chat / VC Recent Logs */}
                  {activePatientRecord.messages.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Catatan Terakhir Chat & Video Call ({activePatientRecord.messages.length})
                      </h3>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto">
                        {activePatientRecord.messages.slice(-4).map((m) => (
                          <div
                            key={m.id}
                            className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-700"
                          >
                            <strong className="text-slate-900">{m.senderName}:</strong> {m.text}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Add New Treatment Plan / Prescription Form */}
                <form
                  onSubmit={handleSaveTreatmentPlan}
                  className="glass-strong rounded-3xl p-6 sm:p-8 border border-indigo-200/70 space-y-4"
                >
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Tambah Catatan Evaluasi & Rencana Pengobatan Baru
                    </h3>
                    <p className="text-xs text-slate-500">
                      {activeProfRole === "psychiatrist"
                        ? "Sebagai Dokter/Psikiater, Anda dapat mencatat kesan klinis serta rencana terapi obat/farmakoterapi."
                        : activeProfRole === "spiritual_counselor"
                          ? "Sebagai Ustadz/Konselor Spiritual, catat rencana bimbingan psikospiritual SEFT & koordinasi nakes (resep obat hanya wewenang dokter)."
                          : "Sebagai Psikolog Klinis, catat formulasi psikologis & rencana sesi CBT."}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Kesan Klinis / Diagnosis Kerja
                      </label>
                      <input
                        type="text"
                        required
                        value={workingImpression}
                        onChange={(e) => setWorkingImpression(e.target.value)}
                        placeholder="Contoh: Kecemasan sedang dengan distres spiritual..."
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Pendekatan Penanganan Utama
                      </label>
                      <input
                        type="text"
                        value={treatmentApproach}
                        onChange={(e) => setTreatmentApproach(e.target.value)}
                        placeholder="Contoh: Psikoterapi CBT + SEFT / Evaluasi Farmakoterapi"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  {activeProfRole === "psychiatrist" && (
                    <div>
                      <label className="block text-xs font-bold text-rose-800 mb-1">
                        Rencana Farmakoterapi / Resep Obat (Khusus Dokter / Psikiater)
                      </label>
                      <textarea
                        rows={2}
                        value={medicationPlan}
                        onChange={(e) => setMedicationPlan(e.target.value)}
                        placeholder="Tulis indikasi evaluasi obat, dosis rencana, edukasi efek samping, dan jadwal kontrol..."
                        className="w-full rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Rencana Pendampingan SEFT / CBT / Keluarga
                      </label>
                      <input
                        type="text"
                        value={psychospiritualPlan}
                        onChange={(e) => setPsychospiritualPlan(e.target.value)}
                        placeholder="Contoh: Latihan SEFT 1x/hari + Jurnal Syukur..."
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Jadwal Kontrol / Follow-Up
                      </label>
                      <input
                        type="text"
                        value={followUpSchedule}
                        onChange={(e) => setFollowUpSchedule(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-bps px-6 py-3 text-sm font-bold text-white shadow-md disabled:opacity-50"
                  >
                    <FileCheck2 className="h-4 w-4" />
                    Simpan ke Riwayat Pasien
                  </button>
                </form>
              </>
            ) : (
              <div className="glass-strong rounded-3xl p-10 text-center text-sm text-slate-500">
                Pilih pasien di sebelah kiri untuk membuka riwayat penanganannya.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════ TAB 2: ANTREAN RUJUKAN MASUK ═══════════════════ */}
      {activeTab === "queue" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <div className="glass-strong rounded-3xl p-5 border border-slate-200/70 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Antrean Prioritas Triase
                </h2>
                <span className="text-[11px] font-semibold text-slate-500">Urut Urgensi mhGAP</span>
              </div>
              <div className="space-y-2.5">
                {assessments.map((asm) => {
                  const st = getUrgencyStyles(asm.result.urgency);
                  const isSelected = selectedAssessment?.id === asm.id;
                  const ref = referrals.find((r) => r.assessmentId === asm.id);
                  return (
                    <button
                      key={asm.id}
                      type="button"
                      onClick={() => setSelectedAssessmentId(asm.id)}
                      className={cn(
                        "w-full rounded-2xl border-2 p-4 text-left transition-all space-y-2",
                        isSelected
                          ? "border-teal-600 bg-teal-50/50 shadow-sm"
                          : "border-slate-200 bg-white hover:border-slate-300",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase",
                            st.badge,
                          )}
                        >
                          {asm.result.urgency.replace("_", " ")}
                        </span>
                        <span className="text-[10px] font-bold text-slate-600">
                          {asm.clinicalStatus === "pending_review"
                            ? "Menunggu Review"
                            : asm.clinicalStatus === "escalated"
                              ? "Dieskalasi"
                              : "Tervalidasi"}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-slate-900">{asm.patientAlias}</div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        <span>{PATHWAY_CATALOG[asm.result.primaryPathway].title}</span>
                        {ref?.userConsentGiven && (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <UserCheck className="h-3 w-3" /> Consent OK
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="glass-strong rounded-3xl p-5 border border-slate-200/70">
              <h3 className="font-display text-sm font-bold text-slate-900 mb-3">
                Distribusi Tingkat Urgensi Kasus
              </h3>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="jumlah" fill="#0d9488" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {selectedAssessment && (
              <div className="glass-strong rounded-3xl p-6 sm:p-8 border border-slate-200/70 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                  <div>
                    <span className="text-xs font-mono text-slate-500">{selectedAssessment.id}</span>
                    <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                      {selectedAssessment.patientAlias}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Usia: {selectedAssessment.ageGroup} •{" "}
                      {new Date(selectedAssessment.createdAt).toLocaleString("id-ID")}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-xl px-3 py-1.5 text-xs font-bold uppercase",
                      getUrgencyStyles(selectedAssessment.result.urgency).badge,
                    )}
                  >
                    {selectedAssessment.result.urgencyLabel}
                  </span>
                </div>

                {selectedAssessment.result.redFlagsTriggered.length > 0 && (
                  <div className="rounded-2xl border border-red-300 bg-red-50 p-4 space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-red-800 uppercase">
                      <AlertOctagon className="h-4 w-4" />
                      Tanda Bahaya WHO mhGAP
                    </div>
                    <ul className="list-disc pl-5 text-xs text-red-900">
                      {selectedAssessment.result.redFlagsTriggered.map((rf) => (
                        <li key={rf.code}>
                          <strong>{rf.code}:</strong> {rf.title}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedAssessment.result.dominantFactor && (
                  <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200 p-4 text-xs space-y-1">
                    <div className="font-bold text-indigo-950">
                      {selectedAssessment.result.dominantFactor.title}
                    </div>
                    <p className="text-indigo-900">
                      {selectedAssessment.result.dominantFactor.treatmentApproachTitle}
                    </p>
                  </div>
                )}

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
                  <div className="flex items-center gap-2 font-bold">
                    <ShieldCheck className="h-4 w-4 text-emerald-700" />
                    Status Persetujuan Rujukan:{" "}
                    {linkedReferral ? "Disetujui Pengguna" : "Skrining Mandiri"}
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-200">
                  <label className="block text-xs font-bold text-slate-800">
                    Catatan Validasi Klinis ({activeReviewerName})
                  </label>
                  <textarea
                    rows={3}
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    placeholder="Tulis penilaian klinis dan tindak lanjut..."
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
                  />
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleReviewAction("approve")}
                      className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-teal-700"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Validasi & Tangani Pasien Ini
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleReviewAction("escalate")}
                      className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-red-700"
                    >
                      <AlertOctagon className="h-4 w-4" />
                      Eskalasi Medis / Psikiater
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
