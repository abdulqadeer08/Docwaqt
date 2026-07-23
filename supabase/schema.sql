-- ════════════════════════════════════════════════════════════════════════════
-- DoctorWaqt — Supabase Database Schema (V2 - Doctor Self Serve)
-- Run this ENTIRE file in: Supabase Dashboard → SQL Editor → New Query
-- Note: This will drop existing tables to apply the new architecture.
-- ════════════════════════════════════════════════════════════════════════════

-- DANGER: Drop existing schema to rebuild cleanly
DROP TABLE IF EXISTS user_roles CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS doctor_schedules CASCADE;
DROP TABLE IF EXISTS doctors CASCADE;
DROP TABLE IF EXISTS hospitals CASCADE;
DROP TABLE IF EXISTS cities CASCADE;

-- ── Step 1: Cities ────────────────────────────────────────────────────────────
CREATE TABLE cities (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en     VARCHAR(100) NOT NULL UNIQUE,
  name_ur     VARCHAR(100),
  province    VARCHAR(50),
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- ── Step 2: Doctors ───────────────────────────────────────────────────────────
CREATE TABLE doctors (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  full_name         VARCHAR(200) NOT NULL,
  photo_url         TEXT,
  specialty         VARCHAR(100),
  qualifications    TEXT[] DEFAULT '{}',
  experience_years  INTEGER,
  pmdc_number       VARCHAR(50) UNIQUE,
  languages         TEXT[] DEFAULT '{}',
  city_id           UUID NOT NULL REFERENCES cities(id) ON DELETE RESTRICT,
  request_message   TEXT,
  is_verified       BOOLEAN DEFAULT false,
  avg_rating        DECIMAL(2,1) DEFAULT 0 CHECK (avg_rating BETWEEN 0 AND 5),
  created_at        TIMESTAMPTZ DEFAULT now()
);

-- ── Step 3: Doctor Schedules ──────────────────────────────────────────────────
CREATE TABLE doctor_schedules (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id    UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  clinic_name  VARCHAR(200) NOT NULL DEFAULT 'Main Clinic',
  address      TEXT,
  day_of_week  INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
                -- 0=Sunday, 1=Monday, 2=Tuesday, 3=Wednesday,
                -- 4=Thursday, 5=Friday, 6=Saturday
  start_time   TIME NOT NULL,
  end_time     TIME NOT NULL,
  slot_type    VARCHAR(20) NOT NULL DEFAULT 'regular'
                CHECK (slot_type IN ('regular', 'special', 'holiday')),
  is_active    BOOLEAN DEFAULT true,
  created_at   TIMESTAMPTZ DEFAULT now(),
  -- Prevent duplicate slots for same doctor/clinic/day
  CONSTRAINT unique_schedule UNIQUE (doctor_id, clinic_name, day_of_week, start_time)
);

-- ── Step 4: Reviews ───────────────────────────────────────────────────────────
CREATE TABLE reviews (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id    UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  patient_id   UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  rating       INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment      TEXT,
  is_approved  BOOLEAN DEFAULT false,
  created_at   TIMESTAMPTZ DEFAULT now()
);

-- ── Step 5: User Roles (Admin Access Control) ─────────────────────────────────
CREATE TABLE user_roles (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role         VARCHAR(30) NOT NULL
                CHECK (role IN ('super_admin', 'doctor_admin')),
  created_at   TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT unique_user_role UNIQUE (user_id)
);

-- ════════════════════════════════════════════════════════════════════════════
-- Indexes (for performance on common queries)
-- ════════════════════════════════════════════════════════════════════════════

CREATE INDEX idx_doctors_city ON doctors(city_id);
CREATE INDEX idx_doctors_specialty ON doctors(specialty);
CREATE INDEX idx_doctors_verified ON doctors(is_verified);
CREATE INDEX idx_schedules_doctor ON doctor_schedules(doctor_id);
CREATE INDEX idx_schedules_day ON doctor_schedules(day_of_week);
CREATE INDEX idx_schedules_active ON doctor_schedules(is_active);
CREATE INDEX idx_reviews_doctor ON reviews(doctor_id);
CREATE INDEX idx_reviews_approved ON reviews(is_approved);
CREATE INDEX idx_user_roles_user ON user_roles(user_id);

-- ════════════════════════════════════════════════════════════════════════════
-- Row Level Security (RLS) — Enable on all tables
-- ════════════════════════════════════════════════════════════════════════════

ALTER TABLE cities           ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors          ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews          ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles       ENABLE ROW LEVEL SECURITY;

-- ── Cities Policies ───────────────────────────────────────────────────────────
CREATE POLICY "cities_public_read" ON cities
  FOR SELECT USING (true);
CREATE POLICY "cities_service_write" ON cities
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
CREATE POLICY "reviews_public_read" ON reviews
  FOR SELECT USING (is_approved = true);
CREATE POLICY "reviews_auth_insert" ON reviews
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "reviews_service_all" ON reviews
  FOR ALL USING (auth.role() = 'service_role');

-- ── User Roles Policies ───────────────────────────────────────────────────────
CREATE POLICY "user_roles_service_only" ON user_roles
  FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "user_roles_self_read" ON user_roles
  FOR SELECT USING (auth.uid() = user_id);

-- ════════════════════════════════════════════════════════════════════════════
-- Seed Data: 10 Pakistani Cities
-- ════════════════════════════════════════════════════════════════════════════

INSERT INTO cities (name_en, name_ur, province) VALUES
  ('Ahmedpur East', NULL, 'Punjab'),
  ('Arif Wala', NULL, 'Punjab'),
  ('Attock', NULL, 'Punjab'),
  ('Bahawalnagar', NULL, 'Punjab'),
  ('Bahawalpur', NULL, 'Punjab'),
  ('Bhakkar', NULL, 'Punjab'),
  ('Bhalwal', NULL, 'Punjab'),
  ('Bhera', NULL, 'Punjab'),
  ('Burewala', NULL, 'Punjab'),
  ('Chakwal', NULL, 'Punjab'),
  ('Chichawatni', NULL, 'Punjab'),
  ('Chiniot', NULL, 'Punjab'),
  ('Chishtian', NULL, 'Punjab'),
  ('Daska', NULL, 'Punjab'),
  ('Dera Ghazi Khan', NULL, 'Punjab'),
  ('Dipalpur', NULL, 'Punjab'),
  ('Faisalabad', NULL, 'Punjab'),
  ('Farooqabad', NULL, 'Punjab'),
  ('Ferozwala', NULL, 'Punjab'),
  ('Gojra', NULL, 'Punjab'),
  ('Gujar Khan', NULL, 'Punjab'),
  ('Gujranwala', NULL, 'Punjab'),
  ('Gujranwala Cantonment', NULL, 'Punjab'),
  ('Gujrat', NULL, 'Punjab'),
  ('Hafizabad', NULL, 'Punjab'),
  ('Haroonabad', NULL, 'Punjab'),
  ('Hasilpur', NULL, 'Punjab'),
  ('Haveli Lakha', NULL, 'Punjab'),
  ('Jalalpur Jattan', NULL, 'Punjab'),
  ('Jampur', NULL, 'Punjab'),
  ('Jaranwala', NULL, 'Punjab'),
  ('Jatoi', NULL, 'Punjab'),
  ('Jauharabad', NULL, 'Punjab'),
  ('Jhang', NULL, 'Punjab'),
  ('Jhelum', NULL, 'Punjab'),
  ('Kabirwala', NULL, 'Punjab'),
  ('Kamalia', NULL, 'Punjab'),
  ('Kamoke', NULL, 'Punjab'),
  ('Kasur', NULL, 'Punjab'),
  ('Khanewal', NULL, 'Punjab'),
  ('Khanpur', NULL, 'Punjab'),
  ('Kharian', NULL, 'Punjab'),
  ('Khushab', NULL, 'Punjab'),
  ('Kot Abdul Malik', NULL, 'Punjab'),
  ('Kot Addu', NULL, 'Punjab'),
  ('Kot Radha Kishan', NULL, 'Punjab'),
  ('Lahore', NULL, 'Punjab'),
  ('Lala Musa', NULL, 'Punjab'),
  ('Layyah', NULL, 'Punjab'),
  ('Lodhran', NULL, 'Punjab'),
  ('Ludhewala Waraich', NULL, 'Punjab'),
  ('Mailsi', NULL, 'Punjab'),
  ('Mandi Bahauddin', NULL, 'Punjab'),
  ('Mian Channu', NULL, 'Punjab'),
  ('Mianwali', NULL, 'Punjab'),
  ('Multan', NULL, 'Punjab'),
  ('Muridke', NULL, 'Punjab'),
  ('Muzaffargarh', NULL, 'Punjab'),
  ('Nankana Sahib', NULL, 'Punjab'),
  ('Narowal', NULL, 'Punjab'),
  ('Okara', NULL, 'Punjab'),
  ('Pakpattan', NULL, 'Punjab'),
  ('Pasrur', NULL, 'Punjab'),
  ('Pattoki', NULL, 'Punjab'),
  ('Phool Nagar', NULL, 'Punjab'),
  ('Rahim Yar Khan', NULL, 'Punjab'),
  ('Rajanpur', NULL, 'Punjab'),
  ('Rawalpindi', NULL, 'Punjab'),
  ('Renala Khurd', NULL, 'Punjab'),
  ('Sadiqabad', NULL, 'Punjab'),
  ('Sahiwal', NULL, 'Punjab'),
  ('Sambrial', NULL, 'Punjab'),
  ('Samundri', NULL, 'Punjab'),
  ('Sangla Hill', NULL, 'Punjab'),
  ('Sargodha', NULL, 'Punjab'),
  ('Shakargarh', NULL, 'Punjab'),
  ('Sheikhupura', NULL, 'Punjab'),
  ('Shujabad', NULL, 'Punjab'),
  ('Sialkot', NULL, 'Punjab'),
  ('Taunsa', NULL, 'Punjab'),
  ('Taxila', NULL, 'Punjab'),
  ('Toba Tek Singh', NULL, 'Punjab'),
  ('Vehari', NULL, 'Punjab'),
  ('Wah Cantonment', NULL, 'Punjab'),
  ('Wazirabad', NULL, 'Punjab'),
  ('Badin', NULL, 'Sindh'),
  ('Bholari', NULL, 'Sindh'),
  ('Dadu', NULL, 'Sindh'),
  ('Ghotki', NULL, 'Sindh'),
  ('Hyderabad', NULL, 'Sindh'),
  ('Jacobabad', NULL, 'Sindh'),
  ('Kamber Ali Khan', NULL, 'Sindh'),
  ('Karachi', NULL, 'Sindh'),
  ('Khairpur', NULL, 'Sindh'),
  ('Kotri', NULL, 'Sindh'),
  ('Larkana', NULL, 'Sindh'),
  ('Matiari', NULL, 'Sindh'),
  ('Mirpur Khas', NULL, 'Sindh'),
  ('Moro', NULL, 'Sindh'),
  ('Naushahro Feroze', NULL, 'Sindh'),
  ('Nawabshah (Benazirabad)', NULL, 'Sindh'),
  ('Ranipur', NULL, 'Sindh'),
  ('Sanghar', NULL, 'Sindh'),
  ('Shahdadkot', NULL, 'Sindh'),
  ('Shahdadpur', NULL, 'Sindh'),
  ('Shikarpur', NULL, 'Sindh'),
  ('Sukkur', NULL, 'Sindh'),
  ('Tando Adam', NULL, 'Sindh'),
  ('Tando Allahyar', NULL, 'Sindh'),
  ('Tando Muhammad Khan', NULL, 'Sindh'),
  ('Thatta', NULL, 'Sindh'),
  ('Umerkot', NULL, 'Sindh'),
  ('Abbottabad', NULL, 'KPK'),
  ('Bannu', NULL, 'KPK'),
  ('Barikot', NULL, 'KPK'),
  ('Batkhela', NULL, 'KPK'),
  ('Charsadda', NULL, 'KPK'),
  ('Chitral', NULL, 'KPK'),
  ('Dera Ismail Khan', NULL, 'KPK'),
  ('Haripur', NULL, 'KPK'),
  ('Kabal', NULL, 'KPK'),
  ('Kohat', NULL, 'KPK'),
  ('Mansehra', NULL, 'KPK'),
  ('Mardan', NULL, 'KPK'),
  ('Mingora', NULL, 'KPK'),
  ('Nowshera', NULL, 'KPK'),
  ('Peshawar', NULL, 'KPK'),
  ('Shabqadar', NULL, 'KPK'),
  ('Swabi', NULL, 'KPK'),
  ('Tank', NULL, 'KPK'),
  ('Timergara', NULL, 'KPK'),
  ('Chaman', NULL, 'Balochistan'),
  ('Dalbandin', NULL, 'Balochistan'),
  ('Dera Murad Jamali', NULL, 'Balochistan'),
  ('Gwadar', NULL, 'Balochistan'),
  ('Hub', NULL, 'Balochistan'),
  ('Khuzdar', NULL, 'Balochistan'),
  ('Loralai', NULL, 'Balochistan'),
  ('Nushki', NULL, 'Balochistan'),
  ('Panjgur', NULL, 'Balochistan'),
  ('Pishin', NULL, 'Balochistan'),
  ('Quetta', NULL, 'Balochistan'),
  ('Sibi', NULL, 'Balochistan'),
  ('Turbat', NULL, 'Balochistan'),
  ('Usta Muhammad', NULL, 'Balochistan'),
  ('Zhob', NULL, 'Balochistan'),
  ('Islamabad', NULL, 'ICT'),
  ('Bagh', NULL, 'AJK'),
  ('Bhimber', NULL, 'AJK'),
  ('Kotli', NULL, 'AJK'),
  ('Mirpur', NULL, 'AJK'),
  ('Muzaffarabad', NULL, 'AJK'),
  ('Rawalakot', NULL, 'AJK'),
  ('Astore', NULL, 'Gilgit-Baltistan'),
  ('Chilas', NULL, 'Gilgit-Baltistan'),
  ('Gahkuch', NULL, 'Gilgit-Baltistan'),
  ('Ghanche', NULL, 'Gilgit-Baltistan'),
  ('Gilgit', NULL, 'Gilgit-Baltistan'),
  ('Hunza (Karimabad)', NULL, 'Gilgit-Baltistan'),
  ('Skardu', NULL, 'Gilgit-Baltistan')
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

-- ─────────────────────────────────────────────────────────────
-- Step 7: Analytics Tracking Tables
-- ─────────────────────────────────────────────────────────────

CREATE TABLE profile_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  viewer_ip TEXT,
  viewed_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE platform_activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_type VARCHAR(50) NOT NULL, -- e.g., 'search', 'chatbot'
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS for Analytics
ALTER TABLE profile_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_activity ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public inserts for profile_views" ON profile_views FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Allow read for admins profile_views" ON profile_views FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow public inserts for platform_activity" ON platform_activity FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Allow read for admins platform_activity" ON platform_activity FOR SELECT TO authenticated USING (true);

