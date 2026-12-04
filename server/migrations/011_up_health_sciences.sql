-- UP Faculty of Health Sciences
-- Source: UP Undergraduate Prospectus 2027 (NSC/IEB), lines 1015-1135 of up-2027.txt
-- Closing date 30 June. All programmes are selection programmes based on final Grade 11 results;
-- minimum requirements do not guarantee admission. Achievement levels converted: 4=50, 5=60, 6=70.
-- BSc Food Management is in Natural and Agricultural Sciences; BA Audiology and BA Speech-Language
-- Pathology are in Humanities. Not duplicated here.

DELETE FROM courses
WHERE university_id = '10000000-0000-4000-8000-000000000002'
  AND faculty = 'Health Sciences';

INSERT INTO courses(university_id,name,faculty,min_aps,duration_years,maths_type,required_subjects,description) VALUES
('10000000-0000-4000-8000-000000000002','Bachelor of Dental Surgery','Health Sciences',35,5,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":70},{"subject":"Physical Sciences","min_mark":60}]','Selection programme. Careers: dentists, specialists, academics and researchers.'),
('10000000-0000-4000-8000-000000000002','Bachelor of Oral Hygiene','Health Sciences',25,3,'Mathematics','[{"subject":"English","min_mark":50},{"subject":"Mathematics","min_mark":50},{"subject":"Physical Sciences","min_mark":50}]','Selection programme. Career: oral hygienists.'),
('10000000-0000-4000-8000-000000000002','Bachelor of Dietetics','Health Sciences',28,4,'Mathematics','[{"subject":"English","min_mark":50},{"subject":"Mathematics","min_mark":50},{"subject":"Physical Sciences","min_mark":50}]','Selection programme. Careers: dieticians, academics and researchers.'),
('10000000-0000-4000-8000-000000000002','Bachelor of Nursing Science','Health Sciences',28,4,'Mathematics','[{"subject":"English","min_mark":50},{"subject":"Mathematics","min_mark":50},{"subject":"Life Sciences","min_mark":50}]','Selection programme. Life Sciences (not Physical Sciences) required. Careers: general nursing and midwifery.'),
('10000000-0000-4000-8000-000000000002','Bachelor of Occupational Therapy','Health Sciences',30,4,'Mathematics','[{"subject":"English","min_mark":50},{"subject":"Mathematics","min_mark":50},{"subject":"Physical Sciences","min_mark":50}]','Selection programme. Careers: occupational therapists, academics and researchers.'),
('10000000-0000-4000-8000-000000000002','Bachelor of Physiotherapy','Health Sciences',30,4,'Mathematics','[{"subject":"English","min_mark":50},{"subject":"Mathematics","min_mark":50},{"subject":"Physical Sciences","min_mark":50}]','Selection programme. Careers: physiotherapists, academics and researchers.'),
('10000000-0000-4000-8000-000000000002','Bachelor of Radiography in Diagnostics','Health Sciences',30,4,'Mathematics','[{"subject":"English","min_mark":50},{"subject":"Mathematics","min_mark":50},{"subject":"Physical Sciences","min_mark":50}]','Selection programme. Careers: radiographers, academics and researchers.'),
('10000000-0000-4000-8000-000000000002','Bachelor of Clinical Medical Practice','Health Sciences',28,3,'Mathematics','[{"subject":"English","min_mark":50},{"subject":"Mathematics","min_mark":50},{"subject":"Physical Sciences","min_mark":50},{"subject":"Life Sciences","min_mark":50}]','BCMP. Selection programme, includes Biographical Information Form. Physical Sciences or Life Sciences level 4. Careers: clinical associates.'),
('10000000-0000-4000-8000-000000000002','Bachelor of Medicine and Surgery','Health Sciences',35,6,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":70},{"subject":"Physical Sciences","min_mark":60}]','MBChB. Selection programme. Careers: general medical practitioners, specialists after postgraduate training.'),
('10000000-0000-4000-8000-000000000002','Bachelor of Sports Science','Health Sciences',30,3,'Mathematics','[{"subject":"English","min_mark":50},{"subject":"Mathematics","min_mark":50},{"subject":"Physical Sciences","min_mark":50},{"subject":"Life Sciences","min_mark":50}]','Selection programme. Physical Sciences or Life Sciences level 4. Honours needed to qualify as sports scientist/biokineticist. Careers: personal trainers, strength and conditioning, exercise scientists.');
