-- UP Faculty of Veterinary Science
-- Source: UP Undergraduate Prospectus 2027 (NSC/IEB), lines 1856-1940 of up-2027.txt
-- Closing date 31 May. Selection programmes. Achievement levels converted: 4=50, 5=60.
-- Mathematical Literacy and Technical Mathematics not considered.

DELETE FROM courses
WHERE university_id = '10000000-0000-4000-8000-000000000002'
  AND faculty = 'Veterinary Science';

INSERT INTO courses(university_id,name,faculty,min_aps,duration_years,maths_type,required_subjects,description) VALUES
('10000000-0000-4000-8000-000000000002','Bachelor of Veterinary Science','Veterinary Science',35,6,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":60},{"subject":"Physical Sciences","min_mark":60}]','Selection programme, closing 31 May. Careers: private practice, state veterinary services, wildlife, research, academia.'),
('10000000-0000-4000-8000-000000000002','Bachelor of Veterinary Nursing','Veterinary Science',28,3,'Mathematics','[{"subject":"English","min_mark":50},{"subject":"Mathematics","min_mark":50},{"subject":"Physical Sciences","min_mark":50},{"subject":"Life Sciences","min_mark":50}]','Selection programme, closing 31 May. Physical Sciences or Life Sciences level 4. Careers: veterinary clinics/hospitals, zoos, game parks, welfare societies.');
