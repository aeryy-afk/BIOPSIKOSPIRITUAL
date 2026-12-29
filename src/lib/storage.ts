import { supabase, isSupabaseConfigured } from "./supabase";
import type { ReferralPathway, TriageOutput, UrgencyTier } from "./clinical/triageEngine";

export interface Practitioner {
  id: string;
  name: string;
  title: string;
  pathway: ReferralPathway;
  credentialCode: string; // STR / SIPP / Surat Tugas Lembaga
  institution: string;
  city: string;
  experienceYears: number;
  collaboratesWithMedical: boolean;
  collaborationPartner?: string;
  focusAreas: string[];
  availableSchedule: string;
  consultationMode: "Online & Tatap Muka" | "Online" | "Tatap Muka";
  bio: string;
  isVerified: boolean;
}

export interface StoredAssessment {
  id: string;
  createdAt: string;
  patientAlias: string;
  ageGroup: string;
  result: TriageOutput;
  clinicalStatus: "pending_review" | "reviewed" | "escalated";
  professionalNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  assignedPractitionerId?: string;
}

export interface StoredReferral {
  id: string;
  assessmentId: string;
  createdAt: string;
  patientAlias: string;
  urgency: UrgencyTier;
  targetPathway: ReferralPathway;
  practitionerId: string;
  practitionerName: string;
  userConsentGiven: boolean;
  consentTimestamp: string;
  consentScope: string;
  status: "menunggu_validasi" | "disetujui_profesional" | "eskalasi_medis" | "selesai";
  clinicalReviewNote?: string;
  reviewedBy?: string;
}

export interface StoredTherapySession {
  id: string;
  createdAt: string;
  patientAlias?: string;
  modality: "SEFT" | "CBT";
  exerciseTitle: string;
  sudsBefore: number;
  sudsAfter: number;
  reflectionNote?: string;
}

export interface ConsultationMessage {
  id: string;
  createdAt: string;
  patientAlias: string;
  practitionerId: string;
  practitionerName: string;
  senderRole: "patient" | "professional" | "system";
  senderName: string;
  text: string;
  type: "chat" | "vc_summary" | "treatment_plan";
}

export interface TreatmentPlanRecord {
  id: string;
  createdAt: string;
  assessmentId: string;
  patientAlias: string;
  practitionerId: string;
  practitionerName: string;
  practitionerRole: "psychiatrist" | "psychologist" | "spiritual_counselor";
  workingImpression: string;
  treatmentApproach: string;
  medicationPlan?: string;
  psychospiritualPlan?: string;
  followUpSchedule?: string;
}

const KEYS = {
  assessments: "bps_assessments_v2",
  referrals: "bps_referrals_v2",
  therapy: "bps_therapy_sessions_v2",
  messages: "bps_consultation_messages_v2",
  plans: "bps_treatment_plans_v2",
  seeded: "bps_demo_seeded_v2",
};

/* ─── Seed Practitioners (Lintas Profesi: Psikiater, Psikolog, Pemuka Agama/Adat + Nakes) ── */
export const DEMO_PRACTITIONERS: Practitioner[] = [
  {
    id: "prac-psikiater-1",
    name: "dr. Ratna Kusumawati, Sp.KJ",
    title: "Dokter Spesialis Kedokteran Jiwa (Psikiater)",
    pathway: "dokter_psikiater",
    credentialCode: "STR 34.2.1.601.2.21.084219",
    institution: "RSJ Grhasia & Jejaring Rujukan DIY",
    city: "Yogyakarta",
    experienceYears: 11,
    collaboratesWithMedical: true,
    focusAreas: ["Depresi Berat", "Bipolar (DSM-5)", "Krisis Bunuh Diri", "Farmakoterapi & Tidur"],
    availableSchedule: "Senin–Jumat, 09.00–16.00 WIB",
    consultationMode: "Online & Tatap Muka",
    bio: "Berpengalaman dalam triase krisis berbasis WHO mhGAP dan tata laksana farmakoterapi serta rujukan kolaboratif dengan psikolog klinis.",
    isVerified: true,
  },
  {
    id: "prac-psikiater-2",
    name: "dr. Ahmad Fauzan, Sp.KJ, M.Kes",
    title: "Psikiater & Konsultan Psikiatri Biopsikospiritual",
    pathway: "dokter_psikiater",
    credentialCode: "STR 33.1.1.601.3.20.119402",
    institution: "RS Akademik UGM / Klinik Jiwa Terpadu",
    city: "Sleman, DIY",
    experienceYears: 9,
    collaboratesWithMedical: true,
    focusAreas: ["Psikosomatis", "Gangguan Cemas Berat", "Integrasi Medis-Spiritual", "Evaluasi Zat"],
    availableSchedule: "Selasa–Sabtu, 13.00–19.00 WIB",
    consultationMode: "Online & Tatap Muka",
    bio: "Menggabungkan asesmen biomedis berbasis bukti dengan kepekaan budaya dan spiritual pasien di Indonesia.",
    isVerified: true,
  },
  {
    id: "prac-psikolog-1",
    name: "Nadia Putri Larasati, M.Psi., Psikolog",
    title: "Psikolog Klinis Dewasa & Remaja (Puskesmas & Klinis)",
    pathway: "psikolog_konselor",
    credentialCode: "SIPP 1842-22-2-1",
    institution: "Puskesmas Depok III & Biro Psikologi Ruang Tenang",
    city: "Yogyakarta",
    experienceYears: 7,
    collaboratesWithMedical: true,
    focusAreas: ["CBT", "Depresi Usia 15–24 Tahun", "Kecemasan Akademik", "Regulasi Emosi"],
    availableSchedule: "Senin–Sabtu, 10.00–18.00 WIB",
    consultationMode: "Online & Tatap Muka",
    bio: "Fokus menangani kelompok usia dewasa muda dan mahasiswa dengan pendekatan CBT terstruktur serta asesmen PHQ-9, GAD-7, dan DASS-21.",
    isVerified: true,
  },
  {
    id: "prac-psikolog-2",
    name: "Bagas Prakoso, M.Psi., Psikolog",
    title: "Psikolog Klinis & Praktisi Psikospiritual",
    pathway: "psikolog_konselor",
    credentialCode: "SIPP 2091-23-2-1",
    institution: "Klinik Kesehatan Jiwa Harmoni",
    city: "Surabaya",
    experienceYears: 6,
    collaboratesWithMedical: true,
    focusAreas: ["Stres Kerja & Burnout", "Terapi DASS-21", "SEFT Terintegrasi", "Trauma Ringan"],
    availableSchedule: "Senin–Jumat, 14.00–20.00 WIB",
    consultationMode: "Online",
    bio: "Mengintegrasikan terapi perilaku kognitif dengan intervensi psikospiritual berbasis bukti untuk pemulihan kecemasan dan stres.",
    isVerified: true,
  },
  {
    id: "prac-spiritual-1",
    name: "Ust. Dr. H. Miftahul Huda, M.Ag.",
    title: "Konselor Psikospiritual Islam & Praktisi SEFT",
    pathway: "kolaborasi_spiritual_nakes",
    credentialCode: "Sertifikasi Konseling Rohani & SEFT-ID #412",
    institution: "Pusat Bimbingan Psikospiritual Nusantara (Mitra RSJ & Psikolog)",
    city: "Yogyakarta",
    experienceYears: 12,
    collaboratesWithMedical: true,
    collaborationPartner: "Bermitra dengan dr. Ahmad Fauzan, Sp.KJ & Nadia Putri, M.Psi.",
    focusAreas: ["Terapi SEFT", "Distres Eksistensial & Ujian Iman", "Edukasi Keluarga Anti-Stigma", "Rujukan Aman Nakes"],
    availableSchedule: "Senin, Rabu, Jumat, 16.00–20.00 WIB",
    consultationMode: "Online & Tatap Muka",
    bio: "Mendampingi jemaah dan pasien yang memaknai keluhan batin melalui sudut pandang keimanan, sambil mengedukasi dan merujuk ke psikiater/psikolog bila ditemukan indikasi klinis.",
    isVerified: true,
  },
  {
    id: "prac-spiritual-2",
    name: "Pdt. Yohanes Adi Wibowo, M.Th., M.Psi.",
    title: "Konselor Pastoral & Pendamping Kesehatan Jiwa Komunitas",
    pathway: "kolaborasi_spiritual_nakes",
    credentialCode: "SK Pelayanan Pastoral & Konseling Klinis #208",
    institution: "Lembaga Pastoral Peduli Jiwa (Mitra Puskesmas)",
    city: "Semarang",
    experienceYears: 10,
    collaboratesWithMedical: true,
    collaborationPartner: "Bermitra dengan Psikolog Klinis Puskesmas & RS Daerah",
    focusAreas: ["Konseling Pastoral", "Kedukaan & Makna Hidup", "Pemulihan Harapan", "Kolaborasi Nakes"],
    availableSchedule: "Selasa & Kamis, 15.00–19.00 WIB",
    consultationMode: "Online & Tatap Muka",
    bio: "Menghadirkan ruang aman berbasis iman dan kasih tanpa penghakiman, terhubung langsung dengan jejaring psikolog dan dokter bila diperlukan.",
    isVerified: true,
  },
  {
    id: "prac-spiritual-3",
    name: "Ki Suryo Pranoto & Tim Kader Jiwa Adat",
    title: "Tokoh Adat & Pendamping Kultural Kesehatan Jiwa",
    pathway: "kolaborasi_spiritual_nakes",
    credentialCode: "Kader Mitra Kesehatan Jiwa Masyarakat (Kemenkes/Dinkes)",
    institution: "Paguyuban Budaya Sehat Jiwa (Mitra Puskesmas Setempat)",
    city: "Solo / Jawa Tengah",
    experienceYears: 14,
    collaboratesWithMedical: true,
    collaborationPartner: "Bermitra dengan dr. Ratna Kusumawati, Sp.KJ (Skrining Red Flag Wajib)",
    focusAreas: ["Pendampingan Kultural", "Mediasi Keluarga", "Jembatan ke Layanan Medis", "Anti-Pasung"],
    availableSchedule: "Rabu–Sabtu, 09.00–15.00 WIB",
    consultationMode: "Tatap Muka",
    bio: "Membantu masyarakat yang masih mempercayai pendekatan adat/tradisional agar tetap mendapatkan skrining medis yang aman dan bebas stigma.",
    isVerified: true,
  },
];

function createDemoSeedData(): {
  assessments: StoredAssessment[];
  referrals: StoredReferral[];
  therapy: StoredTherapySession[];
  messages: ConsultationMessage[];
  plans: TreatmentPlanRecord[];
} {
  const now = Date.now();

  const demoAssessment1: StoredAssessment = {
    id: "asm-demo-001",
    createdAt: new Date(now - 1000 * 60 * 45).toISOString(),
    patientAlias: "R. Pratama (Mahasiswa, 21 th)",
    ageGroup: "15–24 tahun",
    clinicalStatus: "reviewed",
    reviewedBy: "dr. Ratna Kusumawati, Sp.KJ",
    reviewedAt: new Date(now - 1000 * 60 * 20).toISOString(),
    assignedPractitionerId: "prac-psikiater-1",
    professionalNote:
      "Pasien sudah menjalani konsultasi VC awal. Risiko bunuh diri terkelola dengan safety plan keluarga; dijadwalkan kontrol evaluasi medis & pertimbangan SSRI dosis awal.",
    result: {
      mode: "biopsikospiritual_lengkap",
      urgency: "darurat",
      urgencyLabel: "DARURAT KLINIS — Butuh Penanganan Medis Segera",
      urgencyDescription:
        "Terdeteksi tanda bahaya berdasarkan protokol keselamatan WHO mhGAP (PHQ-9 Item #9 aktif).",
      primaryPathway: "dokter_psikiater",
      secondaryPathways: ["psikolog_konselor"],
      redFlagsTriggered: [
        {
          id: "suicidal_ideation",
          code: "mhGAP-SUI / PHQ9-9",
          title: "Pikiran Bunuh Diri / Menyakiti Diri (Terdeteksi pada PHQ-9 Item #9)",
          source: "PHQ9-Item9",
        },
      ],
      hasCriticalRedFlag: true,
      dimensions: {
        biological: { score: 72, label: "Tinggi" },
        psychological: { score: 63, label: "Sedang" },
        spiritual: { score: 58, label: "Sedang", opennessScore: 67 },
      },
      scores: {
        phq9: { score: 17, maxScore: 27, severityKey: "cukup_berat", severityLabel: "Cukup Berat", item9Score: 2 },
        gad7: { score: 13, maxScore: 21, severityKey: "sedang", severityLabel: "Sedang" },
      },
      framing: "campuran",
      dominantFactor: {
        primaryDimension: "biologis",
        title: "Dominan Faktor Biologis / Somatik & Risiko Krisis",
        summary:
          "Gangguan tidur berat, kelelahan ekstrem, dan gejala depresi cukup berat dengan item keselamatan aktif memerlukan evaluasi medis segera.",
        treatmentApproachTitle: "Pendekatan Medis / Psikiatris (Evaluasi Dokter & Pertimbangan Terapi Obat)",
        treatmentApproachDetail:
          "Konsultasi langsung dengan Dokter/Psikiater untuk asesmen krisis dan pertimbangan farmakoterapi bila diperlukan.",
        medicationConsideration: true,
      },
      clinicalRationale: [
        "Aturan Keselamatan WHO mhGAP aktif: terdeteksi 1 tanda bahaya klinis (mhGAP-SUI / PHQ9-9).",
        "Skor PHQ-9 = 17 (Cukup Berat) dengan gangguan tidur & konsentrasi > 2 minggu.",
      ],
      dsm5AndMhgapNotes: [
        "WHO mhGAP v2.0: Prioritaskan asesmen keselamatan akut (SUI) dan rujukan darurat.",
      ],
      recommendedSelfCare: [],
      emergencyContacts: [],
      governance: {
        isDecisionSupportOnly: true,
        requiresProfessionalValidation: true,
        referralRequiresUserConsent: true,
      },
    },
  };

  const demoAssessment2: StoredAssessment = {
    id: "asm-demo-002",
    createdAt: new Date(now - 1000 * 60 * 180).toISOString(),
    patientAlias: "S. Aminah (23 th)",
    ageGroup: "15–24 tahun",
    clinicalStatus: "reviewed",
    reviewedBy: "Ust. Dr. H. Miftahul Huda, M.Ag.",
    reviewedAt: new Date(now - 1000 * 60 * 120).toISOString(),
    assignedPractitionerId: "prac-spiritual-1",
    professionalNote:
      "Telah dilakukan sesi bimbingan psikospiritual & SEFT putaran 1 via VC. Tidak ditemukan red flag; dijadwalkan pemantauan bersama Psikolog Nadia bila skor GAD-7 belum turun dalam 2 minggu.",
    result: {
      mode: "biopsikospiritual_lengkap",
      urgency: "sedang",
      urgencyLabel: "Sedang — Rujukan Kolaborasi Spiritual & Tenaga Kesehatan",
      urgencyDescription:
        "Dimensi spiritual dan pemaknaan keimanan sangat menonjol tanpa tanda bahaya medis akut.",
      primaryPathway: "kolaborasi_spiritual_nakes",
      secondaryPathways: ["psikolog_konselor"],
      redFlagsTriggered: [],
      hasCriticalRedFlag: false,
      dimensions: {
        biological: { score: 33, label: "Ringan" },
        psychological: { score: 48, label: "Sedang" },
        spiritual: { score: 75, label: "Tinggi", opennessScore: 100 },
      },
      scores: {
        phq9: { score: 10, maxScore: 27, severityKey: "sedang", severityLabel: "Sedang", item9Score: 0 },
        gad7: { score: 11, maxScore: 21, severityKey: "sedang", severityLabel: "Sedang" },
      },
      framing: "ujian_iman",
      dominantFactor: {
        primaryDimension: "spiritual",
        title: "Dominan Faktor Spiritual & Makna Hidup",
        summary:
          "Distres eksistensial, rasa bersalah spiritual, dan kesulitan tenang dalam ibadah mendominasi keluhan tanpa red flag medis.",
        treatmentApproachTitle:
          "Pendekatan Psikospiritual Kolaboratif (Pemuka Agama/Ustadz + SEFT + Pengawasan Nakes)",
        treatmentApproachDetail:
          "Pendampingan rohani & SEFT bersama Ustadz/Konselor Psikospiritual yang berkolaborasi dengan Psikolog Klinis.",
        medicationConsideration: false,
      },
      clinicalRationale: [
        "Distres/kebutuhan dimensi spiritual menonjol (75/100) dengan pemaknaan ujian iman.",
        "Tidak ada red flag mhGAP; kolaborasi konselor psikospiritual & psikolog klinis direkomendasikan.",
      ],
      dsm5AndMhgapNotes: [
        "Tidak ditemukan red flag mhGAP. Rujukan kolaboratif tetap dipantau oleh psikolog klinis.",
      ],
      recommendedSelfCare: [],
      emergencyContacts: [],
      governance: {
        isDecisionSupportOnly: true,
        requiresProfessionalValidation: true,
        referralRequiresUserConsent: true,
      },
    },
  };

  const demoAssessment3: StoredAssessment = {
    id: "asm-demo-003",
    createdAt: new Date(now - 1000 * 60 * 360).toISOString(),
    patientAlias: "D. Nugroho (Karyawan, 27 th)",
    ageGroup: "25–34 tahun",
    clinicalStatus: "reviewed",
    reviewedBy: "Nadia Putri Larasati, M.Psi., Psikolog",
    reviewedAt: new Date(now - 1000 * 60 * 300).toISOString(),
    assignedPractitionerId: "prac-psikolog-1",
    professionalNote:
      "Pasien mengalami kecemasan kerja sedang (GAD-7 = 12). Dimulai intervensi CBT (Thought Record + Pernapasan 4-7-8) selama 4 sesi.",
    result: {
      mode: "biopsikospiritual_lengkap",
      urgency: "sedang",
      urgencyLabel: "Sedang — Disarankan Konsultasi Psikolog Klinis / Konselor",
      urgencyDescription:
        "Gejala psikologis berada pada tingkat sedang tanpa tanda bahaya medis akut.",
      primaryPathway: "psikolog_konselor",
      secondaryPathways: ["kolaborasi_spiritual_nakes"],
      redFlagsTriggered: [],
      hasCriticalRedFlag: false,
      dimensions: {
        biological: { score: 44, label: "Sedang" },
        psychological: { score: 57, label: "Sedang" },
        spiritual: { score: 33, label: "Ringan", opennessScore: 67 },
      },
      scores: {
        phq9: { score: 9, maxScore: 27, severityKey: "ringan", severityLabel: "Ringan", item9Score: 0 },
        gad7: { score: 12, maxScore: 21, severityKey: "sedang", severityLabel: "Sedang" },
      },
      framing: "tekanan_psikologis",
      dominantFactor: {
        primaryDimension: "psikologis",
        title: "Dominan Faktor Psikologis & Emosional",
        summary:
          "Tekanan target kerja dan pola kekhawatiran berulang menjadi pemicu utama gejala kecemasan sedang.",
        treatmentApproachTitle:
          "Pendekatan Psikologis Terstruktur (Psikolog Klinis / Konselor + CBT & SEFT)",
        treatmentApproachDetail:
          "Sesi psikoterapi CBT via Chat/VC bersama Psikolog Klinis untuk menata ulang pola pikir cemas.",
        medicationConsideration: false,
      },
      clinicalRationale: [
        "Beban psikologis sedang (57/100) dengan durasi > 2 minggu tanpa red flag medis.",
      ],
      dsm5AndMhgapNotes: [
        "WHO mhGAP: Psikoterapi CBT terstruktur adalah lini pertama pada kecemasan sedang.",
      ],
      recommendedSelfCare: [],
      emergencyContacts: [],
      governance: {
        isDecisionSupportOnly: true,
        requiresProfessionalValidation: true,
        referralRequiresUserConsent: true,
      },
    },
  };

  const demoReferrals: StoredReferral[] = [
    {
      id: "ref-demo-001",
      assessmentId: "asm-demo-001",
      createdAt: new Date(now - 1000 * 60 * 40).toISOString(),
      patientAlias: "R. Pratama (Mahasiswa, 21 th)",
      urgency: "darurat",
      targetPathway: "dokter_psikiater",
      practitionerId: "prac-psikiater-1",
      practitionerName: "dr. Ratna Kusumawati, Sp.KJ",
      userConsentGiven: true,
      consentTimestamp: new Date(now - 1000 * 60 * 40).toISOString(),
      consentScope:
        "Berbagi ringkasan skor PHQ-9/GAD-7, profil biopsikospiritual, dan red flag untuk evaluasi klinis.",
      status: "disetujui_profesional",
      clinicalReviewNote: demoAssessment1.professionalNote,
      reviewedBy: "dr. Ratna Kusumawati, Sp.KJ",
    },
    {
      id: "ref-demo-002",
      assessmentId: "asm-demo-002",
      createdAt: new Date(now - 1000 * 60 * 170).toISOString(),
      patientAlias: "S. Aminah (23 th)",
      urgency: "sedang",
      targetPathway: "kolaborasi_spiritual_nakes",
      practitionerId: "prac-spiritual-1",
      practitionerName: "Ust. Dr. H. Miftahul Huda, M.Ag.",
      userConsentGiven: true,
      consentTimestamp: new Date(now - 1000 * 60 * 170).toISOString(),
      consentScope:
        "Berbagi ringkasan skrining untuk pendampingan psikospiritual SEFT kolaboratif bersama psikolog.",
      status: "disetujui_profesional",
      clinicalReviewNote: demoAssessment2.professionalNote,
      reviewedBy: "Ust. Dr. H. Miftahul Huda, M.Ag.",
    },
    {
      id: "ref-demo-003",
      assessmentId: "asm-demo-003",
      createdAt: new Date(now - 1000 * 60 * 350).toISOString(),
      patientAlias: "D. Nugroho (Karyawan, 27 th)",
      urgency: "sedang",
      targetPathway: "psikolog_konselor",
      practitionerId: "prac-psikolog-1",
      practitionerName: "Nadia Putri Larasati, M.Psi., Psikolog",
      userConsentGiven: true,
      consentTimestamp: new Date(now - 1000 * 60 * 350).toISOString(),
      consentScope: "Berbagi ringkasan skrining untuk sesi konseling & terapi CBT.",
      status: "disetujui_profesional",
      clinicalReviewNote: demoAssessment3.professionalNote,
      reviewedBy: "Nadia Putri Larasati, M.Psi., Psikolog",
    },
  ];

  const demoTherapy: StoredTherapySession[] = [
    {
      id: "th-demo-001",
      createdAt: new Date(now - 1000 * 60 * 60 * 24).toISOString(),
      patientAlias: "S. Aminah (23 th)",
      modality: "SEFT",
      exerciseTitle: "Protokol SEFT Lengkap (Set-Up, Tune-In, Tapping)",
      sudsBefore: 7,
      sudsAfter: 3,
      reflectionNote: "Dada terasa lebih lega setelah kalimat kepasrahan dan ketukan titik dada & alis.",
    },
    {
      id: "th-demo-002",
      createdAt: new Date(now - 1000 * 60 * 60 * 12).toISOString(),
      patientAlias: "D. Nugroho (Karyawan, 27 th)",
      modality: "CBT",
      exerciseTitle: "Thought Record & Pernapasan 4-7-8",
      sudsBefore: 6,
      sudsAfter: 2,
      reflectionNote: "Detak jantung jauh lebih tenang sebelum rapat kerja.",
    },
  ];

  const demoMessages: ConsultationMessage[] = [
    {
      id: "msg-demo-1",
      createdAt: new Date(now - 1000 * 60 * 35).toISOString(),
      patientAlias: "R. Pratama (Mahasiswa, 21 th)",
      practitionerId: "prac-psikiater-1",
      practitionerName: "dr. Ratna Kusumawati, Sp.KJ",
      senderRole: "patient",
      senderName: "R. Pratama (Mahasiswa, 21 th)",
      text: "Selamat pagi Dok, saya baru selesai skrining dan diminta segera konsultasi karena beberapa malam sulit tidur dan sempat muncul pikiran putus asa.",
      type: "chat",
    },
    {
      id: "msg-demo-2",
      createdAt: new Date(now - 1000 * 60 * 30).toISOString(),
      patientAlias: "R. Pratama (Mahasiswa, 21 th)",
      practitionerId: "prac-psikiater-1",
      practitionerName: "dr. Ratna Kusumawati, Sp.KJ",
      senderRole: "professional",
      senderName: "dr. Ratna Kusumawati, Sp.KJ",
      text: "Terima kasih sudah berani menghubungi saya. Saya sudah membaca hasil PHQ-9 dan profil biopsikospiritual Anda. Mari kita mulai Video Call singkat sekarang agar saya bisa menilai keselamatan Anda dan menyusun rencana penanganan medis yang aman.",
      type: "chat",
    },
    {
      id: "msg-demo-3",
      createdAt: new Date(now - 1000 * 60 * 150).toISOString(),
      patientAlias: "S. Aminah (23 th)",
      practitionerId: "prac-spiritual-1",
      practitionerName: "Ust. Dr. H. Miftahul Huda, M.Ag.",
      senderRole: "patient",
      senderName: "S. Aminah (23 th)",
      text: "Assalamualaikum Ustadz, akhir-akhir ini hati saya gelisah terus dan merasa bersalah setiap selesai sholat, takut ini kurang iman.",
      type: "chat",
    },
    {
      id: "msg-demo-4",
      createdAt: new Date(now - 1000 * 60 * 140).toISOString(),
      patientAlias: "S. Aminah (23 th)",
      practitionerId: "prac-spiritual-1",
      practitionerName: "Ust. Dr. H. Miftahul Huda, M.Ag.",
      senderRole: "professional",
      senderName: "Ust. Dr. H. Miftahul Huda, M.Ag.",
      text: "Waalaikumsalam Mbak Aminah. Merasa cemas bukan berarti iman lemah. Kita akan bahas bersama secara tenang melalui pendekatan psikospiritual SEFT, dan tetap memantau skor kecemasan bersama tim psikolog mitra kami.",
      type: "chat",
    },
  ];

  const demoPlans: TreatmentPlanRecord[] = [
    {
      id: "plan-demo-1",
      createdAt: new Date(now - 1000 * 60 * 20).toISOString(),
      assessmentId: "asm-demo-001",
      patientAlias: "R. Pratama (Mahasiswa, 21 th)",
      practitionerId: "prac-psikiater-1",
      practitionerName: "dr. Ratna Kusumawati, Sp.KJ",
      practitionerRole: "psychiatrist",
      workingImpression: "Episode Depresif Sedang–Berat dengan ideasi pasif (perlu evaluasi tatap muka lanjutan)",
      treatmentApproach: "Kombinasi Evaluasi Farmakoterapi + Psikoterapi Suportif + Safety Plan Keluarga",
      medicationPlan:
        "Evaluasi resep di poli/RS: pertimbangan lini pertama SSRI dosis rendah + higiene tidur (hanya diberikan setelah pemeriksaan fisik & resep resmi dokter).",
      psychospiritualPlan: "Pendampingan relaksasi pernapasan dan keterlibatan keluarga dekat.",
      followUpSchedule: "Kontrol ulang dalam 7 hari (tatap muka / VC)",
    },
    {
      id: "plan-demo-2",
      createdAt: new Date(now - 1000 * 60 * 120).toISOString(),
      assessmentId: "asm-demo-002",
      patientAlias: "S. Aminah (23 th)",
      practitionerId: "prac-spiritual-1",
      practitionerName: "Ust. Dr. H. Miftahul Huda, M.Ag.",
      practitionerRole: "spiritual_counselor",
      workingImpression: "Distres Psikospiritual & Kecemasan Sedang tanpa Red Flag Medis",
      treatmentApproach: "Bimbingan Psikospiritual SEFT + Pemantauan Kolaboratif Psikolog Klinis",
      psychospiritualPlan:
        "Latihan SEFT 1x sehari sebelum tidur + Jurnal Syukur. Skrining ulang GAD-7 dalam 14 hari; bila skor ≥ 10 tetap menetap, dijadwalkan sesi bersama Psikolog Nadia Putri.",
      followUpSchedule: "Sesi evaluasi VC dalam 14 hari",
    },
  ];

  return {
    assessments: [demoAssessment1, demoAssessment2, demoAssessment3],
    referrals: demoReferrals,
    therapy: demoTherapy,
    messages: demoMessages,
    plans: demoPlans,
  };
}

function ensureSeeded() {
  if (typeof window === "undefined") return;
  if (!localStorage.getItem(KEYS.seeded)) {
    const seed = createDemoSeedData();
    localStorage.setItem(KEYS.assessments, JSON.stringify(seed.assessments));
    localStorage.setItem(KEYS.referrals, JSON.stringify(seed.referrals));
    localStorage.setItem(KEYS.therapy, JSON.stringify(seed.therapy));
    localStorage.setItem(KEYS.messages, JSON.stringify(seed.messages));
    localStorage.setItem(KEYS.plans, JSON.stringify(seed.plans));
    localStorage.setItem(KEYS.seeded, "1");
  }
}

function readLocal<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  ensureSeeded();
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function writeLocal<T>(key: string, items: T[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(items));
}

/* ─── Dual-Mode Repository Functions ─────────────────────────────────── */

export async function getPractitioners(): Promise<Practitioner[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("practitioners")
        .select("*")
        .eq("is_verified", true)
        .order("experience_years", { ascending: false });
      if (!error && data && data.length > 0) {
        return data.map((row: any) => ({
          id: String(row.id),
          name: row.name,
          title: row.title,
          pathway: row.pathway as ReferralPathway,
          credentialCode: row.credential_code || "-",
          institution: row.institution || "-",
          city: row.city || "Indonesia",
          experienceYears: Number(row.experience_years) || 1,
          collaboratesWithMedical: Boolean(row.collaborates_with_medical),
          collaborationPartner: row.collaboration_partner || undefined,
          focusAreas: Array.isArray(row.focus_areas) ? row.focus_areas : [],
          availableSchedule: row.available_schedule || "Sesuai Janji",
          consultationMode: row.consultation_mode || "Online & Tatap Muka",
          bio: row.bio || "",
          isVerified: Boolean(row.is_verified),
        }));
      }
    } catch {
      // Fallback to demo practitioners
    }
  }
  return DEMO_PRACTITIONERS;
}

export async function saveAssessment(
  assessment: Omit<StoredAssessment, "id" | "createdAt" | "clinicalStatus">,
): Promise<StoredAssessment> {
  const record: StoredAssessment = {
    ...assessment,
    id: `asm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    clinicalStatus: "pending_review",
  };

  const current = readLocal<StoredAssessment>(KEYS.assessments);
  writeLocal(KEYS.assessments, [record, ...current]);

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from("triage_assessments").insert({
        external_id: record.id,
        patient_alias: record.patientAlias,
        age_group: record.ageGroup,
        screening_mode: record.result.mode,
        urgency: record.result.urgency,
        primary_pathway: record.result.primaryPathway,
        has_critical_red_flag: record.result.hasCriticalRedFlag,
        bio_score: record.result.dimensions.biological.score,
        psycho_score: record.result.dimensions.psychological.score,
        spiritual_score: record.result.dimensions.spiritual.score,
        payload: record.result,
        clinical_status: record.clinicalStatus,
      });
    } catch {
      // Silent fallback
    }
  }

  return record;
}

export async function getAssessments(): Promise<StoredAssessment[]> {
  return readLocal<StoredAssessment>(KEYS.assessments);
}

export async function saveReferral(
  referral: Omit<StoredReferral, "id" | "createdAt" | "status">,
): Promise<StoredReferral> {
  if (!referral.userConsentGiven) {
    throw new Error("Rujukan tidak dapat diproses tanpa persetujuan eksplisit pengguna.");
  }

  const record: StoredReferral = {
    ...referral,
    id: `ref-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    status: "menunggu_validasi",
  };

  const current = readLocal<StoredReferral>(KEYS.referrals);
  writeLocal(KEYS.referrals, [record, ...current]);

  // Also link assignedPractitionerId on the assessment
  const assessments = readLocal<StoredAssessment>(KEYS.assessments).map((a) =>
    a.id === referral.assessmentId
      ? { ...a, assignedPractitionerId: referral.practitionerId }
      : a,
  );
  writeLocal(KEYS.assessments, assessments);

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from("referrals").insert({
        external_id: record.id,
        assessment_external_id: record.assessmentId,
        patient_alias: record.patientAlias,
        urgency: record.urgency,
        target_pathway: record.targetPathway,
        practitioner_id: record.practitionerId,
        practitioner_name: record.practitionerName,
        user_consent_given: record.userConsentGiven,
        consent_timestamp: record.consentTimestamp,
        consent_scope: record.consentScope,
        status: record.status,
      });
    } catch {
      // Silent fallback
    }
  }

  return record;
}

export async function getReferrals(): Promise<StoredReferral[]> {
  return readLocal<StoredReferral>(KEYS.referrals);
}

export async function submitProfessionalReview(params: {
  assessmentId: string;
  referralId?: string;
  reviewerName: string;
  practitionerId?: string;
  clinicalStatus: "reviewed" | "escalated";
  referralStatus: "disetujui_profesional" | "eskalasi_medis" | "selesai";
  note: string;
}): Promise<void> {
  const now = new Date().toISOString();

  const assessments = readLocal<StoredAssessment>(KEYS.assessments).map((a) =>
    a.id === params.assessmentId
      ? {
          ...a,
          clinicalStatus: params.clinicalStatus,
          professionalNote: params.note,
          reviewedBy: params.reviewerName,
          reviewedAt: now,
          assignedPractitionerId: params.practitionerId ?? a.assignedPractitionerId,
        }
      : a,
  );
  writeLocal(KEYS.assessments, assessments);

  const referrals = readLocal<StoredReferral>(KEYS.referrals).map((r) =>
    r.id === params.referralId || r.assessmentId === params.assessmentId
      ? {
          ...r,
          status: params.referralStatus,
          clinicalReviewNote: params.note,
          reviewedBy: params.reviewerName,
        }
      : r,
  );
  writeLocal(KEYS.referrals, referrals);

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from("clinical_reviews").insert({
        assessment_external_id: params.assessmentId,
        reviewer_name: params.reviewerName,
        clinical_status: params.clinicalStatus,
        note: params.note,
      });
    } catch {
      // Silent fallback
    }
  }
}

export async function saveTherapySession(
  session: Omit<StoredTherapySession, "id" | "createdAt">,
): Promise<StoredTherapySession> {
  const record: StoredTherapySession = {
    ...session,
    id: `th-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };

  const current = readLocal<StoredTherapySession>(KEYS.therapy);
  writeLocal(KEYS.therapy, [record, ...current]);

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from("psychospiritual_sessions").insert({
        modality: record.modality,
        exercise_title: record.exerciseTitle,
        suds_before: record.sudsBefore,
        suds_after: record.sudsAfter,
        reflection_note: record.reflectionNote || null,
      });
    } catch {
      // Silent fallback
    }
  }

  return record;
}

export async function getTherapySessions(): Promise<StoredTherapySession[]> {
  return readLocal<StoredTherapySession>(KEYS.therapy);
}

/* ─── Consultation Chat / VC Messages ─────────────────────────────────── */

export async function getConsultationMessages(filter?: {
  practitionerId?: string;
  patientAlias?: string;
}): Promise<ConsultationMessage[]> {
  const all = readLocal<ConsultationMessage>(KEYS.messages);
  return all.filter((m) => {
    const matchPrac = !filter?.practitionerId || m.practitionerId === filter.practitionerId;
    const matchPat = !filter?.patientAlias || m.patientAlias === filter.patientAlias;
    return matchPrac && matchPat;
  });
}

export async function saveConsultationMessage(
  msg: Omit<ConsultationMessage, "id" | "createdAt">,
): Promise<ConsultationMessage> {
  const record: ConsultationMessage = {
    ...msg,
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };

  const current = readLocal<ConsultationMessage>(KEYS.messages);
  writeLocal(KEYS.messages, [...current, record]);

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from("consultation_messages").insert({
        patient_alias: record.patientAlias,
        practitioner_id: record.practitionerId,
        practitioner_name: record.practitionerName,
        sender_role: record.senderRole,
        sender_name: record.senderName,
        message_text: record.text,
        message_type: record.type,
      });
    } catch {
      // Silent fallback
    }
  }

  return record;
}

/* ─── Professional Treatment Plans / Prescriptions ────────────────────── */

export async function getTreatmentPlans(filter?: {
  practitionerId?: string;
  patientAlias?: string;
}): Promise<TreatmentPlanRecord[]> {
  const all = readLocal<TreatmentPlanRecord>(KEYS.plans);
  return all.filter((p) => {
    const matchPrac = !filter?.practitionerId || p.practitionerId === filter.practitionerId;
    const matchPat = !filter?.patientAlias || p.patientAlias === filter.patientAlias;
    return matchPrac && matchPat;
  });
}

export async function saveTreatmentPlan(
  plan: Omit<TreatmentPlanRecord, "id" | "createdAt">,
): Promise<TreatmentPlanRecord> {
  const record: TreatmentPlanRecord = {
    ...plan,
    id: `plan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };

  const current = readLocal<TreatmentPlanRecord>(KEYS.plans);
  writeLocal(KEYS.plans, [record, ...current]);

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from("treatment_plans").insert({
        assessment_external_id: record.assessmentId,
        patient_alias: record.patientAlias,
        practitioner_id: record.practitionerId,
        practitioner_name: record.practitionerName,
        practitioner_role: record.practitionerRole,
        working_impression: record.workingImpression,
        treatment_approach: record.treatmentApproach,
        medication_plan: record.medicationPlan || null,
        psychospiritual_plan: record.psychospiritualPlan || null,
        follow_up_schedule: record.followUpSchedule || null,
      });
    } catch {
      // Silent fallback
    }
  }

  return record;
}
