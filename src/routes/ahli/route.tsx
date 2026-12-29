import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  Building2,
  Calendar,
  CheckCircle2,
  HeartHandshake,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  X,
} from "lucide-react";
import {
  getAssessments,
  getPractitioners,
  saveReferral,
  type Practitioner,
  type StoredAssessment,
} from "@/lib/storage";
import { PATHWAY_CATALOG, type ReferralPathway } from "@/lib/clinical/triageEngine";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ahli")({
  component: AhliPage,
});

function AhliPage() {
  const [practitioners, setPractitioners] = useState<Practitioner[]>([]);
  const [assessments, setAssessments] = useState<StoredAssessment[]>([]);
  const [pathwayFilter, setPathwayFilter] = useState<"all" | ReferralPathway>("all");
  const [search, setSearch] = useState("");

  // Referral Modal
  const [selectedPrac, setSelectedPrac] = useState<Practitioner | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);
  const [patientAlias, setPatientAlias] = useState("Pengguna Anonim");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    getPractitioners().then(setPractitioners);
    getAssessments().then((list) => {
      setAssessments(list);
      if (list[0]?.patientAlias) setPatientAlias(list[0].patientAlias);
    });
  }, []);

  const latestAssessment = assessments[0];

  const filtered = useMemo(() => {
    return practitioners.filter((p) => {
      const matchPathway = pathwayFilter === "all" || p.pathway === pathwayFilter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.institution.toLowerCase().includes(q) ||
        p.focusAreas.some((f) => f.toLowerCase().includes(q));
      return matchPathway && matchSearch;
    });
  }, [practitioners, pathwayFilter, search]);

  const handleOpenReferral = (p: Practitioner) => {
    setSelectedPrac(p);
    setConsentChecked(false);
    setSubmitted(false);
  };

  const handleSubmitReferral = async () => {
    if (!selectedPrac || !consentChecked) return;
    await saveReferral({
      assessmentId: latestAssessment?.id ?? "manual-request",
      patientAlias: patientAlias.trim() || "Pengguna Anonim",
      urgency: latestAssessment?.result.urgency ?? "sedang",
      targetPathway: selectedPrac.pathway,
      practitionerId: selectedPrac.id,
      practitionerName: selectedPrac.name,
      userConsentGiven: true,
      consentTimestamp: new Date().toISOString(),
      consentScope: latestAssessment
        ? `Rujukan tertaut ke hasil skrining (${latestAssessment.id}) atas persetujuan eksplisit pengguna.`
        : "Permintaan konsultasi langsung atas persetujuan eksplisit pengguna.",
    });
    setSubmitted(true);
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="glass-strong rounded-3xl p-6 sm:p-10 border border-teal-200/70">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-3.5 py-1 text-xs font-bold text-teal-800">
            <HeartHandshake className="h-3.5 w-3.5" />
            <span>Jejaring Rujukan Lintas-Profesi Terverifikasi</span>
          </div>
          <h1 className="mt-3 font-display text-2xl sm:text-4xl font-bold text-slate-900">
            Direktori Ahli Biopsikospiritual
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Menghubungkan <strong>Dokter / Psikiater</strong>, <strong>Psikolog Klinis / Konselor</strong>,
            dan <strong>Pemuka Agama / Tokoh Adat yang berkolaborasi bersama tenaga kesehatan</strong>{" "}
            agar setiap orang memperoleh langkah pertama yang tepat dan aman.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="mt-6 flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama ahli, kota, fokus (SEFT, CBT, bipolar, puskesmas)..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/40"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: "Semua Jalur" },
                { id: "dokter_psikiater", label: "Dokter / Psikiater" },
                { id: "psikolog_konselor", label: "Psikolog / Konselor" },
                { id: "kolaborasi_spiritual_nakes", label: "Pemuka Agama / Adat + Nakes" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPathwayFilter(tab.id)}
                className={cn(
                  "rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-all",
                  pathwayFilter === tab.id
                    ? "border-teal-600 bg-teal-600 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Practitioner Cards */}
      <div className="grid gap-5 md:grid-cols-2">
        {filtered.map((p) => {
          const pwStyle =
            p.pathway === "dokter_psikiater"
              ? "bg-teal-50 text-teal-800 border-teal-200"
              : p.pathway === "psikolog_konselor"
                ? "bg-indigo-50 text-indigo-800 border-indigo-200"
                : "bg-amber-50 text-amber-900 border-amber-200";
          return (
            <div
              key={p.id}
              className="glass-strong rounded-3xl p-6 border border-slate-200/70 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className={cn("rounded-lg border px-2.5 py-1 text-[11px] font-bold", pwStyle)}>
                    {PATHWAY_CATALOG[p.pathway].title}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                    <BadgeCheck className="h-4 w-4" />
                    Terverifikasi
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">{p.name}</h2>
                  <p className="text-xs font-semibold text-slate-600">{p.title}</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-500">{p.credentialCode}</p>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{p.bio}</p>

                {p.collaborationPartner && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2 text-xs font-medium text-amber-950 flex items-start gap-2">
                    <Sparkles className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Jejaring Kolaborasi Nakes:</strong> {p.collaborationPartner}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {p.focusAreas.map((f) => (
                    <span
                      key={f}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                    >
                      {f}
                    </span>
                  ))}
                </div>

                <div className="grid gap-1.5 text-xs text-slate-600 pt-1">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-3.5 w-3.5 text-slate-400" />
                    <span>{p.institution}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    <span>
                      {p.city} • {p.consultationMode} • Pengalaman {p.experienceYears} tahun
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>{p.availableSchedule}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleOpenReferral(p)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-bps px-4 py-3 text-xs sm:text-sm font-bold text-white hover:opacity-95"
                >
                  <Stethoscope className="h-4 w-4" />
                  Ajukan Rujukan Berbasis Persetujuan
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Consent Referral Modal */}
      {selectedPrac && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5 relative">
            <button
              type="button"
              onClick={() => setSelectedPrac(null)}
              className="absolute right-5 top-5 rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>

            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 uppercase tracking-wider">
                <ShieldCheck className="h-4 w-4" />
                Konfirmasi Persetujuan Rujukan
              </span>
              <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                {selectedPrac.name}
              </h3>
              <p className="text-xs text-slate-500">{selectedPrac.title}</p>
            </div>

            {submitted ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm text-emerald-950">
                    <strong>Rujukan berhasil dikirim!</strong> Data Anda telah masuk ke Panel
                    Profesional untuk divalidasi oleh ahli terkait.
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link
                    to="/panel-profesional"
                    className="flex-1 text-center rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white"
                  >
                    Lihat di Panel Profesional
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelectedPrac(null)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama / Inisial Pengguna
                  </label>
                  <input
                    type="text"
                    value={patientAlias}
                    onChange={(e) => setPatientAlias(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600">
                  {latestAssessment ? (
                    <>
                      <strong>Tautan Skrining Terakhir:</strong> ID{" "}
                      <code>{latestAssessment.id}</code> (Urgensi:{" "}
                      <strong>{latestAssessment.result.urgency}</strong>).
                    </>
                  ) : (
                    <>
                      Belum ada hasil skrining terbaru. Disarankan melakukan{" "}
                      <Link to="/triase" className="font-bold text-teal-700 underline">
                        Triase Terpadu
                      </Link>{" "}
                      terlebih dahulu agar ahli memperoleh profil biopsikospiritual lengkap.
                    </>
                  )}
                </div>

                <label className="flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-teal-600"
                  />
                  <span className="text-xs text-teal-950 leading-relaxed">
                    Saya menyetujui secara sadar pengiriman ringkasan skrining saya kepada{" "}
                    <strong>{selectedPrac.name}</strong> untuk dilakukan penilaian profesional.
                  </span>
                </label>

                <button
                  type="button"
                  disabled={!consentChecked}
                  onClick={handleSubmitReferral}
                  className="w-full rounded-xl bg-gradient-bps px-5 py-3 text-sm font-bold text-white disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Setujui & Kirim Rujukan
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
