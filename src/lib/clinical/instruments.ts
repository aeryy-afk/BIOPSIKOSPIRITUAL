export type ScreeningMode = "biopsikospiritual_lengkap" | "dass21_terpadu" | "cepat_phq9_gad7";

export type RedFlagId =
  | "suicidal_ideation"
  | "psychosis_hallucination"
  | "seizure_acute"
  | "harm_others"
  | "acute_mania"
  | "substance_acute";

export type HelpSeekingFraming =
  | "medis_fisik"
  | "tekanan_psikologis"
  | "ujian_iman"
  | "gangguan_gaib"
  | "campuran";

export type UrgencyTier = "darurat" | "prioritas_tinggi" | "sedang" | "ringan_mandiri";

export type ReferralPathway =
  | "dokter_psikiater"
  | "psikolog_konselor"
  | "kolaborasi_spiritual_nakes";

export interface RedFlagQuestion {
  id: RedFlagId;
  code: string;
  title: string;
  question: string;
  examples: string;
  severity: "critical" | "high";
}

export interface LikertOption {
  value: number;
  label: string;
  shortLabel: string;
}

export interface InstrumentQuestion {
  index: number;
  text: string;
  subscale?: "depression" | "anxiety" | "stress";
  isRedFlagItem?: boolean;
}

export interface DomainQuestion {
  id: string;
  label: string;
  question: string;
  helper?: string;
  options: LikertOption[];
}

/* ─── WHO mhGAP & DSM-5 Red-Flag Gate (Layer 0) ───────────────────────── */
export const RED_FLAG_QUESTIONS: RedFlagQuestion[] = [
  {
    id: "suicidal_ideation",
    code: "mhGAP-SUI",
    title: "Pikiran Bunuh Diri / Menyakiti Diri",
    question:
      "Apakah dalam beberapa hari terakhir Anda memiliki pikiran, keinginan, atau rencana untuk mengakhiri hidup atau menyakiti diri sendiri?",
    examples: "Merasa lebih baik mati, mencari cara menyakiti diri, atau merasa sangat putus asa hingga ingin berhenti hidup.",
    severity: "critical",
  },
  {
    id: "psychosis_hallucination",
    code: "mhGAP-PSY",
    title: "Halusinasi atau Keyakinan Tidak Nyata",
    question:
      "Apakah Anda mendengar suara-suara yang tidak didengar orang lain, melihat bayangan/sosok yang tidak nyata, atau merasa ada kekuatan yang mengendalikan pikiran Anda?",
    examples: "Bisikan menyuruh sesuatu, merasa terus diawasi/dikejar tanpa bukti nyata, atau sulit membedakan nyata dan tidak.",
    severity: "critical",
  },
  {
    id: "seizure_acute",
    code: "mhGAP-EPI",
    title: "Kejang atau Penurunan Kesadaran",
    question:
      "Apakah Anda baru saja mengalami kejang, pingsan berulang, kebingungan mendadak, atau bicara tidak nyambung setelah sakit/cedera kepala?",
    examples: "Tubuh kaku/kelojotan, kehilangan kesadaran tiba-tiba, atau disorientasi waktu dan tempat secara mendadak.",
    severity: "critical",
  },
  {
    id: "harm_others",
    code: "mhGAP-AGG",
    title: "Risiko Membahayakan Orang Lain",
    question:
      "Apakah Anda merasakan dorongan kuat yang sulit dikendalikan untuk melukai orang lain atau merusak barang secara berbahaya?",
    examples: "Agitasi hebat, amarah meledak yang mengancam keselamatan diri atau keluarga sekitar.",
    severity: "critical",
  },
  {
    id: "acute_mania",
    code: "DSM5-MAN",
    title: "Gejala Episode Mania Akut",
    question:
      "Apakah selama beberapa hari berturut-turut Anda merasa energi meluap berlebihan, hampir tidak tidur sama sekali namun tetap merasa sangat bersemangat, bicara sangat cepat, atau mengambil keputusan impulsif berisiko?",
    examples: "Tidak tidur 2–3 hari tanpa rasa lelah, belanja/bertindak ekstrem, pikiran berlomba sangat cepat.",
    severity: "high",
  },
  {
    id: "substance_acute",
    code: "mhGAP-SUB",
    title: "Penggunaan Zat / Putus Zat Berat",
    question:
      "Apakah keluhan Anda saat ini disertai penggunaan alkohol, obat penenang tanpa resep, atau narkotika dengan gejala putus zat berat (gemetar hebat, keringat dingin, panik ekstrem)?",
    examples: "Gejala sakau/putus zat, konsumsi zat berlebih yang mengganggu kesadaran atau napas.",
    severity: "critical",
  },
];

/* ─── PHQ-9 (Kroenke et al., 2001) ────────────────────────────────────── */
export const PHQ9_OPTIONS: LikertOption[] = [
  { value: 0, label: "Tidak pernah sama sekali", shortLabel: "Tidak pernah" },
  { value: 1, label: "Beberapa hari", shortLabel: "Beberapa hari" },
  { value: 2, label: "Lebih dari separuh waktu", shortLabel: "> Separuh waktu" },
  { value: 3, label: "Hampir setiap hari", shortLabel: "Hampir setiap hari" },
];

export const PHQ9_QUESTIONS: InstrumentQuestion[] = [
  { index: 0, text: "Kurang minat atau kesenangan dalam melakukan berbagai hal" },
  { index: 1, text: "Merasa murung, tertekan, sedih, atau putus asa" },
  { index: 2, text: "Sulit tidur, sering terbangun di malam hari, atau tidur terlalu banyak" },
  { index: 3, text: "Merasa lelah atau kurang memiliki energi" },
  { index: 4, text: "Kurang nafsu makan atau justru makan berlebihan" },
  {
    index: 5,
    text: "Merasa buruk tentang diri sendiri — atau merasa gagal dan mengecewakan diri sendiri maupun keluarga",
  },
  { index: 6, text: "Kesulitan berkonsentrasi pada sesuatu, seperti membaca atau bekerja" },
  {
    index: 7,
    text: "Bergerak atau berbicara sangat lambat sehingga disadari orang lain, atau sebaliknya sangat gelisah dan tidak bisa diam",
  },
  {
    index: 8,
    text: "Pikiran bahwa lebih baik mati atau ingin menyakiti diri sendiri dengan cara apa pun",
    isRedFlagItem: true,
  },
];

/* ─── GAD-7 (Spitzer et al., 2006) ────────────────────────────────────── */
export const GAD7_QUESTIONS: InstrumentQuestion[] = [
  { index: 0, text: "Merasa gugup, cemas, atau sangat tegang" },
  { index: 1, text: "Tidak mampu menghentikan atau mengendalikan rasa khawatir" },
  { index: 2, text: "Terlalu banyak mengkhawatirkan berbagai macam hal" },
  { index: 3, text: "Sulit merasa santai atau rileks" },
  { index: 4, text: "Merasa sangat gelisah sehingga sulit untuk duduk diam" },
  { index: 5, text: "Menjadi mudah jengkel atau cepat tersinggung" },
  { index: 6, text: "Merasa takut seolah-olah sesuatu yang sangat buruk akan terjadi" },
];

/* ─── DASS-21 (Lovibond & Lovibond; Rizqaarrafi et al., 2026) ─────────── */
export const DASS21_OPTIONS: LikertOption[] = [
  { value: 0, label: "Tidak sesuai dengan saya sama sekali", shortLabel: "Tidak sesuai" },
  { value: 1, label: "Sesuai sampai tingkat tertentu / kadang-kadang", shortLabel: "Kadang" },
  { value: 2, label: "Cukup sering sesuai dengan saya", shortLabel: "Cukup sering" },
  { value: 3, label: "Sangat sesuai / hampir selalu saya alami", shortLabel: "Hampir selalu" },
];

export const DASS21_QUESTIONS: InstrumentQuestion[] = [
  { index: 0, subscale: "stress", text: "Saya merasa sulit untuk menenangkan diri" },
  { index: 1, subscale: "anxiety", text: "Saya menyadari mulut saya terasa kering" },
  { index: 2, subscale: "depression", text: "Saya sama sekali tidak dapat merasakan perasaan positif" },
  {
    index: 3,
    subscale: "anxiety",
    text: "Saya mengalami kesulitan bernapas (napas cepat atau sesak tanpa aktivitas berat)",
  },
  { index: 4, subscale: "depression", text: "Saya merasa sulit untuk berinisiatif melakukan sesuatu" },
  { index: 5, subscale: "stress", text: "Saya cenderung bereaksi berlebihan terhadap suatu situasi" },
  { index: 6, subscale: "anxiety", text: "Saya merasakan gemetar (misalnya pada tangan)" },
  { index: 7, subscale: "stress", text: "Saya merasa menghabiskan banyak energi karena rasa cemas" },
  {
    index: 8,
    subscale: "anxiety",
    text: "Saya khawatir terhadap situasi di mana saya mungkin panik dan mempermalukan diri sendiri",
  },
  { index: 9, subscale: "depression", text: "Saya merasa tidak ada hal yang dapat diharapkan di masa depan" },
  { index: 10, subscale: "stress", text: "Saya merasa diri saya menjadi mudah gelisah" },
  { index: 11, subscale: "stress", text: "Saya merasa sulit untuk bersantai" },
  { index: 12, subscale: "depression", text: "Saya merasa sedih dan tertekan" },
  {
    index: 13,
    subscale: "stress",
    text: "Saya tidak toleran terhadap segala sesuatu yang menghalangi hal yang sedang saya kerjakan",
  },
  { index: 14, subscale: "anxiety", text: "Saya merasa hampir panik" },
  { index: 15, subscale: "depression", text: "Saya tidak mampu merasa antusias terhadap apa pun" },
  { index: 16, subscale: "depression", text: "Saya merasa diri saya tidak berharga sebagai manusia" },
  { index: 17, subscale: "stress", text: "Saya merasa cukup mudah tersinggung" },
  {
    index: 18,
    subscale: "anxiety",
    text: "Saya menyadari detak jantung saya meningkat atau tidak teratur meski tidak beraktivitas fisik",
  },
  { index: 19, subscale: "anxiety", text: "Saya merasa takut tanpa alasan yang jelas" },
  { index: 20, subscale: "depression", text: "Saya merasa hidup ini tidak bermakna" },
];

/* ─── Dimensi Biologis & Konteks DSM-5 ────────────────────────────────── */
const STANDARD_FREQ_OPTIONS: LikertOption[] = [
  { value: 0, label: "Tidak ada / normal", shortLabel: "Tidak ada" },
  { value: 1, label: "Ringan / sesekali", shortLabel: "Ringan" },
  { value: 2, label: "Sedang / mengganggu aktivitas", shortLabel: "Sedang" },
  { value: 3, label: "Berat / hampir setiap hari", shortLabel: "Berat" },
];

export const BIOLOGICAL_QUESTIONS: DomainQuestion[] = [
  {
    id: "bio_sleep",
    label: "Pola Tidur",
    question: "Apakah Anda mengalami gangguan tidur menetap (sulit mulai tidur, sering terbangun dini hari, atau tidur berlebihan)?",
    options: STANDARD_FREQ_OPTIONS,
  },
  {
    id: "bio_appetite",
    label: "Nafsu Makan & Energi Fisik",
    question: "Apakah terjadi perubahan drastis pada nafsu makan, berat badan, atau kelelahan fisik yang tidak hilang meski sudah beristirahat?",
    options: STANDARD_FREQ_OPTIONS,
  },
  {
    id: "bio_somatic",
    label: "Gejala Somatik / Tubuh",
    question: "Apakah Anda sering merasakan keluhan fisik seperti jantung berdebar, sesak dada, sakit kepala tegang, mual, atau nyeri tubuh tanpa penyebab medis yang jelas?",
    options: STANDARD_FREQ_OPTIONS,
  },
  {
    id: "bio_medical_history",
    label: "Kondisi Medis / Obat",
    question: "Apakah keluhan psikologis Anda disertai kondisi medis kronis, gangguan tiroid/hormon, pascapersalinan, atau penggunaan obat/kafein berlebih?",
    options: [
      { value: 0, label: "Tidak ada riwayat terkait", shortLabel: "Tidak ada" },
      { value: 1, label: "Ada keluhan fisik ringan / pola hidup kurang teratur", shortLabel: "Ringan" },
      { value: 2, label: "Memiliki kondisi medis tertentu yang memengaruhi kondisi jiwa", shortLabel: "Ada kondisi" },
      { value: 3, label: "Kondisi medis kompleks / perlu evaluasi dokter & obat", shortLabel: "Kompleks" },
    ],
  },
  {
    id: "bio_functioning",
    label: "Fungsi Harian (DSM-5)",
    question: "Seberapa besar keluhan ini mengganggu pekerjaan, kuliah, ibadah harian, atau kemampuan merawat diri Anda?",
    options: [
      { value: 0, label: "Tidak mengganggu aktivitas harian", shortLabel: "Tidak mengganggu" },
      { value: 1, label: "Sedikit mengganggu tetapi masih bisa berjalan", shortLabel: "Sedikit" },
      { value: 2, label: "Cukup mengganggu kinerja dan relasi sehari-hari", shortLabel: "Cukup berat" },
      { value: 3, label: "Sangat mengganggu hingga tidak mampu beraktivitas normal", shortLabel: "Sangat berat" },
    ],
  },
  {
    id: "bio_duration",
    label: "Durasi Gejala (Kriteria DSM-5)",
    question: "Sudah berapa lama Anda merasakan keluhan utama ini secara konsisten?",
    helper: "Kriteria DSM-5 mempertimbangkan durasi minimal 2 minggu untuk evaluasi episode depresif.",
    options: [
      { value: 0, label: "Kurang dari 2 minggu", shortLabel: "< 2 minggu" },
      { value: 1, label: "2 sampai 4 minggu", shortLabel: "2–4 minggu" },
      { value: 2, label: "1 sampai 3 bulan", shortLabel: "1–3 bulan" },
      { value: 3, label: "Lebih dari 3 bulan (menetap/kronis)", shortLabel: "> 3 bulan" },
    ],
  },
];

/* ─── Dimensi Spiritual & Konteks Kultural (Van Denend 2022; Cooper & Wolfer 2024) ─ */
export const SPIRITUAL_QUESTIONS: DomainQuestion[] = [
  {
    id: "spi_meaning",
    label: "Makna & Harapan Hidup",
    question: "Seberapa sering Anda merasa kehilangan makna hidup, arah tujuan, atau harapan terhadap masa depan?",
    options: STANDARD_FREQ_OPTIONS,
  },
  {
    id: "spi_crisis",
    label: "Distres Spiritual / Rasa Bersalah",
    question: "Apakah Anda mengalami pergulatan batin terkait keyakinan, merasa berdosa berlebihan, merasa ditinggalkan Tuhan, atau tidak tenang secara rohani?",
    options: STANDARD_FREQ_OPTIONS,
  },
  {
    id: "spi_practice",
    label: "Ketenangan dalam Praktik Ibadah/Spiritual",
    question: "Apakah akhir-akhir ini Anda merasa sulit mendapatkan ketenangan saat beribadah, berdoa, zikir, meditasi, atau melakukan praktik spiritual Anda?",
    options: STANDARD_FREQ_OPTIONS,
  },
  {
    id: "spi_support",
    label: "Dukungan Keluarga & Komunitas",
    question: "Apakah Anda merasa terisolasi atau kurang mendapatkan dukungan yang aman dari keluarga, sahabat, atau lingkungan keagamaan/adat?",
    options: [
      { value: 0, label: "Dukungan keluarga & lingkungan sangat baik", shortLabel: "Sangat baik" },
      { value: 1, label: "Cukup didukung tetapi jarang bercerita", shortLabel: "Cukup" },
      { value: 2, label: "Merasa sulit dipahami atau takut mendapat stigma", shortLabel: "Takut stigma" },
      { value: 3, label: "Merasa sangat sendirian dan tidak punya tempat bercerita", shortLabel: "Terisolasi" },
    ],
  },
  {
    id: "spi_openness",
    label: "Preferensi Pendampingan Psikospiritual",
    question: "Seberapa nyaman Anda jika pendampingan kesehatan jiwa Anda turut memadukan pendekatan spiritual/keagamaan (seperti terapi SEFT, doa/refleksi makna, atau pendampingan pemuka agama yang bekerja sama dengan tenaga kesehatan)?",
    options: [
      { value: 0, label: "Lebih memilih pendekatan medis/psikologis saja", shortLabel: "Medis/Psiko saja" },
      { value: 1, label: "Netral / terbuka bila direkomendasikan", shortLabel: "Netral" },
      { value: 2, label: "Cukup terbantu dengan pendekatan psikospiritual", shortLabel: "Cukup nyaman" },
      { value: 3, label: "Sangat mengharapkan integrasi pendampingan spiritual & kesehatan", shortLabel: "Sangat mengharapkan" },
    ],
  },
];

export const HELP_SEEKING_FRAMING_OPTIONS: Array<{
  id: HelpSeekingFraming;
  title: string;
  desc: string;
}> = [
  {
    id: "medis_fisik",
    title: "Masalah Medis / Kondisi Tubuh",
    desc: "Saya merasa keluhan ini banyak dipengaruhi kelelahan fisik, saraf, tidur, atau gangguan medis.",
  },
  {
    id: "tekanan_psikologis",
    title: "Tekanan Hidup / Beban Psikologis",
    desc: "Saya memaknai ini sebagai stres akademik, pekerjaan, keluarga, trauma, atau kecemasan pikiran.",
  },
  {
    id: "ujian_iman",
    title: "Ujian Iman / Pergulatan Rohani",
    desc: "Saya memaknai kondisi ini sebagai ujian keimanan, kekosongan batin, atau butuh penguatan spiritual.",
  },
  {
    id: "gangguan_gaib",
    title: "Dugaan Gangguan Batin / Makhluk Gaib",
    desc: "Saya atau keluarga menduga ada gangguan non-medis/gaib, namun ingin tetap memastikan keamanan kesehatan jiwa.",
  },
  {
    id: "campuran",
    title: "Gabungan Fisik, Pikiran & Batin",
    desc: "Saya merasa ketiganya saling berkaitan dan membutuhkan pandangan yang utuh.",
  },
];

export const EMERGENCY_CONTACTS = [
  {
    name: "Layanan Gawat Darurat Nasional (PSC)",
    number: "119",
    note: "Darurat medis, kejang, risiko bunuh diri akut, atau butuh ambulans segera.",
  },
  {
    name: "Layanan Kesehatan Jiwa Kemenkes (SEJIWA / Healing119)",
    number: "119 ext 8",
    note: "Konseling krisis kesehatan jiwa dan panduan rujukan RS Jiwa/Puskesmas.",
  },
  {
    name: "IGD Rumah Sakit / Puskesmas Terdekat",
    number: "Datang Langsung",
    note: "Minta keluarga atau sahabat terdekat menemani Anda ke IGD terdekat sekarang.",
  },
];
