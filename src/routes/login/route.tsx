import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  User,
} from "lucide-react";
import { DEMO_ACCOUNTS, useAuth, type UserRole } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { loginAsDemo, loginWithCredentials } = useAuth();

  const [portalType, setPortalType] = useState<"patient" | "professional">("patient");
  const [profRole, setProfRole] = useState<Exclude<UserRole, "patient">>("psychiatrist");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [institution, setInstitution] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    const role: UserRole = portalType === "patient" ? "patient" : profRole;
    await loginWithCredentials({
      name: name.trim() || email.split("@")[0],
      email: email.trim(),
      role,
      institution: portalType === "professional" ? institution : undefined,
    });
    navigate({ to: role === "patient" ? "/triase" : "/panel-profesional" });
  };

  const handleQuickDemo = (accountId: string, role: UserRole) => {
    loginAsDemo(accountId);
    navigate({ to: role === "patient" ? "/triase" : "/panel-profesional" });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-5xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between">
        <Link
          to="/beranda"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>
        <div className="flex items-center gap-2 text-xs font-bold text-teal-800">
          <ShieldCheck className="h-4 w-4 text-teal-600" />
          Portal Autentikasi BIOPSIKOSPIRITUAL
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Role Portal Form */}
        <div className="lg:col-span-7 glass-strong rounded-3xl p-6 sm:p-10 border border-teal-200/70 space-y-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Masuk ke Portal Layanan
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Pilih peran Anda untuk mengakses skrining pasien atau panel riwayat tenaga kesehatan
              dan ustadz/konselor.
            </p>
          </div>

          {/* 2-Portal Switcher: Pasien vs Tenaga Kesehatan / Ustadz */}
          <div className="grid grid-cols-2 gap-3 p-1.5 rounded-2xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setPortalType("patient")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl py-3 px-4 text-xs sm:text-sm font-bold transition-all",
                portalType === "patient"
                  ? "bg-white text-teal-800 shadow-sm"
                  : "text-slate-600 hover:text-slate-900",
              )}
            >
              <User className="h-4 w-4" />
              Portal Pasien
            </button>
            <button
              type="button"
              onClick={() => setPortalType("professional")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl py-3 px-4 text-xs sm:text-sm font-bold transition-all",
                portalType === "professional"
                  ? "bg-white text-indigo-800 shadow-sm"
                  : "text-slate-600 hover:text-slate-900",
              )}
            >
              <Stethoscope className="h-4 w-4" />
              Nakes / Ustadz
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {portalType === "professional" && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Pilih Jenis Profesi / Pendamping
                </label>
                <div className="grid gap-2 sm:grid-cols-3">
                  {[
                    { id: "psychiatrist" as const, label: "Dokter / Psikiater", icon: Stethoscope },
                    { id: "psychologist" as const, label: "Psikolog Klinis", icon: Brain },
                    {
                      id: "spiritual_counselor" as const,
                      label: "Ustadz / Pemuka Agama",
                      icon: Sparkles,
                    },
                  ].map((r) => {
                    const Icon = r.icon;
                    const active = profRole === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setProfRole(r.id)}
                        className={cn(
                          "rounded-xl border-2 p-3 text-left transition-all flex flex-col gap-1.5",
                          active
                            ? "border-indigo-600 bg-indigo-50 text-indigo-900"
                            : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200",
                        )}
                      >
                        <Icon className="h-4 w-4" />
                        <span className="text-xs font-bold">{r.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {portalType === "patient" ? "Nama Lengkap / Inisial" : "Nama Lengkap & Gelar"}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  portalType === "patient"
                    ? "Contoh: Budi Santoso atau B.S."
                    : "Contoh: dr. Ratna Kusumawati, Sp.KJ / Ust. Ahmad"
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  portalType === "patient"
                    ? "pasien@email.com"
                    : "nakes@rsj-atau-lembaga.id"
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/40"
              />
            </div>

            {portalType === "professional" && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Instansi / Rumah Sakit / Lembaga (STR / SIPP / SK)
                </label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="Contoh: RSJ Grhasia / Puskesmas / Pesantren Mitra"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Kata Sandi</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/40"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-bps px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-700/20 hover:opacity-95"
            >
              {portalType === "patient"
                ? "Masuk sebagai Pasien"
                : "Masuk ke Panel Tenaga Kesehatan / Ustadz"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Right: 1-Click Demo Accounts for Presentation / Expo */}
        <div className="lg:col-span-5 glass-strong rounded-3xl p-6 sm:p-8 border border-slate-200/70 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold text-amber-900">
              <HeartHandshake className="h-3.5 w-3.5 text-amber-600" />
              Akses Cepat Akun Demo (1 Klik)
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Uji Alur Pasien, Dokter, Psikolog & Ustadz
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Pilih salah satu akun simulasi di bawah ini untuk langsung mencoba alur penuh: skrining
              pasien → rekomendasi Chat & VC → tinjauan riwayat pasien oleh nakes/ustadz.
            </p>

            <div className="space-y-2.5 pt-1">
              {DEMO_ACCOUNTS.map((acc) => {
                const badgeColor =
                  acc.role === "patient"
                    ? "bg-teal-50 text-teal-800 border-teal-200"
                    : acc.role === "psychiatrist"
                      ? "bg-rose-50 text-rose-800 border-rose-200"
                      : acc.role === "psychologist"
                        ? "bg-indigo-50 text-indigo-800 border-indigo-200"
                        : "bg-amber-50 text-amber-900 border-amber-200";
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => handleQuickDemo(acc.id, acc.role)}
                    className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-teal-400 hover:shadow-sm transition-all group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn("rounded-lg border px-2 py-0.5 text-[10px] font-bold", badgeColor)}>
                        {acc.roleLabel}
                      </span>
                      <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <div className="mt-2 text-sm font-bold text-slate-900">{acc.name}</div>
                    <div className="text-[11px] text-slate-500">{acc.email}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 space-y-1.5">
            <div className="font-bold text-slate-800 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-teal-600" />
              Pemisahan Hak Akses Privasi
            </div>
            <p className="leading-relaxed">
              Tenaga kesehatan dan ustadz hanya dapat melihat riwayat pasien yang pernah ditangani
              atau yang telah memberikan <strong>persetujuan rujukan</strong>.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
