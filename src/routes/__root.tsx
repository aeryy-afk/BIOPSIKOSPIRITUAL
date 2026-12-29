import { Outlet, Link, createRootRoute, useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AuroraBackground } from "@/components/AuroraBackground";
import { AuthProvider } from "@/contexts/AuthContext";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="glass-strong max-w-md rounded-3xl p-10 text-center">
        <h1 className="font-display text-6xl font-bold text-teal-700">404</h1>
        <h2 className="mt-3 text-xl font-bold text-slate-900">Halaman tidak ditemukan</h2>
        <p className="mt-2 text-sm text-slate-600">
          Tautan yang Anda tuju tidak tersedia di platform BIOPSIKOSPIRITUAL.
        </p>
        <Link
          to="/beranda"
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-gradient-bps px-5 py-2.5 text-sm font-semibold text-white"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootComponent() {
  const location = useLocation();
  const isLoginPage = location.pathname === "/login";

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname]);

  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col">
        <AuroraBackground />
        {!isLoginPage && <Header />}
        <main
          className={
            isLoginPage
              ? "flex-1 flex items-center justify-center px-4 py-10"
              : "flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 pt-24 pb-10"
          }
        >
          <Outlet />
        </main>
        {!isLoginPage && <Footer />}
      </div>
    </AuthProvider>
  );
}
