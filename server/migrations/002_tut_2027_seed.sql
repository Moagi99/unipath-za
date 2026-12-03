-- TUT 2027 verified programmes. Run after 001_tut_verified_data.sql.
-- Source: https://www.tut.ac.za/media/tshwane-interim/site-content/documents/First-Year-Course_Information.pdf
-- TUT home: https://www.tut.ac.za/
-- APS: Life Orientation and any Level 1 subject are not counted.

UPDATE universities SET
  website_url='https://www.tut.ac.za/',
  prospectus_url='https://www.tut.ac.za/media/tshwane-interim/site-content/documents/First-Year-Course_Information.pdf',
  application_url='https://www.tut.ac.za/',
  aps_excludes_level_one=true,
  aps_excludes_life_orientation=true,
  data_source_year=2027,
  data_verified_at=DATE '2026-12-02'
WHERE id='10000000-0000-4000-8000-000000000004';

UPDATE courses SET
  name='Dip (Information Technology)',
  faculty='Information and Communication Technology',
  min_aps=26, duration_years=3, maths_type='Maths Lit Accepted',
  required_subjects='[{"subject":"English","min_mark":50},{"subject":"Mathematics","min_mark":60}]'::jsonb,
  description='Networks, systems administration and IT support. Extended curriculum version also exists with lower entry requirements.',
  qualification_type='Diploma',
  campuses=ARRAY['Soshanguve South'],
  closing_date=DATE '2026-09-30',
  subject_requirements='[
    {"any_of":[{"subject":"English","min_level":4}]},
    {"any_of":[{"subject":"Mathematics","min_level":5},{"subject":"Technical Mathematics","min_level":5},{"subject":"Mathematical Literacy","min_level":7}]},
    {"any_of":[{"subject":"Physical Sciences","min_level":3},{"subject":"Technical Sciences","min_level":3}]}
  ]'::jsonb,
  aps_rules='[
    {"when_subject":"Mathematics","min_aps":26},
    {"when_subject":"Technical Mathematics","min_aps":26},
    {"when_subject":"Mathematical Literacy","min_aps":28}
  ]'::jsonb,
  additional_requirements='NSC with bachelor or diploma endorsement. Extended version: English level 3, Mathematics or Technical Mathematics level 4 or Mathematical Literacy level 6, APS 23 or 25, four years.',
  careers='Computer network support specialist, network and computer systems administrator, network analyst, cybersecurity specialist.',
  source_url='https://www.tut.ac.za/media/tshwane-interim/site-content/documents/First-Year-Course_Information.pdf', source_year=2027, is_verified=true
WHERE id='20000000-0000-4000-8000-000000000018';

UPDATE courses SET
  name='BNursing',
  faculty='Science',
  min_aps=27, duration_years=4, maths_type='Mathematics',
  required_subjects='[{"subject":"English","min_mark":50},{"subject":"Mathematics","min_mark":50},{"subject":"Life Sciences","min_mark":50}]'::jsonb,
  description='Bachelor of Nursing. TUT does not list a Diploma in Nursing for the 2027 intake. Mathematical Literacy is not accepted.',
  qualification_type='Bachelor',
  campuses=ARRAY['Pretoria'],
  closing_date=DATE '2026-06-15',
  subject_requirements='[
    {"any_of":[{"subject":"English","min_level":4}]},
    {"any_of":[{"subject":"Mathematics","min_level":4},{"subject":"Technical Mathematics","min_level":4}]},
    {"any_of":[{"subject":"Life Sciences","min_level":4}]}
  ]'::jsonb,
  aps_rules='[{"when_subject":null,"min_aps":27}]'::jsonb,
  additional_requirements='NSC with bachelor degree endorsement. Selection applies and places are limited. Applicants in the APS 27 to 29 band may be required to write a potential assessment.',
  careers='Professional nurse, midwife, community health practitioner.',
  source_url='https://www.tut.ac.za/media/tshwane-interim/site-content/documents/First-Year-Course_Information.pdf', source_year=2027, is_verified=true
WHERE id='20000000-0000-4000-8000-000000000019';

UPDATE courses SET
  name='Dip (Accounting)',
  faculty='Economics and Finance',
  min_aps=22, duration_years=3, maths_type='Maths Lit Accepted',
  required_subjects='[{"subject":"English","min_mark":50}]'::jsonb,
  description='Accounting practice, auditing support and financial reporting.',
  qualification_type='Diploma',
  campuses=ARRAY['Ga-Rankuwa','Mbombela','Polokwane'],
  closing_date=DATE '2026-09-30',
  subject_requirements='[
    {"any_of":[{"subject":"English","min_level":4}]},
    {"any_of":[{"subject":"Accounting","min_level":3},{"subject":"Mathematics","min_level":3},{"subject":"Technical Mathematics","min_level":3},{"subject":"Mathematical Literacy","min_level":5}]}
  ]'::jsonb,
  aps_rules='[
    {"when_subject":"Accounting","min_aps":22},
    {"when_subject":"Mathematics","min_aps":22},
    {"when_subject":"Technical Mathematics","min_aps":22},
    {"when_subject":"Mathematical Literacy","min_aps":24}
  ]'::jsonb,
  additional_requirements='NSC with bachelor or diploma endorsement.',
  careers='Financial accountant, auditor, asset manager, administrative service manager.',
  source_url='https://www.tut.ac.za/media/tshwane-interim/site-content/documents/First-Year-Course_Information.pdf', source_year=2027, is_verified=true
WHERE id='20000000-0000-4000-8000-000000000020';

UPDATE courses SET
  name='BEd (Foundation Phase Teaching)',
  faculty='Humanities',
  min_aps=25, duration_years=4, maths_type='Maths Lit Accepted',
  required_subjects='[{"subject":"English","min_mark":50}]'::jsonb,
  description='Foundation Phase teacher education, Grade R to Grade 3.',
  qualification_type='Bachelor',
  campuses=ARRAY['Soshanguve North'],
  closing_date=DATE '2026-07-31',
  subject_requirements='[
    {"any_of":[{"subject":"Mathematics","min_level":4},{"subject":"Mathematical Literacy","min_level":5}]}
  ]'::jsonb,
  aps_rules='[{"when_subject":null,"min_aps":25}]'::jsonb,
  additional_requirements='NSC with bachelor degree endorsement. Also required: home language offered in the programme at level 5 and first additional language at level 4. UniPath cannot verify your language combination from subject names alone, so check this against your NSC results.',
  careers='Foundation Phase teacher, Grade R to Grade 3.',
  source_url='https://www.tut.ac.za/media/tshwane-interim/site-content/documents/First-Year-Course_Information.pdf', source_year=2027, is_verified=true
WHERE id='20000000-0000-4000-8000-000000000030';
