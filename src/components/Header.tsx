import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  Activity,
  BookOpen,
  ClipboardCheck,
  HeartHandshake,
  History,
  LogIn,
  LogOut,
  Menu,
  MessageSquareHeart,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { isSupabaseConfigured } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

const NAV_ITEMS = [
  { to: "/beranda", label: "Beranda", icon: Activity },
  { to: "/triase", label: "Skrining", icon: ClipboardCheck },
  { to: "/konsultasi", label: "Chat & VC", icon: MessageSquareHeart },
  { to: "/terapi", label: "SEFT & CBT", icon: Sparkles },
  { to: "/ahli", label: "Ahli", icon: HeartHandshake },
  { to: "/panel-profesional", label: "Panel Nakes", icon: Stethoscope },
  { to: "/riwayat", label: "Riwayat", icon: History },
  { to: "/edukasi", label: "Ilmiah", icon: BookOpen },
] as const;

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isProfessional, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate({ to: "/login" });
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-5 pt-3 no-print">
      <div className="glass-strong mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-4 sm:px-5 py-2.5 gap-2">
        {/* Brand */}
        <Link to="/beranda" className="flex items-center gap-2.5 group shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-bps text-white shadow-md shadow-teal-700/20 group-hover:scale-105 transition-transform">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-sm font-bold tracking-tight text-slate-900">
              BIOPSIKOSPIRITUAL
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.2 font-semibold",
                  isSupabaseConfigured
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-800",
                )}
              >
                {isSupabaseConfigured ? "Supabase Live" : "Mode Demo"}
              </span>
            </div>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden xl:flex items-center gap-0.5">
          {NAV_ITEMS.map(({ to, label }) => {
            const active =
              location.pathname === to || (to === "/beranda" && location.pathname === "/");
            return (
              <Link
                key={to}
                to={to}
                className={cn(
                  "px-3 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap",
                  active
                    ? "bg-teal-600 text-white shadow-sm shadow-teal-600/25"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="tel:119"
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-2.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100 transition-colors"
            title="Layanan Gawat Darurat / Sejiwa 119 ext 8"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span>119</span>
          </a>

          {user ? (
            <div className="flex items-center gap-1.5">
              <Link
                to={isProfessional ? "/panel-profesional" : "/riwayat"}
                className={cn(
                  "hidden sm:inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors",
                  isProfessional
                    ? "border-indigo-200 bg-indigo-50 text-indigo-900 hover:bg-indigo-100"
                    : "border-teal-200 bg-teal-50 text-teal-900 hover:bg-teal-100",
                )}
              >
                {isProfessional ? (
                  <Stethoscope className="h-3.5 w-3.5 text-indigo-600" />
                ) : (
                  <User className="h-3.5 w-3.5 text-teal-600" />
                )}
                <span className="max-w-[130px] truncate">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar / Ganti Akun"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-red-600 hover:border-red-200 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-bps px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-teal-700/20 hover:opacity-95 transition-opacity"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Masuk</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="xl:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="xl:hidden glass-strong mx-auto mt-2 max-w-7xl rounded-2xl p-3 space-y-1 shadow-xl">
          {user && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 mb-2 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-900">{user.name}</div>
                <div className="text-[11px] text-slate-500">{user.roleLabel}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="text-xs font-bold text-red-600"
              >
                Ganti Akun
              </button>
            </div>
          )}
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active =
              location.pathname === to || (to === "/beranda" && location.pathname === "/");
            return (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors",
                  active ? "bg-teal-600 text-white" : "text-slate-700 hover:bg-slate-100",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
          {!user && (
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-bps px-4 py-2.5 text-sm font-bold text-white mt-2"
            >
              <LogIn className="h-4 w-4" />
              Masuk (Pasien / Nakes & Ustadz)
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
