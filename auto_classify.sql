CREATE OR REPLACE FUNCTION classify_course()
RETURNS trigger AS $$
DECLARE
  n text := trim(NEW.name);
BEGIN
  -- Extended flag
  IF n ILIKE 'Extended %' OR n ILIKE '%(Extended)%' THEN
    NEW.is_extended := true;
  END IF;

  -- Qualification level, only if missing
  IF NEW.qualification_level IS NULL THEN
    NEW.qualification_level := CASE
      WHEN n ILIKE '%Higher Certificate%' THEN 'Higher Certificate'
      WHEN n ILIKE '%Diploma%' THEN 'Diploma'
      WHEN n ~ '^(Extended )?(B|LLB)' THEN 'Bachelor''s Degree'
      ELSE NULL
    END;
  END IF;

  -- Canonical field, only if missing
  IF NEW.canonical_field IS NULL THEN
    NEW.canonical_field := n;

    -- Known aliases first
    IF n ILIKE 'BEd%Foundation Phase%' THEN
      NEW.canonical_field := 'Education: Foundation Phase';
    ELSIF n ILIKE 'BEd%Intermediate Phase%' THEN
      NEW.canonical_field := 'Education: Intermediate Phase';
    ELSIF n ILIKE 'BEd%Senior Phase%' THEN
      NEW.canonical_field := 'Education: Senior Phase and FET';
    ELSIF n ILIKE 'BRad%' THEN
      NEW.canonical_field := 'Radiography';
    ELSIF n = 'BEnvironmental Health' THEN
      NEW.canonical_field := 'Environmental Health';
    ELSIF n = 'BGeomatics' THEN
      NEW.canonical_field := 'Geomatics';
    ELSIF n = 'BNursing' THEN
      NEW.canonical_field := 'Nursing';
    ELSIF n ILIKE 'LLB%' THEN
      NEW.canonical_field := 'Law';
    ELSIF n ILIKE 'BArch%' OR n ILIKE 'B Architecture%' THEN
      NEW.canonical_field := 'Architecture';
    ELSE
      -- Strip Extended, degree prefix, and filler words
      NEW.canonical_field := regexp_replace(NEW.canonical_field, '^Extended\s+', '', 'i');
      NEW.canonical_field := regexp_replace(NEW.canonical_field,
        '^(Higher Certificate|Diploma|Advanced Diploma)\s+in\s+', '', 'i');
      NEW.canonical_field := regexp_replace(NEW.canonical_field,
        '^(BCom|BSc|BEngTech|BEng|BHSci|BEd|BA|B)\s+', '', 'i');
      NEW.canonical_field := regexp_replace(NEW.canonical_field,
        '^with specialisation in\s+', '', 'i');
      NEW.canonical_field := regexp_replace(NEW.canonical_field, '^in\s+', '', 'i');

      -- "Accounting (CA)" -> "Accounting", "(Accounting)" -> "Accounting"
      IF NEW.canonical_field ~ '^\(.+\)$' THEN
        NEW.canonical_field := trim(both '()' from NEW.canonical_field);
      ELSE
        NEW.canonical_field := regexp_replace(NEW.canonical_field, '\s*\(.*\)\s*$', '');
      END IF;

      NEW.canonical_field := trim(NEW.canonical_field);
    END IF;
  END IF;

  -- Alias normalization: merge equivalent field names
  NEW.canonical_field := CASE NEW.canonical_field
    WHEN 'Accountancy' THEN 'Accounting'
    WHEN 'Accounting Sciences' THEN 'Accounting'
    ELSE NEW.canonical_field
  END;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_classify_course ON courses;
CREATE TRIGGER trg_classify_course
BEFORE INSERT OR UPDATE OF name ON courses
FOR EACH ROW EXECUTE FUNCTION classify_course();

-- Backfill existing rows that used the old alias names
UPDATE courses SET canonical_field = 'Accounting'
WHERE canonical_field IN ('Accountancy', 'Accounting Sciences');