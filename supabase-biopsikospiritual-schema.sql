-- ============================================================================
-- BIOPSIKOSPIRITUAL — Skema Database Supabase (PostgreSQL + RLS)
-- Platform Skrining & Triase Kesehatan Jiwa Terpadu
-- Landasan: UU No. 17 Tahun 2023 Pasal 74, WHO mhGAP v2.0, PHQ-9, GAD-7, DASS-21
-- ============================================================================

-- 1. Tabel Tenaga Ahli Lintas-Profesi (Dokter/Psikiater, Psikolog/Konselor, Pemuka Agama/Tokoh Adat Kolaboratif)
CREATE TABLE IF NOT EXISTS practitioners (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  pathway TEXT NOT NULL CHECK (pathway IN ('dokter_psikiater', 'psikolog_konselor', 'kolaborasi_spiritual_nakes')),
  credential_code TEXT NOT NULL,
  institution TEXT NOT NULL,
  city TEXT NOT NULL,
  experience_years INTEGER DEFAULT 1,
  collaborates_with_medical BOOLEAN DEFAULT TRUE,
  collaboration_partner TEXT,
  focus_areas JSONB DEFAULT '[]'::jsonb,
  available_schedule TEXT,
  consultation_mode TEXT DEFAULT 'Online & Tatap Muka',
  bio TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel Hasil Skrining & Triase Biopsikospiritual
CREATE TABLE IF NOT EXISTS triage_assessments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  external_id TEXT UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  patient_alias TEXT NOT NULL,
  age_group TEXT,
  screening_mode TEXT NOT NULL CHECK (screening_mode IN ('biopsikospiritual_lengkap', 'dass21_terpadu', 'cepat_phq9_gad7')),
  urgency TEXT NOT NULL CHECK (urgency IN ('darurat', 'prioritas_tinggi', 'sedang', 'ringan_mandiri')),
  primary_pathway TEXT NOT NULL CHECK (primary_pathway IN ('dokter_psikiater', 'psikolog_konselor', 'kolaborasi_spiritual_nakes')),
  has_critical_red_flag BOOLEAN NOT NULL DEFAULT FALSE,
  bio_score INTEGER CHECK (bio_score BETWEEN 0 AND 100),
  psycho_score INTEGER CHECK (psycho_score BETWEEN 0 AND 100),
  spiritual_score INTEGER CHECK (spiritual_score BETWEEN 0 AND 100),
  payload JSONB NOT NULL,
  clinical_status TEXT NOT NULL DEFAULT 'pending_review' CHECK (clinical_status IN ('pending_review', 'reviewed', 'escalated')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabel Rujukan Berbasis Persetujuan Pengguna (Explicit Informed Consent)
CREATE TABLE IF NOT EXISTS referrals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  external_id TEXT UNIQUE,
  assessment_id UUID REFERENCES triage_assessments(id) ON DELETE CASCADE,
  assessment_external_id TEXT,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  patient_alias TEXT NOT NULL,
  urgency TEXT NOT NULL CHECK (urgency IN ('darurat', 'prioritas_tinggi', 'sedang', 'ringan_mandiri')),
  target_pathway TEXT NOT NULL CHECK (target_pathway IN ('dokter_psikiater', 'psikolog_konselor', 'kolaborasi_spiritual_nakes')),
  practitioner_id TEXT NOT NULL,
  practitioner_name TEXT NOT NULL,
  user_consent_given BOOLEAN NOT NULL CHECK (user_consent_given = TRUE),
  consent_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  consent_scope TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'menunggu_validasi' CHECK (status IN ('menunggu_validasi', 'disetujui_profesional', 'eskalasi_medis', 'selesai')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabel Catatan Penilaian / Validasi Tenaga Profesional
CREATE TABLE IF NOT EXISTS clinical_reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  assessment_id UUID REFERENCES triage_assessments(id) ON DELETE CASCADE,
  assessment_external_id TEXT,
  reviewer_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewer_name TEXT NOT NULL,
  clinical_status TEXT NOT NULL CHECK (clinical_status IN ('reviewed', 'escalated')),
  note TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tabel Riwayat Sesi Pendampingan Mandiri (SEFT & CBT)
CREATE TABLE IF NOT EXISTS psychospiritual_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  modality TEXT NOT NULL CHECK (modality IN ('SEFT', 'CBT')),
  exercise_title TEXT NOT NULL,
  suds_before INTEGER CHECK (suds_before BETWEEN 0 AND 10),
  suds_after INTEGER CHECK (suds_after BETWEEN 0 AND 10),
  reflection_note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Tabel Pesan Konsultasi (Chat & Ringkasan Video Call)
CREATE TABLE IF NOT EXISTS consultation_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_alias TEXT NOT NULL,
  practitioner_id TEXT NOT NULL,
  practitioner_name TEXT NOT NULL,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('patient', 'professional', 'system')),
  sender_name TEXT NOT NULL,
  message_text TEXT NOT NULL,
  message_type TEXT NOT NULL DEFAULT 'chat' CHECK (message_type IN ('chat', 'vc_summary', 'treatment_plan')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Tabel Rencana Terapi & Evaluasi Obat / Psikospiritual oleh Nakes / Ustadz
CREATE TABLE IF NOT EXISTS treatment_plans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  assessment_external_id TEXT,
  patient_alias TEXT NOT NULL,
  practitioner_id TEXT NOT NULL,
  practitioner_name TEXT NOT NULL,
  practitioner_role TEXT NOT NULL CHECK (practitioner_role IN ('psychiatrist', 'psychologist', 'spiritual_counselor')),
  working_impression TEXT NOT NULL,
  treatment_approach TEXT NOT NULL,
  medication_plan TEXT,
  psychospiritual_plan TEXT,
  follow_up_schedule TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indeks Kinerja
CREATE INDEX IF NOT EXISTS idx_triage_urgency ON triage_assessments(urgency, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_triage_status ON triage_assessments(clinical_status);
CREATE INDEX IF NOT EXISTS idx_referrals_status ON referrals(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_practitioners_pathway ON practitioners(pathway) WHERE is_verified = TRUE;

-- Row Level Security (RLS)
ALTER TABLE practitioners ENABLE ROW LEVEL SECURITY;
ALTER TABLE triage_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE psychospiritual_sessions ENABLE ROW LEVEL SECURITY;

-- Kebijakan Dasar (Sesuaikan dengan role auth di produksi)
CREATE POLICY "Publik dapat melihat ahli terverifikasi"
  ON practitioners FOR SELECT USING (is_verified = TRUE);

CREATE POLICY "Pengguna dapat menyimpan skrining"
  ON triage_assessments FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Pengguna dapat melihat skrining sendiri"
  ON triage_assessments FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Rujukan wajib dengan persetujuan eksplisit"
  ON referrals FOR INSERT WITH CHECK (user_consent_given = TRUE);

CREATE POLICY "Pengguna dapat menyimpan sesi SEFT/CBT"
  ON psychospiritual_sessions FOR INSERT WITH CHECK (TRUE);
