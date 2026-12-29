import { Link, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import {
  Activity,
  BookOpen,
  ClipboardCheck,
  HeartHandshake,
  History,
  Menu,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { isSupabaseConfigured } from "@/lib/supabase";

const NAV_ITEMS = [
  { to: "/beranda", label: "Beranda", icon: Activity },
  { to: "/triase", label: "Triase Terpadu", icon: ClipboardCheck },
  { to: "/terapi", label: "SEFT & CBT", icon: Sparkles },
  { to: "/ahli", label: "Ahli & Rujukan", icon: HeartHandshake },
  { to: "/panel-profesional", label: "Panel Profesional", icon: Stethoscope },
  { to: "/riwayat", label: "Riwayat", icon: History },
  { to: "/edukasi", label: "Landasan Klinis", icon: BookOpen },
] as const;

export function Header() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-5 pt-3 no-print">
      <div className="glass-strong mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-4 sm:px-6 py-2.5">
        {/* Brand */}
        <Link to="/beranda" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-bps text-white shadow-md shadow-teal-700/20 group-hover:scale-105 transition-transform">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900">
              BIOPSIKOSPIRITUAL
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
              <span>Triase Jiwa Terpadu</span>
              <span className="h-1 w-1 rounded-full bg-slate-300" />
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.2 font-semibold",
                  isSupabaseConfigured
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-800",
                )}
              >
                {isSupabaseConfigured ? "Supabase Live" : "Mode Demo Lokal"}
              </span>
            </div>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map(({ to, label }) => {
            const active =
              location.pathname === to || (to === "/beranda" && location.pathname === "/");
            return (
              <Link
                key={to}
                to={to}
                className={cn(
                  "px-3.5 py-2 rounded-xl text-xs font-semibold transition-all",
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
        <div className="flex items-center gap-2">
          <a
            href="tel:119"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100 transition-colors"
            title="Layanan Gawat Darurat / Sejiwa 119 ext 8"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span>Darurat 119</span>
          </a>

          <Link
            to="/triase"
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-gradient-bps px-4 py-2 text-xs font-bold text-white shadow-md shadow-teal-700/20 hover:opacity-95 transition-opacity"
          >
            Mulai Skrining
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden glass-strong mx-auto mt-2 max-w-7xl rounded-2xl p-3 space-y-1 shadow-xl">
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
          <a
            href="tel:119"
            className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white mt-2"
          >
            <PhoneCall className="h-4 w-4" />
            Layanan Darurat / Sejiwa 119
          </a>
        </div>
      )}
    </header>
  );
}
