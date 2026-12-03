ALTER TABLE universities
  ADD COLUMN IF NOT EXISTS aps_excludes_level_one BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS aps_excludes_life_orientation BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS data_source_year INT,
  ADD COLUMN IF NOT EXISTS data_verified_at DATE;

ALTER TABLE courses
  ADD COLUMN IF NOT EXISTS qualification_type TEXT,
  ADD COLUMN IF NOT EXISTS programme_code TEXT,
  ADD COLUMN IF NOT EXISTS campuses TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS closing_date DATE,
  ADD COLUMN IF NOT EXISTS subject_requirements JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS aps_rules JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS recommended_subjects JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS additional_requirements TEXT,
  ADD COLUMN IF NOT EXISTS further_studies TEXT,
  ADD COLUMN IF NOT EXISTS careers TEXT,
  ADD COLUMN IF NOT EXISTS source_url TEXT,
  ADD COLUMN IF NOT EXISTS source_year INT,
  ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS courses_verified_idx ON courses(is_verified);
CREATE INDEX IF NOT EXISTS courses_source_year_idx ON courses(source_year);
CREATE INDEX IF NOT EXISTS courses_closing_date_idx ON courses(closing_date);
