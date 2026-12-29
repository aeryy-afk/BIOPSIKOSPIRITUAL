import {
  BIOLOGICAL_QUESTIONS,
  DASS21_QUESTIONS,
  EMERGENCY_CONTACTS,
  GAD7_QUESTIONS,
  PHQ9_QUESTIONS,
  RED_FLAG_QUESTIONS,
  type HelpSeekingFraming,
  type RedFlagId,
  type ReferralPathway,
  type ScreeningMode,
  type UrgencyTier,
} from "./instruments";

export type { HelpSeekingFraming, RedFlagId, ReferralPathway, ScreeningMode, UrgencyTier };

export interface TriageInput {
  mode: ScreeningMode;
  redFlags: Partial<Record<RedFlagId, boolean>>;
  bioAnswers: Record<string, number>;
  phq9Answers?: Record<number, number>;
  gad7Answers?: Record<number, number>;
  dass21Answers?: Record<number, number>;
  spiritualAnswers: Record<string, number>;
  framing: HelpSeekingFraming;
  narrativeNote?: string;
}

export interface SubscaleScore {
  score: number;
  maxScore: number;
  severityKey: "normal" | "ringan" | "sedang" | "cukup_berat" | "berat" | "sangat_berat";
  severityLabel: string;
}

export interface SelfCareRecommendation {
  id: string;
  title: string;
  category: "SEFT" | "CBT" | "Spiritual" | "Biologis";
  description: string;
  targetTab: "seft" | "cbt";
}

export interface PathwayInfo {
  id: ReferralPathway;
  title: string;
  subtitle: string;
  roleDescription: string;
  whenRecommended: string;
}

export interface TriageOutput {
  mode: ScreeningMode;
  urgency: UrgencyTier;
  urgencyLabel: string;
  urgencyDescription: string;
  primaryPathway: ReferralPathway;
  secondaryPathways: ReferralPathway[];
  redFlagsTriggered: Array<{
    id: RedFlagId;
    code: string;
    title: string;
    source: "mhGAP-Gate" | "PHQ9-Item9";
  }>;
  hasCriticalRedFlag: boolean;
  dimensions: {
    biological: { score: number; label: string };
    psychological: { score: number; label: string };
    spiritual: { score: number; label: string; opennessScore: number };
  };
  scores: {
    phq9?: SubscaleScore & { item9Score: number };
    gad7?: SubscaleScore;
    dass21?: {
      depression: SubscaleScore;
      anxiety: SubscaleScore;
      stress: SubscaleScore;
    };
  };
  framing: HelpSeekingFraming;
  dominantFactor: {
    primaryDimension: "biologis" | "psikologis" | "spiritual" | "campuran";
    title: string;
    summary: string;
    treatmentApproachTitle: string;
    treatmentApproachDetail: string;
    medicationConsideration: boolean;
  };
  clinicalRationale: string[];
  dsm5AndMhgapNotes: string[];
  recommendedSelfCare: SelfCareRecommendation[];
  emergencyContacts: typeof EMERGENCY_CONTACTS;
  governance: {
    isDecisionSupportOnly: true;
    requiresProfessionalValidation: true;
    referralRequiresUserConsent: true;
  };
}

export const PATHWAY_CATALOG: Record<ReferralPathway, PathwayInfo> = {
  dokter_psikiater: {
    id: "dokter_psikiater",
    title: "Dokter / Psikiater (Sp.KJ)",
    subtitle: "Evaluasi Medis, Diagnostik DSM-5 & Tata Laksana Klinis",
    roleDescription:
      "Menilai faktor biologis, tanda bahaya mhGAP, diagnosis medis komprehensif, serta kebutuhan terapi farmakologi atau stabilisasi krisis.",
    whenRecommended:
      "Direkomendasikan bila terdapat tanda bahaya (bunuh diri, halusinasi, kejang), gejala berat, dugaan bipolar/psikosis, atau beban biologis/somatik tinggi.",
  },
  psikolog_konselor: {
    id: "psikolog_konselor",
    title: "Psikolog Klinis / Konselor",
    subtitle: "Asesmen Psikologis & Psikoterapi Terstruktur (CBT / Konseling)",
    roleDescription:
      "Membantu mengurai tekanan emosional, pola pikir cemas/depresif, regulasi emosi, dan penyusunan rencana pemulihan psikologis.",
    whenRecommended:
      "Direkomendasikan sebagai ahli pertama untuk gejala depresi, kecemasan, atau stres ringan–sedang tanpa tanda bahaya medis akut.",
  },
  kolaborasi_spiritual_nakes: {
    id: "kolaborasi_spiritual_nakes",
    title: "Pemuka Agama / Tokoh Adat + Kolaborasi Tenaga Kesehatan",
    subtitle: "Pendampingan Psikospiritual Terpadu Bersama Nakes",
    roleDescription:
      "Mengintegrasikan penguatan makna hidup, keyakinan, dan terapi psikospiritual (seperti SEFT) sambil tetap berada dalam jejaring pengawasan tenaga kesehatan.",
    whenRecommended:
      "Direkomendasikan bila distres spiritual atau pemaknaan kultural/keagamaan sangat menonjol tanpa tanda bahaya medis akut, agar pengguna nyaman memulai langkah pertama dengan tetap aman secara klinis.",
  },
};

/* ─── Scoring Helpers ─────────────────────────────────────────────────── */

export function scorePHQ9(answers: Record<number, number>): SubscaleScore & { item9Score: number } {
  const total = PHQ9_QUESTIONS.reduce((sum, q) => sum + (answers[q.index] ?? 0), 0);
  const item9Score = answers[8] ?? 0;

  if (total <= 4) {
    return { score: total, maxScore: 27, severityKey: "normal", severityLabel: "Minimal", item9Score };
  }
  if (total <= 9) {
    return { score: total, maxScore: 27, severityKey: "ringan", severityLabel: "Ringan", item9Score };
  }
  if (total <= 14) {
    return { score: total, maxScore: 27, severityKey: "sedang", severityLabel: "Sedang", item9Score };
  }
  if (total <= 19) {
    return {
      score: total,
      maxScore: 27,
      severityKey: "cukup_berat",
      severityLabel: "Cukup Berat",
      item9Score,
    };
  }
  return { score: total, maxScore: 27, severityKey: "berat", severityLabel: "Berat", item9Score };
}

export function scoreGAD7(answers: Record<number, number>): SubscaleScore {
  const total = GAD7_QUESTIONS.reduce((sum, q) => sum + (answers[q.index] ?? 0), 0);

  if (total <= 4) {
    return { score: total, maxScore: 21, severityKey: "normal", severityLabel: "Minimal" };
  }
  if (total <= 9) {
    return { score: total, maxScore: 21, severityKey: "ringan", severityLabel: "Ringan" };
  }
  if (total <= 14) {
    return { score: total, maxScore: 21, severityKey: "sedang", severityLabel: "Sedang" };
  }
  return { score: total, maxScore: 21, severityKey: "berat", severityLabel: "Berat" };
}

export function scoreDASS21(answers: Record<number, number>): {
  depression: SubscaleScore;
  anxiety: SubscaleScore;
  stress: SubscaleScore;
} {
  let depRaw = 0;
  let anxRaw = 0;
  let strRaw = 0;

  for (const q of DASS21_QUESTIONS) {
    const val = answers[q.index] ?? 0;
    if (q.subscale === "depression") depRaw += val;
    if (q.subscale === "anxiety") anxRaw += val;
    if (q.subscale === "stress") strRaw += val;
  }

  // Official DASS-21 multiplies raw subscale sum by 2 (max 42 per subscale)
  const dep = depRaw * 2;
  const anx = anxRaw * 2;
  const str = strRaw * 2;

  const classifyDep = (s: number): SubscaleScore => {
    if (s <= 9) return { score: s, maxScore: 42, severityKey: "normal", severityLabel: "Normal" };
    if (s <= 13) return { score: s, maxScore: 42, severityKey: "ringan", severityLabel: "Ringan" };
    if (s <= 20) return { score: s, maxScore: 42, severityKey: "sedang", severityLabel: "Sedang" };
    if (s <= 27) return { score: s, maxScore: 42, severityKey: "berat", severityLabel: "Berat" };
    return { score: s, maxScore: 42, severityKey: "sangat_berat", severityLabel: "Sangat Berat" };
  };

  const classifyAnx = (s: number): SubscaleScore => {
    if (s <= 7) return { score: s, maxScore: 42, severityKey: "normal", severityLabel: "Normal" };
    if (s <= 9) return { score: s, maxScore: 42, severityKey: "ringan", severityLabel: "Ringan" };
    if (s <= 14) return { score: s, maxScore: 42, severityKey: "sedang", severityLabel: "Sedang" };
    if (s <= 19) return { score: s, maxScore: 42, severityKey: "berat", severityLabel: "Berat" };
    return { score: s, maxScore: 42, severityKey: "sangat_berat", severityLabel: "Sangat Berat" };
  };

  const classifyStr = (s: number): SubscaleScore => {
    if (s <= 14) return { score: s, maxScore: 42, severityKey: "normal", severityLabel: "Normal" };
    if (s <= 18) return { score: s, maxScore: 42, severityKey: "ringan", severityLabel: "Ringan" };
    if (s <= 25) return { score: s, maxScore: 42, severityKey: "sedang", severityLabel: "Sedang" };
    if (s <= 33) return { score: s, maxScore: 42, severityKey: "berat", severityLabel: "Berat" };
    return { score: s, maxScore: 42, severityKey: "sangat_berat", severityLabel: "Sangat Berat" };
  };

  return {
    depression: classifyDep(dep),
    anxiety: classifyAnx(anx),
    stress: classifyStr(str),
  };
}

function bandLabel(pct: number): string {
  if (pct >= 70) return "Tinggi";
  if (pct >= 40) return "Sedang";
  if (pct >= 20) return "Ringan";
  return "Rendah";
}

/* ─── Core Forward-Chaining & WHO mhGAP Triage Engine ─────────────────── */
export function evaluateBiopsychospiritualTriage(input: TriageInput): TriageOutput {
  const redFlagsTriggered: TriageOutput["redFlagsTriggered"] = [];

  for (const rf of RED_FLAG_QUESTIONS) {
    if (input.redFlags[rf.id]) {
      redFlagsTriggered.push({
        id: rf.id,
        code: rf.code,
        title: rf.title,
        source: "mhGAP-Gate",
      });
    }
  }

  // Score psychological instruments
  const phq9 =
    input.phq9Answers && Object.keys(input.phq9Answers).length > 0
      ? scorePHQ9(input.phq9Answers)
      : undefined;
  const gad7 =
    input.gad7Answers && Object.keys(input.gad7Answers).length > 0
      ? scoreGAD7(input.gad7Answers)
      : undefined;
  const dass21 =
    input.dass21Answers && Object.keys(input.dass21Answers).length > 0
      ? scoreDASS21(input.dass21Answers)
      : undefined;

  // CRITICAL SAFETY RULE: PHQ-9 Item #9 >= 1 ALWAYS triggers suicidal ideation red flag
  if (phq9 && phq9.item9Score >= 1) {
    const alreadyPresent = redFlagsTriggered.some((r) => r.id === "suicidal_ideation");
    if (!alreadyPresent) {
      redFlagsTriggered.push({
        id: "suicidal_ideation",
        code: "mhGAP-SUI / PHQ9-9",
        title: "Pikiran Bunuh Diri / Menyakiti Diri (Terdeteksi pada PHQ-9 Item #9)",
        source: "PHQ9-Item9",
      });
    }
  }

  const hasCriticalRedFlag = redFlagsTriggered.some((rf) => {
    const def = RED_FLAG_QUESTIONS.find((q) => q.id === rf.id);
    return def?.severity === "critical" || rf.source === "PHQ9-Item9";
  });
  const hasManiaFlag = redFlagsTriggered.some((rf) => rf.id === "acute_mania");

  // Compute Biological score (0–100)
  const bioMax = BIOLOGICAL_QUESTIONS.length * 3;
  const bioRaw = BIOLOGICAL_QUESTIONS.reduce((s, q) => s + (input.bioAnswers[q.id] ?? 0), 0);
  const bioScore = Math.round((bioRaw / bioMax) * 100);
  const durationVal = input.bioAnswers["bio_duration"] ?? 0; // >= 1 means >= 2 weeks (DSM-5)
  const functioningVal = input.bioAnswers["bio_functioning"] ?? 0;

  // Compute Psychological score (0–100) using peak normalized severity
  const psyCandidates: number[] = [];
  if (phq9) psyCandidates.push(Math.round((phq9.score / phq9.maxScore) * 100));
  if (gad7) psyCandidates.push(Math.round((gad7.score / gad7.maxScore) * 100));
  if (dass21) {
    psyCandidates.push(
      Math.round((dass21.depression.score / dass21.depression.maxScore) * 100),
      Math.round((dass21.anxiety.score / dass21.anxiety.maxScore) * 100),
      Math.round((dass21.stress.score / dass21.stress.maxScore) * 100),
    );
  }
  const psychoScore = psyCandidates.length > 0 ? Math.max(...psyCandidates) : 0;

  // Compute Spiritual Distress/Need score (first 4 distress items, 0–12 -> 0–100)
  const spiDistressIds = ["spi_meaning", "spi_crisis", "spi_practice", "spi_support"];
  const spiDistressRaw = spiDistressIds.reduce((s, id) => s + (input.spiritualAnswers[id] ?? 0), 0);
  const spiritualScore = Math.round((spiDistressRaw / (spiDistressIds.length * 3)) * 100);
  const opennessRaw = input.spiritualAnswers["spi_openness"] ?? 1;
  const opennessScore = Math.round((opennessRaw / 3) * 100);

  // Check severe clinical thresholds (DSM-5 / PHQ-9 / GAD-7 / DASS-21)
  const isSevereDepression =
    (phq9 && phq9.score >= 15) || (dass21 && dass21.depression.score >= 21);
  const isSevereAnxiety = (gad7 && gad7.score >= 15) || (dass21 && dass21.anxiety.score >= 15);
  const isSevereStress = Boolean(dass21 && dass21.stress.score >= 26);

  const isModeratePsych =
    (phq9 && phq9.score >= 10) ||
    (gad7 && gad7.score >= 10) ||
    (dass21 &&
      (dass21.depression.score >= 14 ||
        dass21.anxiety.score >= 10 ||
        dass21.stress.score >= 19));

  const isMildPsych =
    (phq9 && phq9.score >= 5) ||
    (gad7 && gad7.score >= 5) ||
    (dass21 &&
      (dass21.depression.score >= 10 ||
        dass21.anxiety.score >= 8 ||
        dass21.stress.score >= 15));

  const isSpiritualFramingStrong =
    input.framing === "ujian_iman" || input.framing === "gangguan_gaib";

  const clinicalRationale: string[] = [];
  const dsm5AndMhgapNotes: string[] = [];

  let urgency: UrgencyTier = "ringan_mandiri";
  let urgencyLabel = "Ringan — Perawatan Mandiri & Pencegahan";
  let urgencyDescription =
    "Gejala saat ini berada pada rentang minimal hingga ringan tanpa tanda bahaya. Pendampingan mandiri SEFT/CBT dan dukungan keluarga sangat dianjurkan.";
  let primaryPathway: ReferralPathway = "psikolog_konselor";
  const secondaryPathways: ReferralPathway[] = [];

  // ── RULE 1: CRITICAL RED FLAG OVERRIDE (WHO mhGAP Safety First) ────────
  if (hasCriticalRedFlag) {
    urgency = "darurat";
    urgencyLabel = "DARURAT KLINIS — Butuh Penanganan Medis Segera";
    urgencyDescription =
      "Terdeteksi tanda bahaya berdasarkan protokol keselamatan WHO mhGAP. Segera hubungi layanan darurat 119 / IGD / psikiater bersama keluarga atau orang terdekat.";
    primaryPathway = "dokter_psikiater";
    secondaryPathways.push("psikolog_konselor");

    clinicalRationale.push(
      `Aturan Keselamatan WHO mhGAP aktif: terdeteksi ${redFlagsTriggered.length} tanda bahaya klinis (${redFlagsTriggered.map((r) => r.code).join(", ")}).`,
    );
    if (input.framing === "gangguan_gaib" || input.framing === "ujian_iman") {
      clinicalRationale.push(
        "Meskipun keluhan dimaknai secara spiritual/non-medis, tanda bahaya seperti halusinasi, kejang, atau pikiran bunuh diri WAJIB dievaluasi secara medis terlebih dahulu demi keselamatan jiwa. Pendampingan spiritual dapat menyertai setelah kondisi medis stabil.",
      );
    }
    dsm5AndMhgapNotes.push(
      "WHO mhGAP v2.0: Prioritaskan asesmen keselamatan akut (SUI/PSY/EPI/SUB) dan rujukan darurat sebelum intervensi psikososial rutin.",
    );
  }
  // ── RULE 2: HIGH PRIORITY PSYCHIATRIC / BIOLOGICAL EVALUATION ──────────
  else if (
    hasManiaFlag ||
    isSevereDepression ||
    isSevereAnxiety ||
    isSevereStress ||
    (bioScore >= 67 && (isModeratePsych || durationVal >= 1)) ||
    functioningVal >= 3
  ) {
    urgency = "prioritas_tinggi";
    urgencyLabel = "Prioritas Tinggi — Evaluasi Dokter / Psikiater";
    urgencyDescription =
      "Tingkat keparahan gejala psikologis, gangguan fungsi harian, atau beban biologis menunjukkan perlunya evaluasi medis/psikiatris segera dalam 24–72 jam.";
    primaryPathway = "dokter_psikiater";
    secondaryPathways.push("psikolog_konselor");
    if (spiritualScore >= 45 || opennessRaw >= 2 || isSpiritualFramingStrong) {
      secondaryPathways.push("kolaborasi_spiritual_nakes");
    }

    if (hasManiaFlag) {
      clinicalRationale.push(
        "Terdeteksi indikator episode mania (DSM-5 Bipolar screen) yang membutuhkan evaluasi langsung oleh dokter/psikiater.",
      );
    }
    if (isSevereDepression || isSevereAnxiety || isSevereStress) {
      clinicalRationale.push(
        "Skor instrumen psikologis berada pada kategori cukup berat/berat sehingga memerlukan penilaian diagnostik dan pertimbangan tata laksana medis.",
      );
    }
    if (bioScore >= 67) {
      clinicalRationale.push(
        `Beban dimensi biologis/somatik tinggi (${bioScore}/100) yang perlu menyingkirkan faktor organik atau gangguan tidur/fisik berat.`,
      );
    }
    dsm5AndMhgapNotes.push(
      "DSM-5 & DiPiro Pharmacotherapy Handbook: Gejala berat atau gangguan fungsi signifikan memerlukan evaluasi klinis untuk membedakan gangguan depresi mayor, bipolar, atau kondisi medis umum.",
    );
  }
  // ── RULE 3: MODERATE OR SPIRITUAL-CULTURAL COLLABORATIVE PATHWAY ───────
  else if (
    (spiritualScore >= 58 || (isSpiritualFramingStrong && opennessRaw >= 2)) &&
    !isSevereDepression &&
    !isSevereAnxiety
  ) {
    urgency = isModeratePsych ? "sedang" : "ringan_mandiri";
    urgencyLabel = isModeratePsych
      ? "Sedang — Rujukan Kolaborasi Spiritual & Tenaga Kesehatan"
      : "Ringan–Sedang — Pendampingan Psikospiritual Kolaboratif";
    urgencyDescription =
      "Dimensi spiritual dan pemaknaan kultural/keagamaan sangat menonjol tanpa tanda bahaya medis akut. Jalur kolaborasi Pemuka Agama/Tokoh Adat bersama Tenaga Kesehatan dipilih sebagai pintu masuk yang aman dan nyaman.";
    primaryPathway = "kolaborasi_spiritual_nakes";
    secondaryPathways.push("psikolog_konselor");
    if (bioScore >= 50) secondaryPathways.push("dokter_psikiater");

    clinicalRationale.push(
      `Distres/kebutuhan dimensi spiritual menonjol (${spiritualScore}/100) dan pengguna memaknai kondisi dengan kerangka keimanan/kultural.`,
    );
    clinicalRationale.push(
      "Sesuai pendekatan biopsikospiritual (Van Denend et al., 2022; Keulen et al., 2023), integrasi pemuka agama/tokoh adat yang berkolaborasi dengan tenaga kesehatan membantu menjembatani langkah pertama mencari bantuan tanpa mengabaikan standar medis.",
    );
    dsm5AndMhgapNotes.push(
      "Tidak ditemukan red flag mhGAP. Rujukan kolaboratif tetap dipantau oleh psikolog/dokter bila gejala menetap ≥ 2 minggu.",
    );
  }
  // ── RULE 4: PSYCHOLOGIST / COUNSELOR FIRST-LINE ────────────────────────
  else if (isModeratePsych || psychoScore >= 35 || (isMildPsych && durationVal >= 1)) {
    urgency = isModeratePsych ? "sedang" : "ringan_mandiri";
    urgencyLabel = isModeratePsych
      ? "Sedang — Disarankan Konsultasi Psikolog Klinis / Konselor"
      : "Ringan Menetap — Konseling Psikologis & Perawatan Mandiri";
    urgencyDescription =
      "Gejala psikologis berada pada tingkat ringan menetap hingga sedang tanpa tanda bahaya medis akut. Psikolog klinis/konselor adalah ahli pertama yang paling sesuai.";
    primaryPathway = "psikolog_konselor";
    if (spiritualScore >= 40 || opennessRaw >= 2) {
      secondaryPathways.push("kolaborasi_spiritual_nakes");
    }
    if (bioScore >= 55) {
      secondaryPathways.push("dokter_psikiater");
    }

    clinicalRationale.push(
      `Beban dimensi psikologis berada pada tingkat ${bandLabel(psychoScore).toLowerCase()} (${psychoScore}/100) tanpa red flag medis akut.`,
    );
    if (durationVal >= 1) {
      clinicalRationale.push(
        "Durasi gejala sudah berlangsung ≥ 2 minggu (ambang perhatian DSM-5), sehingga asesmen oleh psikolog klinis sangat dianjurkan.",
      );
    }
    dsm5AndMhgapNotes.push(
      "WHO mhGAP: Intervensi psikososial terstruktur (CBT, pemecahan masalah, relaksasi, dan dukungan keluarga) merupakan lini pertama pada gejala ringan–sedang.",
    );
  }
  // ── RULE 5: MILD / PREVENTIVE SELF-CARE ────────────────────────────────
  else {
    urgency = "ringan_mandiri";
    urgencyLabel = "Minimal–Ringan — Perawatan Mandiri & Pemantauan";
    urgencyDescription =
      "Hasil skrining berada pada rentang minimal hingga ringan tanpa tanda bahaya. Anda dapat mempraktikkan terapi mandiri SEFT & CBT serta memantau kondisi dalam 2 minggu ke depan.";
    primaryPathway =
      spiritualScore >= 42 || opennessRaw >= 3
        ? "kolaborasi_spiritual_nakes"
        : "psikolog_konselor";
    if (primaryPathway === "kolaborasi_spiritual_nakes") {
      secondaryPathways.push("psikolog_konselor");
    } else if (opennessRaw >= 2) {
      secondaryPathways.push("kolaborasi_spiritual_nakes");
    }

    clinicalRationale.push(
      "Ketiga dimensi (biologis, psikologis, spiritual) berada dalam rentang aman/ringan tanpa indikator krisis.",
    );
    dsm5AndMhgapNotes.push(
      "Forward-chaining self-care (Rizqaarrafi et al., 2026): Prioritaskan higienitas tidur, regulasi stres, latihan SEFT/CBT, dan skrining ulang bila gejala memburuk.",
    );
  }

  // Build personalized self-care recommendations (always noting safety for darurat)
  const recommendedSelfCare: SelfCareRecommendation[] = [];

  if (hasCriticalRedFlag) {
    recommendedSelfCare.push({
      id: "grounding-crisis",
      title: "Grounding 5-4-3-2-1 (Stabilisasi Sementara)",
      category: "CBT",
      description:
        "Sambil menunggu pendampingan keluarga atau tenaga medis, gunakan teknik panca indera untuk menurunkan kepanikan sesaat.",
      targetTab: "cbt",
    });
  } else {
    if (opennessRaw >= 1 || spiritualScore >= 30 || isSpiritualFramingStrong) {
      recommendedSelfCare.push({
        id: "seft-protocol",
        title: "Terapi Psikospiritual SEFT (Set-Up, Tune-In, Tapping)",
        category: "SEFT",
        description:
          "Panduan 3 langkah SEFT (Ahsanuddin et al., 2024) yang memadukan kepasrahan spiritual dan ketukan titik meridian untuk meredakan cemas & beban batin.",
        targetTab: "seft",
      });
    }
    recommendedSelfCare.push({
      id: "cbt-breathing",
      title: "Relaksasi Pernapasan 4-7-8 & Thought Record (CBT)",
      category: "CBT",
      description:
        "Menurunkan ketegangan sistem saraf otonom dan membantu menata ulang pikiran cemas atau negatif secara terstruktur.",
      targetTab: "cbt",
    });
    if (bioScore >= 35) {
      recommendedSelfCare.push({
        id: "bio-sleep",
        title: "Pemulihan Ritme Tidur & Biologis (Sleep Hygiene)",
        category: "Biologis",
        description:
          "Atur jam tidur konsisten, kurangi kafein sore hari, dan catat keluhan fisik harian untuk dibagikan saat konsultasi dokter.",
        targetTab: "cbt",
      });
    }
    recommendedSelfCare.push({
      id: "spiritual-gratitude",
      title: "Jurnal Syukur, Makna Hidup & Dukungan Sosial",
      category: "Spiritual",
      description:
        "Refleksi makna harian dan menjangkau 1 anggota keluarga/sahabat terpercaya yang terbukti menjadi sumber dukungan awal terkuat.",
      targetTab: "seft",
    });
  }

  // Ensure narrative clinical context for DSM-5 duration
  if (durationVal >= 2) {
    dsm5AndMhgapNotes.push(
      "Catatan Durasi: Keluhan telah berlangsung > 1 bulan. Evaluasi tatap muka dengan tenaga profesional direkomendasikan agar tidak berkembang menjadi gangguan kronis.",
    );
  }

  // Compute Dominant Factor & Treatment Approach (penyebab dominan & pendekatan penanganan)
  const medicationConsideration =
    hasCriticalRedFlag || urgency === "prioritas_tinggi" || primaryPathway === "dokter_psikiater";

  let dominantDimension: "biologis" | "psikologis" | "spiritual" | "campuran" = "campuran";
  let dominantTitle = "Faktor Gabungan Biopsikospiritual";
  let dominantSummary =
    "Keluhan dipengaruhi secara bersamaan oleh kondisi fisik/biologis, beban emosional-psikologis, dan pergulatan makna/spiritual.";

  const maxDim = Math.max(bioScore, psychoScore, spiritualScore);
  const sortedDims = [
    { key: "biologis" as const, val: bioScore },
    { key: "psikologis" as const, val: psychoScore },
    { key: "spiritual" as const, val: spiritualScore },
  ].sort((a, b) => b.val - a.val);

  if (maxDim < 20 && !hasCriticalRedFlag) {
    dominantDimension = "campuran";
    dominantTitle = "Kondisi Relatif Stabil (Faktor Risiko Minimal)";
    dominantSummary =
      "Tidak ada dimensi yang menunjukkan beban berat. Pemeliharaan pola tidur, manajemen stres harian, dan ketenangan spiritual sudah memadai.";
  } else if (sortedDims[0].val - sortedDims[1].val < 12 && !hasCriticalRedFlag) {
    dominantDimension = "campuran";
    dominantTitle = "Faktor Pemicu Campuran (Multi-Dimensi)";
    dominantSummary =
      "Lebih dari satu dimensi memiliki skor tinggi secara berdekatan, sehingga penanganan terpadu lintas aspek sangat dianjurkan.";
  } else if (sortedDims[0].key === "biologis" || (hasCriticalRedFlag && bioScore >= 50)) {
    dominantDimension = "biologis";
    dominantTitle = "Dominan Faktor Biologis / Somatik";
    dominantSummary =
      "Keluhan banyak berkaitan dengan gangguan tidur menetap, kelelahan fisik, gejala tubuh (somatik), durasi kronis, atau faktor medis/organik.";
  } else if (sortedDims[0].key === "spiritual") {
    dominantDimension = "spiritual";
    dominantTitle = "Dominan Faktor Spiritual & Makna Hidup";
    dominantSummary =
      "Beban terbesar tampak pada krisis makna/harapan, rasa bersalah spiritual, kesulitan tenang saat beribadah, serta pemaknaan keimanan/kultural atas keluhan.";
  } else {
    dominantDimension = "psikologis";
    dominantTitle = "Dominan Faktor Psikologis & Emosional";
    dominantSummary =
      "Keluhan paling kuat tampak pada gejala suasana hati depresif, kecemasan berlebih, atau tekanan stres harian.";
  }

  const treatmentApproachTitle = medicationConsideration
    ? "Pendekatan Medis / Psikiatris (Evaluasi Dokter & Pertimbangan Terapi Obat)"
    : primaryPathway === "kolaborasi_spiritual_nakes"
      ? "Pendekatan Psikospiritual Kolaboratif (Pemuka Agama/Ustadz + SEFT + Pengawasan Nakes)"
      : "Pendekatan Psikologis Terstruktur (Psikolog Klinis / Konselor + CBT & SEFT)";

  const treatmentApproachDetail = medicationConsideration
    ? "Karena tingkat keparahan tinggi atau terdapat tanda bahaya, langkah pertama adalah konsultasi langsung (Chat/VC atau tatap muka) dengan Dokter/Psikiater untuk menegakkan evaluasi klinis serta mempertimbangkan terapi obat (farmakoterapi) bila diperlukan."
    : primaryPathway === "kolaborasi_spiritual_nakes"
      ? "Kondisi berada pada tingkat ringan–sedang tanpa tanda bahaya akut dengan dimensi spiritual dominan. Penanganan awal dapat melalui pendampingan Pemuka Agama/Ustadz yang bermitra dengan tenaga kesehatan, dikombinasikan latihan SEFT."
      : "Kondisi berada pada tingkat ringan–sedang tanpa tanda bahaya medis akut. Penanganan awal yang paling sesuai adalah sesi konseling/psikoterapi (CBT) bersama Psikolog Klinis melalui Chat/VC, dapat didampingi latihan SEFT mandiri.";

  return {
    mode: input.mode,
    urgency,
    urgencyLabel,
    urgencyDescription,
    primaryPathway,
    secondaryPathways,
    redFlagsTriggered,
    hasCriticalRedFlag,
    dimensions: {
      biological: { score: bioScore, label: bandLabel(bioScore) },
      psychological: { score: psychoScore, label: bandLabel(psychoScore) },
      spiritual: {
        score: spiritualScore,
        label: bandLabel(spiritualScore),
        opennessScore,
      },
    },
    scores: {
      phq9,
      gad7,
      dass21,
    },
    framing: input.framing,
    dominantFactor: {
      primaryDimension: dominantDimension,
      title: dominantTitle,
      summary: dominantSummary,
      treatmentApproachTitle,
      treatmentApproachDetail,
      medicationConsideration,
    },
    clinicalRationale,
    dsm5AndMhgapNotes,
    recommendedSelfCare,
    emergencyContacts: EMERGENCY_CONTACTS,
    governance: {
      isDecisionSupportOnly: true,
      requiresProfessionalValidation: true,
      referralRequiresUserConsent: true,
    },
  };
}

export function getUrgencyStyles(urgency: UrgencyTier) {
  switch (urgency) {
    case "darurat":
      return {
        badge: "bg-red-600 text-white",
        border: "border-red-300",
        bg: "bg-red-50/90",
        text: "text-red-900",
        accent: "from-red-600 to-rose-700",
      };
    case "prioritas_tinggi":
      return {
        badge: "bg-orange-600 text-white",
        border: "border-orange-300",
        bg: "bg-orange-50/90",
        text: "text-orange-900",
        accent: "from-orange-500 to-amber-600",
      };
    case "sedang":
      return {
        badge: "bg-indigo-600 text-white",
        border: "border-indigo-200",
        bg: "bg-indigo-50/90",
        text: "text-indigo-900",
        accent: "from-indigo-600 to-teal-600",
      };
    default:
      return {
        badge: "bg-emerald-600 text-white",
        border: "border-emerald-200",
        bg: "bg-emerald-50/90",
        text: "text-emerald-900",
        accent: "from-emerald-600 to-teal-600",
      };
  }
}
