import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  AlertOctagon,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  ShieldCheck,
  Stethoscope,
  UserCheck,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  getAssessments,
  getReferrals,
  submitProfessionalReview,
  type StoredAssessment,
  type StoredReferral,
} from "@/lib/storage";
import { getUrgencyStyles, PATHWAY_CATALOG } from "@/lib/clinical/triageEngine";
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
  const [assessments, setAssessments] = useState<StoredAssessment[]>([]);
  const [referrals, setReferrals] = useState<StoredReferral[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reviewerName, setReviewerName] = useState("dr. Ratna Kusumawati, Sp.KJ");
  const [reviewNote, setReviewNote] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    const [asmList, refList] = await Promise.all([getAssessments(), getReferrals()]);
    const sorted = [...asmList].sort(
      (a, b) => URGENCY_RANK[a.result.urgency] - URGENCY_RANK[b.result.urgency],
    );
    setAssessments(sorted);
    setReferrals(refList);
    if (!selectedId && sorted.length > 0) {
      setSelectedId(sorted[0].id);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedAssessment = useMemo(
    () => assessments.find((a) => a.id === selectedId) ?? assessments[0] ?? null,
    [assessments, selectedId],
  );

  const linkedReferral = useMemo(
    () =>
      selectedAssessment
        ? referrals.find((r) => r.assessmentId === selectedAssessment.id)
        : undefined,
    [referrals, selectedAssessment],
  );

  const stats = useMemo(() => {
    const total = assessments.length;
    const darurat = assessments.filter((a) => a.result.urgency === "darurat").length;
    const pending = assessments.filter((a) => a.clinicalStatus === "pending_review").length;
    const consentedRefs = referrals.filter((r) => r.userConsentGiven).length;
    return { total, darurat, pending, consentedRefs };
  }, [assessments, referrals]);

  const chartData = useMemo(() => {
    return [
      {
        name: "Darurat",
        jumlah: assessments.filter((a) => a.result.urgency === "darurat").length,
      },
      {
        name: "Prioritas",
        jumlah: assessments.filter((a) => a.result.urgency === "prioritas_tinggi").length,
      },
      {
        name: "Sedang",
        jumlah: assessments.filter((a) => a.result.urgency === "sedang").length,
      },
      {
        name: "Ringan",
        jumlah: assessments.filter((a) => a.result.urgency === "ringan_mandiri").length,
      },
    ];
  }, [assessments]);

  const handleReviewAction = async (action: "approve" | "escalate") => {
    if (!selectedAssessment) return;
    setSaving(true);
    try {
      const defaultNote =
        action === "escalate"
          ? "Eskalasi prioritas medis ke Psikiater / IGD sesuai protokol WHO mhGAP. Keluarga dihubungi untuk pendampingan langsung."
          : "Hasil skrining telah divalidasi secara klinis. Pasien dijadwalkan untuk asesmen lanjutan sesuai jalur rujukan yang disetujui.";

      await submitProfessionalReview({
        assessmentId: selectedAssessment.id,
        referralId: linkedReferral?.id,
        reviewerName: reviewerName.trim() || "Tenaga Profesional",
        clinicalStatus: action === "escalate" ? "escalated" : "reviewed",
        referralStatus: action === "escalate" ? "eskalasi_medis" : "disetujui_profesional",
        note: reviewNote.trim() || defaultNote,
      });
      setReviewNote("");
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="glass-strong rounded-3xl p-6 sm:p-8 border border-indigo-200/70">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 border border-indigo-200 px-3.5 py-1 text-xs font-bold text-indigo-800">
              <Stethoscope className="h-3.5 w-3.5" />
              <span>Panel Validasi Klinis • Tenaga Kesehatan & Mitra Kolaboratif</span>
            </div>
            <h1 className="mt-2.5 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Tinjauan Profesional & Verifikasi Rujukan
            </h1>
            <p className="mt-1 text-sm text-slate-600 max-w-2xl">
              Setiap hasil skrining tetap dinilai oleh tenaga profesional. Antrean diurutkan otomatis
              berdasarkan tingkat urgensi WHO mhGAP (kasus Darurat / Red Flag selalu di puncak).
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5 text-xs">
            <label className="block font-bold text-slate-500 mb-1">Bertindak sebagai Penilai:</label>
            <select
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-800"
            >
              <option>dr. Ratna Kusumawati, Sp.KJ</option>
              <option>dr. Ahmad Fauzan, Sp.KJ, M.Kes</option>
              <option>Nadia Putri Larasati, M.Psi., Psikolog</option>
              <option>Ust. Dr. H. Miftahul Huda, M.Ag. (Kolaborasi Nakes)</option>
            </select>
          </div>
        </div>

        {/* KPIs */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Kasus Skrining", value: stats.total, color: "text-slate-900" },
            { label: "Darurat / Red Flag Aktif", value: stats.darurat, color: "text-red-600" },
            { label: "Menunggu Validasi", value: stats.pending, color: "text-amber-700" },
            { label: "Rujukan Berpersetujuan", value: stats.consentedRefs, color: "text-teal-700" },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl bg-white/90 border border-slate-200/80 p-4">
              <div className="text-xs font-semibold text-slate-500">{k.label}</div>
              <div className={cn("mt-1 font-display text-3xl font-bold", k.color)}>{k.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Split View: Queue + Detail Review */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Priority Queue */}
        <div className="lg:col-span-5 space-y-4">
          <div className="glass-strong rounded-3xl p-5 border border-slate-200/70 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-teal-600" />
                Antrean Prioritas Triase
              </h2>
              <span className="text-[11px] font-semibold text-slate-500">
                Urut Urgensi mhGAP
              </span>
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
                    onClick={() => setSelectedId(asm.id)}
                    className={cn(
                      "w-full rounded-2xl border-2 p-4 text-left transition-all space-y-2",
                      isSelected
                        ? "border-teal-600 bg-teal-50/50 shadow-sm"
                        : "border-slate-200 bg-white hover:border-slate-300",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn("rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase", st.badge)}>
                        {asm.result.urgency.replace("_", " ")}
                      </span>
                      <span
                        className={cn(
                          "rounded-lg px-2 py-0.5 text-[10px] font-bold",
                          asm.clinicalStatus === "pending_review"
                            ? "bg-amber-100 text-amber-800"
                            : asm.clinicalStatus === "escalated"
                              ? "bg-red-100 text-red-800"
                              : "bg-emerald-100 text-emerald-800",
                        )}
                      >
                        {asm.clinicalStatus === "pending_review"
                          ? "Menunggu Review"
                          : asm.clinicalStatus === "escalated"
                            ? "Dieskalasi Medis"
                            : "Tervalidasi"}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-slate-900">{asm.patientAlias}</div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span>Jalur: {PATHWAY_CATALOG[asm.result.primaryPathway].title}</span>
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

          {/* Analytics Mini Chart */}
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

        {/* Right: Clinical Case Detail & Validation Form */}
        <div className="lg:col-span-7">
          {selectedAssessment ? (
            <div className="glass-strong rounded-3xl p-6 sm:p-8 border border-slate-200/70 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <span className="text-xs font-mono text-slate-500">{selectedAssessment.id}</span>
                  <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                    {selectedAssessment.patientAlias}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Usia: {selectedAssessment.ageGroup} • Waktu:{" "}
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

              {/* Red Flags */}
              {selectedAssessment.result.redFlagsTriggered.length > 0 && (
                <div className="rounded-2xl border border-red-300 bg-red-50 p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-red-800 uppercase">
                    <AlertOctagon className="h-4 w-4" />
                    Tanda Bahaya WHO mhGAP Terdeteksi
                  </div>
                  <ul className="list-disc pl-5 text-xs text-red-900 space-y-1">
                    {selectedAssessment.result.redFlagsTriggered.map((rf) => (
                      <li key={rf.code}>
                        <strong>{rf.code}:</strong> {rf.title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 3 Dimensions & Scores */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-teal-50 border border-teal-100 p-4">
                  <div className="text-xs font-bold text-teal-800">Biologis</div>
                  <div className="font-display text-2xl font-bold text-teal-950">
                    {selectedAssessment.result.dimensions.biological.score}/100
                  </div>
                  <div className="text-[11px] text-teal-700">
                    {selectedAssessment.result.dimensions.biological.label}
                  </div>
                </div>
                <div className="rounded-2xl bg-indigo-50 border border-indigo-100 p-4">
                  <div className="text-xs font-bold text-indigo-800">Psikologis</div>
                  <div className="font-display text-2xl font-bold text-indigo-950">
                    {selectedAssessment.result.dimensions.psychological.score}/100
                  </div>
                  <div className="text-[11px] text-indigo-700">
                    {selectedAssessment.result.dimensions.psychological.label}
                  </div>
                </div>
                <div className="rounded-2xl bg-amber-50 border border-amber-100 p-4">
                  <div className="text-xs font-bold text-amber-800">Spiritual</div>
                  <div className="font-display text-2xl font-bold text-amber-950">
                    {selectedAssessment.result.dimensions.spiritual.score}/100
                  </div>
                  <div className="text-[11px] text-amber-700">
                    {selectedAssessment.result.dimensions.spiritual.label}
                  </div>
                </div>
              </div>

              {/* Instrument summary */}
              <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2 text-xs text-slate-700">
                <div className="font-bold text-slate-900">Ringkasan Skor & Pemaknaan Pasien</div>
                <div className="flex flex-wrap gap-3">
                  {selectedAssessment.result.scores.phq9 && (
                    <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-900">
                      PHQ-9: {selectedAssessment.result.scores.phq9.score}/27 (
                      {selectedAssessment.result.scores.phq9.severityLabel}, Item #9:{" "}
                      {selectedAssessment.result.scores.phq9.item9Score})
                    </span>
                  )}
                  {selectedAssessment.result.scores.gad7 && (
                    <span className="rounded-lg bg-violet-50 px-2.5 py-1 font-semibold text-violet-900">
                      GAD-7: {selectedAssessment.result.scores.gad7.score}/21 (
                      {selectedAssessment.result.scores.gad7.severityLabel})
                    </span>
                  )}
                  {selectedAssessment.result.scores.dass21 && (
                    <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-900">
                      DASS-21: D={selectedAssessment.result.scores.dass21.depression.score}, A=
                      {selectedAssessment.result.scores.dass21.anxiety.score}, S=
                      {selectedAssessment.result.scores.dass21.stress.score}
                    </span>
                  )}
                  <span className="rounded-lg bg-amber-50 px-2.5 py-1 font-semibold text-amber-900">
                    Pemaknaan: {selectedAssessment.result.framing.replace("_", " ")}
                  </span>
                </div>
              </div>

              {/* Consent Verification Status */}
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950 space-y-1">
                <div className="flex items-center gap-2 font-bold">
                  <ShieldCheck className="h-4 w-4 text-emerald-700" />
                  Status Persetujuan Rujukan Pengguna
                </div>
                {linkedReferral ? (
                  <>
                    <p>
                      <strong>Disetujui Pengguna</strong> pada{" "}
                      {new Date(linkedReferral.consentTimestamp).toLocaleString("id-ID")} → Tujuan:{" "}
                      <strong>{linkedReferral.practitionerName}</strong>.
                    </p>
                    <p className="text-emerald-800">{linkedReferral.consentScope}</p>
                  </>
                ) : (
                  <p>
                    Pengguna belum mengirim permintaan rujukan formal untuk skrining ini (hanya
                    tersimpan sebagai skrining mandiri).
                  </p>
                )}
              </div>

              {/* Existing professional note */}
              {selectedAssessment.professionalNote && (
                <div className="rounded-2xl border border-teal-200 bg-teal-50/80 p-4 text-xs space-y-1">
                  <div className="flex items-center gap-2 font-bold text-teal-900">
                    <FileCheck2 className="h-4 w-4 text-teal-700" />
                    Catatan Validasi Klinis ({selectedAssessment.reviewedBy})
                  </div>
                  <p className="text-teal-900 leading-relaxed">
                    {selectedAssessment.professionalNote}
                  </p>
                </div>
              )}

              {/* Clinical Validation Form */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <label className="block text-xs font-bold text-slate-800">
                  Catatan Penilaian & Tindak Lanjut Tenaga Profesional
                </label>
                <textarea
                  rows={3}
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder="Tulis verifikasi klinis, rencana wawancara diagnostik, atau instruksi kolaborasi lintas-profesi..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
                />
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleReviewAction("approve")}
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Validasi & Setujui Rujukan
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleReviewAction("escalate")}
                    className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    <AlertOctagon className="h-4 w-4" />
                    Eskalasi Medis / Psikiater
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-strong rounded-3xl p-10 text-center text-sm text-slate-500">
              Belum ada data skrining untuk ditinjau.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
