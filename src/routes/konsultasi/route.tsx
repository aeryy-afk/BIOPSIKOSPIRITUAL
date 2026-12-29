import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertOctagon,
  BadgeCheck,
  CheckCircle2,
  ClipboardCheck,
  MessageCircle,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Video,
  VideoOff,
} from "lucide-react";
import {
  getAssessments,
  getConsultationMessages,
  getPractitioners,
  saveConsultationMessage,
  type ConsultationMessage,
  type Practitioner,
  type StoredAssessment,
} from "@/lib/storage";
import { PATHWAY_CATALOG } from "@/lib/clinical/triageEngine";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

interface KonsultasiSearch {
  practitionerId?: string;
  mode?: "chat" | "vc";
  patientAlias?: string;
}

export const Route = createFileRoute("/konsultasi")({
  validateSearch: (search: Record<string, unknown>): KonsultasiSearch => ({
    practitionerId: typeof search.practitionerId === "string" ? search.practitionerId : undefined,
    mode: search.mode === "vc" ? "vc" : search.mode === "chat" ? "chat" : undefined,
    patientAlias: typeof search.patientAlias === "string" ? search.patientAlias : undefined,
  }),
  component: KonsultasiPage,
});

function generateContextualReply(prac: Practitioner, userText: string): string {
  const lower = userText.toLowerCase();
  if (prac.pathway === "dokter_psikiater") {
    if (lower.includes("obat") || lower.includes("resep")) {
      return "Untuk pertimbangan terapi obat (farmakoterapi), saya perlu mengevaluasi dulu pola tidur, durasi gejala, serta riwayat medis Anda lewat sesi tanya-jawab atau Video Call singkat ini. Resep resmi hanya diberikan setelah evaluasi klinis lengkap.";
    }
    return "Terima kasih sudah bercerita secara terbuka. Berdasarkan ringkasan skrining biopsikospiritual Anda, mari kita dalami gejala fisik/tidur dan tingkat beban emosional Anda. Jika lebih nyaman, Anda bisa langsung klik tab Video Call di atas agar kita bisa berdiskusi tatap muka.";
  }
  if (prac.pathway === "kolaborasi_spiritual_nakes") {
    if (lower.includes("seft") || lower.includes("iman") || lower.includes("ibadah")) {
      return "InsyaAllah kita bisa jalani bimbingan psikospiritual dan latihan SEFT secara perlahan agar hati lebih tenang. Ingat bahwa merasakan cemas atau sedih bukanlah kelemahan iman — dan kami juga berkolaborasi dengan tim psikolog/dokter bila keluhan menetap.";
    }
    return "Terima kasih sudah mempercayakan cerita Anda. Mari kita urai pelan-pelan beban batin yang sedang Anda hadapi dari sisi makna hidup dan ketenangan rohani, sambil tetap memantau keamanan kondisi kesehatan jiwa Anda bersama mitra tenaga kesehatan kami.";
  }
  return "Terima kasih sudah berbagi. Saya sudah melihat hasil skrining Anda. Mari kita kenali pikiran atau situasi apa yang paling memicu rasa tertekan akhir-akhir ini, lalu kita susun langkah psikoterapi CBT dan latihan regulasi emosi yang paling pas untuk Anda.";
}

function KonsultasiPage() {
  const search = Route.useSearch();
  const { user, isProfessional } = useAuth();

  const [practitioners, setPractitioners] = useState<Practitioner[]>([]);
  const [assessments, setAssessments] = useState<StoredAssessment[]>([]);
  const [selectedPracId, setSelectedPracId] = useState<string>(search.practitionerId || "prac-psikiater-1");
  const [activeMode, setActiveMode] = useState<"chat" | "vc">(search.mode || "chat");
  const [messages, setMessages] = useState<ConsultationMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [replying, setReplying] = useState(false);

  // Video Call state
  const [vcActive, setVcActive] = useState(false);
  const [vcSeconds, setVcSeconds] = useState(0);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [camError, setCamError] = useState<string | null>(null);
  const [vcSavedNotice, setVcSavedNotice] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const activePatientAlias = useMemo(() => {
    if (search.patientAlias) return search.patientAlias;
    if (user?.role === "patient") return user.name;
    return assessments[0]?.patientAlias || "R. Pratama (Mahasiswa, 21 th)";
  }, [search.patientAlias, user, assessments]);

  useEffect(() => {
    Promise.all([getPractitioners(), getAssessments()]).then(([pracs, asms]) => {
      setPractitioners(pracs);
      setAssessments(asms);
      if (search.practitionerId) {
        setSelectedPracId(search.practitionerId);
      } else if (user?.practitionerId) {
        setSelectedPracId(user.practitionerId);
      } else if (asms[0]) {
        const match = pracs.find((p) => p.pathway === asms[0].result.primaryPathway);
        if (match) setSelectedPracId(match.id);
      }
    });
  }, [search.practitionerId, user?.practitionerId]);

  const selectedPrac = useMemo(
    () => practitioners.find((p) => p.id === selectedPracId) ?? practitioners[0] ?? null,
    [practitioners, selectedPracId],
  );

  const patientLatestAssessment = useMemo(
    () =>
      assessments.find((a) => a.patientAlias === activePatientAlias) ?? assessments[0] ?? null,
    [assessments, activePatientAlias],
  );

  const loadMessages = async () => {
    if (!selectedPrac) return;
    const list = await getConsultationMessages({
      practitionerId: selectedPrac.id,
      patientAlias: activePatientAlias,
    });
    setMessages(list);
  };

  useEffect(() => {
    loadMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPrac?.id, activePatientAlias]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, replying]);

  // VC Timer
  useEffect(() => {
    if (!vcActive) return;
    const interval = setInterval(() => setVcSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [vcActive]);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const startVideoCall = async () => {
    setCamError(null);
    setVcSavedNotice(false);
    setVcSeconds(0);
    setVcActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCamError(
        "Kamera/mikrofon browser tidak diizinkan atau tidak tersedia — sesi Video Call tetap berjalan dalam mode simulasi aman.",
      );
    }
  };

  const toggleMic = () => {
    setMicOn((prev) => {
      const next = !prev;
      streamRef.current?.getAudioTracks().forEach((t) => {
        t.enabled = next;
      });
      return next;
    });
  };

  const toggleCam = () => {
    setCamOn((prev) => {
      const next = !prev;
      streamRef.current?.getVideoTracks().forEach((t) => {
        t.enabled = next;
      });
      return next;
    });
  };

  const endVideoCall = async () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    const durationMin = Math.max(1, Math.round(vcSeconds / 60));
    setVcActive(false);

    if (selectedPrac) {
      await saveConsultationMessage({
        patientAlias: activePatientAlias,
        practitionerId: selectedPrac.id,
        practitionerName: selectedPrac.name,
        senderRole: "system",
        senderName: "Sistem Video Call",
        text: `Sesi Video Call bersama ${selectedPrac.name} selesai (durasi ±${durationMin} menit). Ringkasan sesi telah dicatat ke riwayat pasien & panel nakes.`,
        type: "vc_summary",
      });
      setVcSavedNotice(true);
      await loadMessages();
    }
  };

  const handleSendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? inputText).trim();
    if (!content || !selectedPrac) return;
    setInputText("");

    const senderRole = isProfessional ? "professional" : "patient";
    const senderName = isProfessional ? user?.name || selectedPrac.name : activePatientAlias;

    await saveConsultationMessage({
      patientAlias: activePatientAlias,
      practitionerId: selectedPrac.id,
      practitionerName: selectedPrac.name,
      senderRole,
      senderName,
      text: content,
      type: "chat",
    });
    await loadMessages();

    // Auto-reply simulation when user is acting as patient in demo mode
    if (!isProfessional) {
      setReplying(true);
      setTimeout(async () => {
        await saveConsultationMessage({
          patientAlias: activePatientAlias,
          practitionerId: selectedPrac.id,
          practitionerName: selectedPrac.name,
          senderRole: "professional",
          senderName: selectedPrac.name,
          text: generateContextualReply(selectedPrac, content),
          type: "chat",
        });
        setReplying(false);
        await loadMessages();
      }, 900);
    }
  };

  const formatTimer = (totalSec: number) => {
    const m = Math.floor(totalSec / 60)
      .toString()
      .padStart(2, "0");
    const s = (totalSec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="glass-strong rounded-3xl p-6 border border-teal-200/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-bold text-teal-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Ruang Konsultasi Rekomendasi Pengobatan (Chat & Video Call)</span>
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Konsultasi Langsung: Chat & Video Call
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Terhubung dengan Dokter/Psikiater, Psikolog Klinis, atau Ustadz/Pemuka Agama sesuai
            keputusan pendekatan hasil skrining Anda.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex gap-2 p-1.5 rounded-2xl bg-slate-100 border border-slate-200 self-start">
          <button
            type="button"
            onClick={() => setActiveMode("chat")}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all",
              activeMode === "chat"
                ? "bg-teal-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900",
            )}
          >
            <MessageCircle className="h-4 w-4" />
            Chat Konsultasi
          </button>
          <button
            type="button"
            onClick={() => setActiveMode("vc")}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all",
              activeMode === "vc"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900",
            )}
          >
            <Video className="h-4 w-4" />
            Video Call (VC)
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Sidebar: Specialist Picker + Clinical Context */}
        <div className="lg:col-span-4 space-y-4">
          {/* Patient Clinical Context */}
          {patientLatestAssessment && (
            <div className="glass-strong rounded-3xl p-5 border border-indigo-200/70 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5">
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Ringkasan Skrining Pasien
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  {patientLatestAssessment.id}
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900">{activePatientAlias}</div>
              {patientLatestAssessment.result.hasCriticalRedFlag && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-[11px] font-bold text-red-800 flex items-center gap-1.5">
                  <AlertOctagon className="h-3.5 w-3.5 shrink-0" />
                  Red Flag WHO mhGAP Aktif
                </div>
              )}
              <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
                <div className="rounded-xl bg-teal-50 text-teal-900 p-2">
                  <div>Bio</div>
                  <div className="text-base">{patientLatestAssessment.result.dimensions.biological.score}</div>
                </div>
                <div className="rounded-xl bg-indigo-50 text-indigo-900 p-2">
                  <div>Psiko</div>
                  <div className="text-base">
                    {patientLatestAssessment.result.dimensions.psychological.score}
                  </div>
                </div>
                <div className="rounded-xl bg-amber-50 text-amber-900 p-2">
                  <div>Spiritual</div>
                  <div className="text-base">{patientLatestAssessment.result.dimensions.spiritual.score}</div>
                </div>
              </div>
              {patientLatestAssessment.result.dominantFactor && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
                  <div className="font-bold text-slate-900">
                    {patientLatestAssessment.result.dominantFactor.title}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600">
                    {patientLatestAssessment.result.dominantFactor.treatmentApproachTitle}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Practitioner List */}
          <div className="glass-strong rounded-3xl p-5 border border-slate-200/70 space-y-3">
            <h2 className="font-display text-sm font-bold text-slate-900">
              Pilih Ahli Konsultasi ({practitioners.length})
            </h2>
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {practitioners.map((p) => {
                const selected = selectedPrac?.id === p.id;
                const isRec = patientLatestAssessment?.result.primaryPathway === p.pathway;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPracId(p.id)}
                    className={cn(
                      "w-full rounded-2xl border-2 p-3.5 text-left transition-all",
                      selected
                        ? "border-teal-600 bg-teal-50/70"
                        : "border-slate-200 bg-white hover:border-teal-300",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">{p.name}</span>
                      {isRec && (
                        <span className="rounded-md bg-teal-600 px-1.5 py-0.5 text-[9px] font-bold text-white shrink-0">
                          Sesuai Triase
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{p.title}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Main Room: Chat OR Video Call */}
        <div className="lg:col-span-8">
          {selectedPrac && activeMode === "chat" && (
            <div className="glass-strong rounded-3xl border border-slate-200/70 overflow-hidden flex flex-col h-[640px]">
              {/* Room Header */}
              <div className="px-6 py-4 bg-white/90 border-b border-slate-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-bps text-white">
                    {selectedPrac.pathway === "kolaborasi_spiritual_nakes" ? (
                      <Sparkles className="h-5 w-5" />
                    ) : (
                      <Stethoscope className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                        {selectedPrac.name}
                      </h3>
                      <BadgeCheck className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="text-xs text-slate-500">
                      {PATHWAY_CATALOG[selectedPrac.pathway].title} • Online
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveMode("vc")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  <Video className="h-3.5 w-3.5" />
                  Beralih ke VC
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50/60">
                {messages.length === 0 && (
                  <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center text-xs text-slate-600 space-y-2 max-w-md mx-auto mt-8">
                    <p className="font-bold text-slate-900">
                      Mulai Percakapan dengan {selectedPrac.name}
                    </p>
                    <p>
                      Ringkasan hasil skrining biopsikospiritual Anda tersedia di panel kiri untuk
                      membantu sesi konsultasi lebih cepat dan tepat sasaran.
                    </p>
                  </div>
                )}

                {messages.map((m) => {
                  if (m.senderRole === "system") {
                    return (
                      <div key={m.id} className="flex justify-center">
                        <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-4 py-2 text-[11px] font-semibold text-indigo-900 max-w-lg text-center">
                          {m.text}
                        </div>
                      </div>
                    );
                  }
                  const isMine =
                    (isProfessional && m.senderRole === "professional") ||
                    (!isProfessional && m.senderRole === "patient");
                  return (
                    <div key={m.id} className={cn("flex", isMine ? "justify-end" : "justify-start")}>
                      <div
                        className={cn(
                          "max-w-[82%] rounded-2xl px-4 py-3 text-xs sm:text-sm shadow-sm",
                          isMine
                            ? "bg-teal-600 text-white rounded-br-sm"
                            : "bg-white border border-slate-200 text-slate-800 rounded-bl-sm",
                        )}
                      >
                        <div
                          className={cn(
                            "text-[10px] font-bold mb-1",
                            isMine ? "text-teal-100" : "text-slate-500",
                          )}
                        >
                          {m.senderName}
                        </div>
                        <p className="leading-relaxed">{m.text}</p>
                        <div
                          className={cn(
                            "text-[10px] mt-1.5 text-right",
                            isMine ? "text-teal-100/80" : "text-slate-400",
                          )}
                        >
                          {new Date(m.createdAt).toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {replying && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl bg-white border border-slate-200 px-4 py-2.5 text-xs text-slate-500 italic">
                      {selectedPrac.name} sedang mengetik...
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Quick Prompts for Patient */}
              {!isProfessional && (
                <div className="px-4 py-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
                  {[
                    "Saya baru selesai skrining, mohon arahan penanganan.",
                    "Apakah kondisi saya memerlukan evaluasi obat dari dokter?",
                    "Bolehkah saya dibimbing latihan SEFT / CBT?",
                  ].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSendMessage(q)}
                      className="rounded-lg border border-teal-200 bg-teal-50/70 px-2.5 py-1 text-[11px] font-medium text-teal-900 hover:bg-teal-100"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {/* Input bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="p-4 bg-white border-t border-slate-200 flex gap-2"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={
                    isProfessional
                      ? `Balas sebagai ${user?.name}...`
                      : `Tulis pesan untuk ${selectedPrac.name}...`
                  }
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/40"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700"
                >
                  <Send className="h-4 w-4" />
                  Kirim
                </button>
              </form>
            </div>
          )}

          {selectedPrac && activeMode === "vc" && (
            <div className="glass-strong rounded-3xl border border-indigo-200/70 overflow-hidden p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                    Sesi Video Call Konsultasi
                  </span>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {selectedPrac.name}
                  </h3>
                  <p className="text-xs text-slate-500">{selectedPrac.title}</p>
                </div>
                {vcActive && (
                  <span className="inline-flex items-center gap-2 rounded-full bg-red-50 border border-red-200 px-3.5 py-1 text-xs font-mono font-bold text-red-700">
                    <span className="h-2 w-2 rounded-full bg-red-600 animate-pulse" />
                    LIVE • {formatTimer(vcSeconds)}
                  </span>
                )}
              </div>

              {/* Video Stage */}
              <div className="grid gap-4 md:grid-cols-2">
                {/* Specialist View */}
                <div className="relative aspect-video rounded-2xl bg-gradient-to-br from-slate-900 via-teal-950 to-indigo-950 p-6 flex flex-col items-center justify-center text-white overflow-hidden">
                  <div className="h-20 w-20 rounded-full bg-white/15 border border-white/25 flex items-center justify-center mb-3">
                    <Stethoscope className="h-9 w-9 text-teal-300" />
                  </div>
                  <div className="font-display text-base font-bold text-center">
                    {selectedPrac.name}
                  </div>
                  <div className="text-xs text-teal-200 mt-1">
                    {vcActive ? "Terhubung dalam sesi konsultasi" : "Siap menerima panggilan VC"}
                  </div>
                </div>

                {/* Self Camera Preview */}
                <div className="relative aspect-video rounded-2xl bg-slate-900 overflow-hidden flex items-center justify-center text-white">
                  {vcActive && camOn && !camError ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="h-full w-full object-cover scale-x-[-1]"
                    />
                  ) : (
                    <div className="text-center px-6">
                      <div className="h-16 w-16 mx-auto rounded-full bg-white/10 flex items-center justify-center mb-2">
                        <VideoOff className="h-7 w-7 text-slate-300" />
                      </div>
                      <div className="text-xs font-semibold text-slate-200">
                        {activePatientAlias}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        {vcActive ? "Kamera dimatikan / mode audio" : "Pratinjau kamera Anda"}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {camError && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900">
                  {camError}
                </div>
              )}

              {vcSavedNotice && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Ringkasan sesi Video Call telah dicatat ke riwayat pasien & panel nakes!
                  </div>
                  <Link
                    to="/riwayat"
                    className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white self-start"
                  >
                    Lihat Riwayat
                  </Link>
                </div>
              )}

              {/* Controls */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {!vcActive ? (
                  <button
                    type="button"
                    onClick={startVideoCall}
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-bps px-7 py-3.5 text-sm font-bold text-white shadow-lg"
                  >
                    <Video className="h-4 w-4" />
                    Mulai Video Call Sekarang
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={toggleMic}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-bold border",
                        micOn
                          ? "bg-white border-slate-200 text-slate-800"
                          : "bg-amber-100 border-amber-300 text-amber-900",
                      )}
                    >
                      {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                      {micOn ? "Mikrofon Aktif" : "Mikrofon Mati"}
                    </button>
                    <button
                      type="button"
                      onClick={toggleCam}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-bold border",
                        camOn
                          ? "bg-white border-slate-200 text-slate-800"
                          : "bg-amber-100 border-amber-300 text-amber-900",
                      )}
                    >
                      {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                      {camOn ? "Kamera Aktif" : "Kamera Mati"}
                    </button>
                    <button
                      type="button"
                      onClick={endVideoCall}
                      className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-xs font-bold text-white hover:bg-red-700"
                    >
                      <PhoneOff className="h-4 w-4" />
                      Akhiri VC & Simpan Ringkasan
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
