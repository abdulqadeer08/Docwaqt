-- ════════════════════════════════════════════════════════════════════════════
-- DoctorWaqt — Supabase Database Schema
-- Run this ENTIRE file in: Supabase Dashboard → SQL Editor → New Query
-- ════════════════════════════════════════════════════════════════════════════
-- IMPORTANT: Run steps in order — FK dependencies must exist first.
-- ════════════════════════════════════════════════════════════════════════════

-- ── Step 1: Cities ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cities (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en     VARCHAR(100) NOT NULL UNIQUE,
  name_ur     VARCHAR(100),
  province    VARCHAR(50),
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- ── Step 2: Hospitals ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS hospitals (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         VARCHAR(200) NOT NULL,
  city_id      UUID NOT NULL REFERENCES cities(id) ON DELETE RESTRICT,
  address      TEXT,
  latitude     DECIMAL(9,6),
  longitude    DECIMAL(9,6),
  phone        VARCHAR(20),
  is_verified  BOOLEAN DEFAULT false,
  created_at   TIMESTAMPTZ DEFAULT now()
);

-- ── Step 3: Doctors ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS doctors (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name         VARCHAR(200) NOT NULL,
  photo_url         TEXT,
  specialty         VARCHAR(100),
  qualifications    TEXT[] DEFAULT '{}',
  experience_years  INTEGER,
  pmdc_number       VARCHAR(50) UNIQUE,
  languages         TEXT[] DEFAULT '{}',
  city_id           UUID NOT NULL REFERENCES cities(id) ON DELETE RESTRICT,
  is_verified       BOOLEAN DEFAULT false,
  avg_rating        DECIMAL(2,1) DEFAULT 0 CHECK (avg_rating BETWEEN 0 AND 5),
  created_at        TIMESTAMPTZ DEFAULT now()
);

-- ── Step 4: Doctor Schedules ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS doctor_schedules (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id    UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  hospital_id  UUID NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
  day_of_week  INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
                -- 0=Sunday, 1=Monday, 2=Tuesday, 3=Wednesday,
                -- 4=Thursday, 5=Friday, 6=Saturday
  start_time   TIME NOT NULL,
  end_time     TIME NOT NULL,
  slot_type    VARCHAR(20) NOT NULL DEFAULT 'regular'
                CHECK (slot_type IN ('regular', 'special', 'holiday')),
  is_active    BOOLEAN DEFAULT true,
  created_at   TIMESTAMPTZ DEFAULT now(),
  -- Prevent duplicate slots for same doctor/hospital/day
  CONSTRAINT unique_schedule UNIQUE (doctor_id, hospital_id, day_of_week, start_time)
);

-- ── Step 5: Reviews ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id    UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  patient_id   UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  rating       INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment      TEXT,
  is_approved  BOOLEAN DEFAULT false,
  created_at   TIMESTAMPTZ DEFAULT now()
);

-- ── Step 6: User Roles (Admin Access Control) ─────────────────────────────────
CREATE TABLE IF NOT EXISTS user_roles (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role         VARCHAR(30) NOT NULL
                CHECK (role IN ('super_admin', 'hospital_admin', 'doctor_admin')),
  hospital_id  UUID REFERENCES hospitals(id) ON DELETE SET NULL,
                -- NULL for super_admin (manages all)
                -- Set for hospital_admin/doctor_admin (manages specific hospital)
  created_at   TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT unique_user_role UNIQUE (user_id)
);

-- ════════════════════════════════════════════════════════════════════════════
-- Indexes (for performance on common queries)
-- ════════════════════════════════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS idx_hospitals_city ON hospitals(city_id);
CREATE INDEX IF NOT EXISTS idx_doctors_city ON doctors(city_id);
CREATE INDEX IF NOT EXISTS idx_doctors_specialty ON doctors(specialty);
CREATE INDEX IF NOT EXISTS idx_doctors_verified ON doctors(is_verified);
CREATE INDEX IF NOT EXISTS idx_schedules_doctor ON doctor_schedules(doctor_id);
CREATE INDEX IF NOT EXISTS idx_schedules_hospital ON doctor_schedules(hospital_id);
CREATE INDEX IF NOT EXISTS idx_schedules_day ON doctor_schedules(day_of_week);
CREATE INDEX IF NOT EXISTS idx_schedules_active ON doctor_schedules(is_active);
CREATE INDEX IF NOT EXISTS idx_reviews_doctor ON reviews(doctor_id);
CREATE INDEX IF NOT EXISTS idx_reviews_approved ON reviews(is_approved);
CREATE INDEX IF NOT EXISTS idx_user_roles_user ON user_roles(user_id);

-- ════════════════════════════════════════════════════════════════════════════
-- Row Level Security (RLS) — Enable on all tables
-- ════════════════════════════════════════════════════════════════════════════

ALTER TABLE cities           ENABLE ROW LEVEL SECURITY;
ALTER TABLE hospitals        ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors          ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews          ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles       ENABLE ROW LEVEL SECURITY;

-- ── Cities Policies ───────────────────────────────────────────────────────────
-- Anyone can read cities
CREATE POLICY "cities_public_read" ON cities
  FOR SELECT USING (true);

-- Only service role can write (admin API uses service role key)
CREATE POLICY "cities_service_write" ON cities
  FOR ALL USING (auth.role() = 'service_role');

-- ── Hospitals Policies ────────────────────────────────────────────────────────
CREATE POLICY "hospitals_public_read" ON hospitals
  FOR SELECT USING (true);

CREATE POLICY "hospitals_service_write" ON hospitals
  FOR ALL USING (auth.role() = 'service_role');

-- ── Doctors Policies ──────────────────────────────────────────────────────────
CREATE POLICY "doctors_public_read" ON doctors
  FOR SELECT USING (true);

CREATE POLICY "doctors_service_write" ON doctors
  FOR ALL USING (auth.role() = 'service_role');

-- ── Doctor Schedules Policies ─────────────────────────────────────────────────
CREATE POLICY "schedules_public_read" ON doctor_schedules
  FOR SELECT USING (true);

CREATE POLICY "schedules_service_write" ON doctor_schedules
  FOR ALL USING (auth.role() = 'service_role');

-- ── Reviews Policies ──────────────────────────────────────────────────────────
-- Anyone can see approved reviews
CREATE POLICY "reviews_public_read" ON reviews
  FOR SELECT USING (is_approved = true);

-- Authenticated patients can submit reviews
CREATE POLICY "reviews_auth_insert" ON reviews
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Service role manages all reviews (approve/reject)
CREATE POLICY "reviews_service_all" ON reviews
  FOR ALL USING (auth.role() = 'service_role');

-- ── User Roles Policies ───────────────────────────────────────────────────────
-- Only service role can read/write user_roles (admin assignment)
CREATE POLICY "user_roles_service_only" ON user_roles
  FOR ALL USING (auth.role() = 'service_role');

-- Allow users to read their own role (for middleware check)
CREATE POLICY "user_roles_self_read" ON user_roles
  FOR SELECT USING (auth.uid() = user_id);

-- ════════════════════════════════════════════════════════════════════════════
-- Seed Data: 10 Pakistani Cities
-- ════════════════════════════════════════════════════════════════════════════

INSERT INTO cities (name_en, name_ur, province) VALUES
  ('Karachi',     'کراچی',      'Sindh'),
  ('Lahore',      'لاہور',      'Punjab'),
  ('Islamabad',   'اسلام آباد', 'ICT'),
  ('Rawalpindi',  'راولپنڈی',   'Punjab'),
  ('Peshawar',    'پشاور',      'KPK'),
  ('Quetta',      'کوئٹہ',      'Balochistan'),
  ('Multan',      'ملتان',      'Punjab'),
  ('Faisalabad',  'فیصل آباد',  'Punjab'),
  ('Hyderabad',   'حیدرآباد',   'Sindh'),
  ('Sukkur',      'سکھر',       'Sindh')
ON CONFLICT (name_en) DO NOTHING;

-- ════════════════════════════════════════════════════════════════════════════
-- Function: Auto-update avg_rating when a review is approved
-- ════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION update_doctor_avg_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE doctors
  SET avg_rating = (
    SELECT ROUND(AVG(rating)::NUMERIC, 1)
    FROM reviews
    WHERE doctor_id = NEW.doctor_id AND is_approved = true
  )
  WHERE id = NEW.doctor_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER trigger_update_avg_rating
  AFTER INSERT OR UPDATE OF is_approved ON reviews
  FOR EACH ROW
  WHEN (NEW.is_approved = true)
  EXECUTE FUNCTION update_doctor_avg_rating();

-- ════════════════════════════════════════════════════════════════════════════
-- DONE! Verify by running:
--   SELECT COUNT(*) FROM cities;  -- Should return 10
-- ════════════════════════════════════════════════════════════════════════════
