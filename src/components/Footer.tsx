import { Link } from "@tanstack/react-router";
import { AlertTriangle, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="mx-auto mt-24 max-w-7xl px-4 pb-12 no-print">
      <div className="glass-strong rounded-3xl p-8 md:p-12 border border-slate-200/70">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-bps text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">BIOPSIKOSPIRITUAL</h3>
                <p className="text-xs text-slate-500">
                  Platform Skrining & Triase Kesehatan Jiwa Terpadu
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed max-w-lg">
              Memandang manusia secara utuh dari dimensi <strong>biologis</strong>,{" "}
              <strong>psikologis</strong>, dan <strong>spiritual</strong> untuk meningkatkan ketepatan
              dan kecepatan langkah pertama mencari bantuan kesehatan jiwa di Indonesia, mendukung{" "}
              <strong>SDG 3</strong> serta sejalan dengan <strong>UU No. 17 Tahun 2023 Pasal 74</strong>.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">
              Modul Klinis
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/triase" className="hover:text-teal-700 transition-colors">
                  Triase Biopsikospiritual
                </Link>
              </li>
              <li>
                <Link to="/terapi" className="hover:text-teal-700 transition-colors">
                  Pendampingan SEFT & CBT
                </Link>
              </li>
              <li>
                <Link to="/ahli" className="hover:text-teal-700 transition-colors">
                  Direktori Ahli Lintas-Profesi
                </Link>
              </li>
              <li>
                <Link to="/panel-profesional" className="hover:text-teal-700 transition-colors">
                  Panel Validasi Profesional
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">
              Tata Kelola & Etika
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/edukasi" className="hover:text-teal-700 transition-colors">
                  Tinjauan Pustaka & Referensi
                </Link>
              </li>
              <li>
                <Link to="/riwayat" className="hover:text-teal-700 transition-colors">
                  Riwayat & Status Persetujuan
                </Link>
              </li>
              <li>Instrumen: PHQ-9, GAD-7, DASS-21</li>
              <li>Algoritma: WHO mhGAP & DSM-5</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} BIOPSIKOSPIRITUAL — Alat Bantu Pengambilan Keputusan Klinis.</p>
          <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Bukan pengganti diagnosis medis. Hasil skrining tetap dinilai profesional; rujukan hanya
              berjalan dengan persetujuan pengguna.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
