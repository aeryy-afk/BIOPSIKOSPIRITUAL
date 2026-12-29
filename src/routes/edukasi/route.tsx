import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  ExternalLink,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export const Route = createFileRoute("/edukasi")({
  component: EdukasiPage,
});

const REFERENCES = [
  {
    citation:
      "Ahsanuddin et al. (2024). Bimbingan Psikospiritual menggunakan Terapi Spiritual Emotional Freedom Technique (SEFT) untuk Menurunkan Tingkat Kecemasan Santri Baru Pondok Pesantren As-Salma Jombang. Tifani: Jurnal Penelitian dan Pengabdian Kepada Masyarakat.",
    url: "https://tifani.org/index.php/tifani/article/view/188",
  },
  {
    citation:
      "Chik, H., Sa’ari, C. Z., & Chin, L. E. (2017). Peranan spiritual dalam rawatan paliatif. Jurnal Akidah & Pemikiran Islam, 19(2), 107–142.",
    url: "https://doi.org/10.22452/afkar.vol19no2.4",
  },
  {
    citation:
      "Cooper, Z. W., & Wolfer, T. A. (2023/2024). Conceptualizing the Biopsychosocial-Spiritual health influences of adverse childhood experiences and the application of primary care behavioral health for their treatment. Journal of Religion and Health, 63(1), 619–639.",
    url: "https://doi.org/10.1007/s10943-023-01928-y",
  },
  {
    citation:
      "Keulen, A. J. B., Koelen, J., Eurelings-Bontekoe, L., Hoekstra-Oomen, C., & Glas, G. (2023). The evaluation of religious and spirituality-based therapy compared to standard treatment in mental health care: A multi-level meta-analysis of randomized controlled trials. Psychotherapy Research, 34(3), 339–352.",
    url: "https://doi.org/10.1080/10503307.2023.2241626",
  },
  {
    citation:
      "Kroenke, K., Spitzer, R. L., & Williams, J. B. W. (2001). The PHQ-9: Validity of a brief depression severity measure. Journal of General Internal Medicine, 16(9), 606–613.",
    url: "https://doi.org/10.1046/j.1525-1497.2001.016009606.x",
  },
  {
    citation:
      "Republik Indonesia. (2023). Undang-Undang Nomor 17 Tahun 2023 tentang Kesehatan (Pasal 74 tentang Kesehatan Jiwa). JDIH Kementerian Kesehatan RI.",
    url: "https://jdih.kemkes.go.id/documents/undang-undang-nomor-17-tahun-2023",
  },
  {
    citation:
      "Rizqaarrafi, A. M. Z., Mumpuni, R., & Nurlaili, A. L. (2026). Implementasi Forward-Chaining dalam Penentuan Rekomendasi Self-Care Berbasis DASS-21. INTEGER: Journal of Information Technology, 11(2).",
    url: "https://doi.org/10.31284/j.integer.2026.v11i2.9161",
  },
  {
    citation:
      "Saparudin, I. F., & Soh, S. N. C. (2019). Elemen Psiko-Spiritual dalam Menangani Delinkuensi Remaja. Human Sustainability Procedia, 417–422.",
    url: "https://periodical.uthm.edu.my/index.php/hsp/article/view/1246",
  },
  {
    citation:
      "Schwinghammer, T. L., DiPiro, J. T., Ellingrod, V., & DiPiro, C. V. (2023). DiPiro’s Pharmacotherapy Handbook, 12th Edition (Kriteria DSM-5). McGraw Hill Professional.",
  },
  {
    citation:
      "Spitzer, R. L., Kroenke, K., Williams, J. B. W., & Löwe, B. (2006). A brief measure for assessing generalized anxiety disorder: the GAD-7. Archives of Internal Medicine, 166(10), 1092–1097.",
    url: "https://doi.org/10.1001/archinte.166.10.1092",
  },
  {
    citation:
      "Suyani, S., & Wardaningsih, S. (2023). Spiritual Therapy Approach toward People with Mental Disorder: Literature Review. Jurnal Aisyah: Jurnal Ilmu Kesehatan, 8(2), 533–540.",
    url: "https://doi.org/10.30604/jika.v8i2.1998",
  },
  {
    citation:
      "Van Denend, J., Ford, K., Berg, P., Edens, E. L., & Cooke, J. (2022). The body, the mind, and the spirit: including the spiritual domain in mental health care. Journal of Religion and Health, 61(5), 3571–3588.",
    url: "https://doi.org/10.1007/s10943-022-01609-2",
  },
  {
    citation:
      "World Health Organization. (2016/2019). mhGAP Intervention Guide — Version 2.0 for mental, neurological and substance use disorders in non-specialized health settings.",
    url: "https://www.who.int/publications/i/item/9789241549790",
  },
];

function EdukasiPage() {
  return (
    <div className="space-y-8 pb-16">
      <div className="glass-strong rounded-3xl p-6 sm:p-10 border border-indigo-200/70">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 border border-indigo-200 px-3.5 py-1 text-xs font-bold text-indigo-800">
          <BookOpen className="h-3.5 w-3.5" />
          <span>Tinjauan Pustaka, Standar Klinis & Etika</span>
        </div>
        <h1 className="mt-3 font-display text-2xl sm:text-4xl font-bold text-slate-900">
          Landasan Ilmiah & Klinis BIOPSIKOSPIRITUAL
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
          Seluruh algoritma skrining, aturan keselamatan tanda bahaya, dan pendampingan
          psikospiritual pada platform ini dibangun berdasarkan literatur medis, psikologi klinis,
          regulasi kesehatan Indonesia, serta pedoman WHO mhGAP.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="glass-strong rounded-3xl p-6 sm:p-7 border border-teal-200/70 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700">
            <Scale className="h-4 w-4" />
            1. Kesehatan Jiwa dalam Pandangan Biopsikospiritual
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Berdasarkan <strong>UU No. 17 Tahun 2023 Pasal 74 tentang Kesehatan</strong>, kesehatan
            jiwa adalah kondisi kesejahteraan mental yang memungkinkan individu mengenali
            kemampuannya, mengatasi tekanan kehidupan, bekerja produktif, dan berkontribusi sosial.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            Van Denend et al. (2022) serta Cooper & Wolfer (2024) menunjukkan bahwa dimensi
            spiritual (keyakinan, makna hidup, harapan, dan praktik keagamaan) relevan untuk
            memahami pengalaman depresi, kehilangan, dan keputusasaan sehingga asesmen lebih utuh.
          </p>
        </div>

        <div className="glass-strong rounded-3xl p-6 sm:p-7 border border-amber-200/70 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
            <Sparkles className="h-4 w-4" />
            2. Pengembangan Pendekatan Psikospiritual & SEFT
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Suyani & Wardaningsih (2023) melaporkan bahwa terapi spiritual membantu meningkatkan
            emosi positif dan menurunkan kecemasan maupun depresi. Meta-analisis Keulen et al.
            (2023) menegaskan relevansi integrasi terapi berbasis agama/spiritualitas dalam layanan
            yang berpusat pada individu.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            Penerapan <strong>SEFT (Spiritual Emotional Freedom Technique)</strong> oleh Ahsanuddin
            et al. (2024) menunjukkan penurunan tingkat kecemasan melalui penggabungan kepasrahan
            spiritual dan ketukan titik meridian.
          </p>
        </div>

        <div className="md:col-span-2 glass-strong rounded-3xl p-6 sm:p-7 border border-indigo-200/70 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
            <ShieldCheck className="h-4 w-4" />
            3. Arsitektur Skrining & Triase (PHQ-9, GAD-7, DASS-21, DSM-5 & WHO mhGAP)
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs text-slate-600">
            <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-1">
              <div className="font-bold text-slate-900">WHO mhGAP v2.0</div>
              <p>
                Gerbang keselamatan prioritas pertama untuk mendeteksi bunuh diri (SUI), psikosis/halusinasi
                (PSY), kejang (EPI), dan penyalahgunaan zat (SUB).
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-1">
              <div className="font-bold text-slate-900">PHQ-9 & GAD-7</div>
              <p>
                Mengukur keparahan gejala depresi (0–27) dan kecemasan umum (0–21), dilengkapi
                deteksi otomatis red flag pada PHQ-9 Item #9.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-1">
              <div className="font-bold text-slate-900">DASS-21 & Forward-Chaining</div>
              <p>
                Mengukur Depresi, Kecemasan, dan Stres (skor ×2) serta memetakan rekomendasi
                self-care & jalur rujukan secara transparan (Rizqaarrafi et al., 2026).
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-1">
              <div className="font-bold text-slate-900">Kriteria DSM-5</div>
              <p>
                Mempertimbangkan durasi gejala (≥ 2 minggu), gangguan fungsi harian, serta skrining
                indikator episode mania/bipolar (Schwinghammer et al., 2023).
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Daftar Pustaka */}
      <div className="glass-strong rounded-3xl p-6 sm:p-8 border border-slate-200/70 space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900">Daftar Pustaka</h2>
        <ol className="space-y-3 list-decimal pl-5 text-xs sm:text-sm text-slate-700 leading-relaxed">
          {REFERENCES.map((ref) => (
            <li key={ref.citation}>
              <span>{ref.citation}</span>{" "}
              {ref.url && (
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
                >
                  Tautan <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </li>
          ))}
        </ol>

        <div className="pt-4">
          <Link
            to="/triase"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-bps px-6 py-3 text-sm font-bold text-white"
          >
            <ClipboardCheck className="h-4 w-4" />
            Coba Skrining & Triase Terpadu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
