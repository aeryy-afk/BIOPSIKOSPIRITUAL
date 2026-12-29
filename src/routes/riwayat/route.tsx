import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  HeartHandshake,
  History,
  Sparkles,
  UserCheck,
} from "lucide-react";
import {
  getAssessments,
  getReferrals,
  getTherapySessions,
  type StoredAssessment,
  type StoredReferral,
  type StoredTherapySession,
} from "@/lib/storage";
import { getUrgencyStyles, PATHWAY_CATALOG } from "@/lib/clinical/triageEngine";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/riwayat")({
  component: RiwayatPage,
});

function RiwayatPage() {
  const [assessments, setAssessments] = useState<StoredAssessment[]>([]);
  const [referrals, setReferrals] = useState<StoredReferral[]>([]);
  const [sessions, setSessions] = useState<StoredTherapySession[]>([]);

  useEffect(() => {
    Promise.all([getAssessments(), getReferrals(), getTherapySessions()]).then(
      ([asm, ref, ses]) => {
        setAssessments(asm);
        setReferrals(ref);
        setSessions(ses);
      },
    );
  }, []);

  return (
    <div className="space-y-8 pb-16">
      <div className="glass-strong rounded-3xl p-6 sm:p-8 border border-teal-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-3.5 py-1 text-xs font-bold text-teal-800">
            <History className="h-3.5 w-3.5" />
            <span>Rekam Skrining, Persetujuan Rujukan & Latihan Mandiri</span>
          </div>
          <h1 className="mt-2.5 font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Riwayat Kesehatan Jiwa Anda
          </h1>
        </div>
        <Link
          to="/triase"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-bps px-5 py-3 text-xs font-bold text-white"
        >
          <ClipboardCheck className="h-4 w-4" />
          Skrining Baru
        </Link>
      </div>

      {/* Assessments */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">
          1. Riwayat Skrining Biopsikospiritual ({assessments.length})
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {assessments.map((asm) => {
            const st = getUrgencyStyles(asm.result.urgency);
            return (
              <div
                key={asm.id}
                className="glass-strong rounded-2xl p-5 border border-slate-200/80 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={cn("rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase", st.badge)}>
                    {asm.result.urgency.replace("_", " ")}
                  </span>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(asm.createdAt).toLocaleString("id-ID")}
                  </span>
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">{asm.patientAlias}</div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    Rekomendasi: <strong>{PATHWAY_CATALOG[asm.result.primaryPathway].title}</strong>
                  </div>
                </div>
                <div className="flex gap-2 text-[11px] font-semibold">
                  <span className="rounded-lg bg-teal-50 text-teal-800 px-2.5 py-1">
                    Bio: {asm.result.dimensions.biological.score}
                  </span>
                  <span className="rounded-lg bg-indigo-50 text-indigo-800 px-2.5 py-1">
                    Psiko: {asm.result.dimensions.psychological.score}
                  </span>
                  <span className="rounded-lg bg-amber-50 text-amber-800 px-2.5 py-1">
                    Spiritual: {asm.result.dimensions.spiritual.score}
                  </span>
                </div>
                {asm.professionalNote && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-950">
                    <div className="font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      Dinilai oleh {asm.reviewedBy}:
                    </div>
                    <p className="mt-1">{asm.professionalNote}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Referrals */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
          <HeartHandshake className="h-5 w-5 text-teal-600" />
          2. Log Rujukan Berbasis Persetujuan ({referrals.length})
        </h2>
        <div className="space-y-3">
          {referrals.map((ref) => (
            <div
              key={ref.id}
              className="glass-strong rounded-2xl p-5 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{ref.practitionerName}</span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    <UserCheck className="h-3 w-3" /> Persetujuan Tercatat
                  </span>
                </div>
                <p className="text-xs text-slate-600">{ref.consentScope}</p>
                <p className="text-[11px] text-slate-400">
                  Disetujui: {new Date(ref.consentTimestamp).toLocaleString("id-ID")}
                </p>
              </div>
              <span className="shrink-0 rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-1.5 text-xs font-bold text-indigo-800">
                Status: {ref.status.replace("_", " ")}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Therapy Sessions */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-amber-600" />
          3. Riwayat Sesi Pendampingan SEFT & CBT ({sessions.length})
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="glass-strong rounded-2xl p-5 border border-slate-200/80 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                  {s.modality}
                </span>
                <span className="text-xs font-bold text-emerald-700">
                  SUDS: {s.sudsBefore} → {s.sudsAfter}
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900">{s.exerciseTitle}</div>
              {s.reflectionNote && <p className="text-xs text-slate-600">{s.reflectionNote}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
