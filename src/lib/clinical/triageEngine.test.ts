import { describe, expect, it } from "vitest";
import {
  evaluateBiopsychospiritualTriage,
  scoreDASS21,
  scoreGAD7,
  scorePHQ9,
} from "./triageEngine";

describe("BIOPSIKOSPIRITUAL Clinical Triage Engine", () => {
  it("CRITICAL SAFETY: PHQ-9 Item #9 >= 1 triggers DARURAT even when total score is minimal (3)", () => {
    const result = evaluateBiopsychospiritualTriage({
      mode: "biopsikospiritual_lengkap",
      redFlags: {},
      bioAnswers: { bio_sleep: 0, bio_appetite: 0, bio_somatic: 0, bio_medical_history: 0, bio_functioning: 0, bio_duration: 0 },
      phq9Answers: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 3 },
      gad7Answers: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
      spiritualAnswers: { spi_meaning: 0, spi_crisis: 0, spi_practice: 0, spi_support: 0, spi_openness: 1 },
      framing: "tekanan_psikologis",
    });

    expect(result.scores.phq9?.score).toBe(3);
    expect(result.hasCriticalRedFlag).toBe(true);
    expect(result.urgency).toBe("darurat");
    expect(result.primaryPathway).toBe("dokter_psikiater");
    expect(result.dominantFactor.medicationConsideration).toBe(true);
    expect(result.redFlagsTriggered.some((r) => r.source === "PHQ9-Item9")).toBe(true);
  });

  it("WHO mhGAP Safety Override: Hallucination + gangguan_gaib framing MUST still route to Dokter/Psikiater (darurat)", () => {
    const result = evaluateBiopsychospiritualTriage({
      mode: "biopsikospiritual_lengkap",
      redFlags: { psychosis_hallucination: true },
      bioAnswers: { bio_sleep: 2, bio_appetite: 1, bio_somatic: 1, bio_medical_history: 0, bio_functioning: 2, bio_duration: 1 },
      phq9Answers: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 0, 5: 0, 6: 1, 7: 0, 8: 0 },
      gad7Answers: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 0, 5: 0, 6: 1 },
      spiritualAnswers: { spi_meaning: 2, spi_crisis: 3, spi_practice: 3, spi_support: 2, spi_openness: 3 },
      framing: "gangguan_gaib",
    });

    expect(result.urgency).toBe("darurat");
    expect(result.primaryPathway).toBe("dokter_psikiater");
    expect(result.hasCriticalRedFlag).toBe(true);
  });

  it("Routes strong spiritual distress / ujian_iman framing without red flags to Kolaborasi Pemuka Agama + Nakes", () => {
    const result = evaluateBiopsychospiritualTriage({
      mode: "biopsikospiritual_lengkap",
      redFlags: {},
      bioAnswers: { bio_sleep: 1, bio_appetite: 0, bio_somatic: 1, bio_medical_history: 0, bio_functioning: 1, bio_duration: 1 },
      phq9Answers: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 0, 5: 1, 6: 1, 7: 0, 8: 0 }, // 6 (ringan)
      gad7Answers: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 0, 6: 1 }, // 6 (ringan)
      spiritualAnswers: { spi_meaning: 3, spi_crisis: 3, spi_practice: 2, spi_support: 2, spi_openness: 3 },
      framing: "ujian_iman",
    });

    expect(result.hasCriticalRedFlag).toBe(false);
    expect(result.primaryPathway).toBe("kolaborasi_spiritual_nakes");
    expect(result.dominantFactor.primaryDimension).toBe("spiritual");
    expect(result.dominantFactor.medicationConsideration).toBe(false);
    expect(result.secondaryPathways).toContain("psikolog_konselor");
  });

  it("Routes moderate psychological symptoms without red flags to Psikolog Klinis / Konselor", () => {
    const result = evaluateBiopsychospiritualTriage({
      mode: "biopsikospiritual_lengkap",
      redFlags: {},
      bioAnswers: { bio_sleep: 1, bio_appetite: 1, bio_somatic: 1, bio_medical_history: 0, bio_functioning: 1, bio_duration: 1 },
      phq9Answers: { 0: 2, 1: 2, 2: 2, 3: 1, 4: 1, 5: 2, 6: 1, 7: 1, 8: 0 }, // 12 (sedang)
      gad7Answers: { 0: 2, 1: 2, 2: 1, 3: 2, 4: 1, 5: 1, 6: 1 }, // 10 (sedang)
      spiritualAnswers: { spi_meaning: 1, spi_crisis: 0, spi_practice: 1, spi_support: 1, spi_openness: 1 },
      framing: "tekanan_psikologis",
    });

    expect(result.urgency).toBe("sedang");
    expect(result.primaryPathway).toBe("psikolog_konselor");
  });

  it("Accurately scores PHQ-9, GAD-7 (>= 15 Berat), and DASS-21 (x2 official scoring)", () => {
    const phq = scorePHQ9({ 0: 2, 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 0 });
    expect(phq.score).toBe(16);
    expect(phq.severityKey).toBe("cukup_berat");

    const gad = scoreGAD7({ 0: 3, 1: 3, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2 });
    expect(gad.score).toBe(16);
    expect(gad.severityKey).toBe("berat");

    // 7 items per subscale, all answered 2 -> raw 14 -> x2 = 28
    const dassAnswers: Record<number, number> = {};
    for (let i = 0; i < 21; i++) dassAnswers[i] = 2;
    const dass = scoreDASS21(dassAnswers);
    expect(dass.depression.score).toBe(28);
    expect(dass.depression.severityKey).toBe("sangat_berat");
    expect(dass.anxiety.score).toBe(28);
    expect(dass.anxiety.severityKey).toBe("sangat_berat");
    expect(dass.stress.score).toBe(28);
    expect(dass.stress.severityKey).toBe("berat");
  });
});
