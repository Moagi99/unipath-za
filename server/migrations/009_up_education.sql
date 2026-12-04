-- UP Faculty of Education
-- Source: UP Undergraduate Prospectus 2027 (NSC/IEB), lines 690-784 of up-2027.txt
-- Closing date 30 June. English HL or FAL level 4 is the only subject requirement.
-- Achievement levels converted: 4=50.

DELETE FROM courses
WHERE university_id = '10000000-0000-4000-8000-000000000002'
  AND faculty = 'Education';

INSERT INTO courses(university_id,name,faculty,min_aps,duration_years,maths_type,required_subjects,description) VALUES
('10000000-0000-4000-8000-000000000002','Bachelor of Education in Early Childhood Care and Education','Education',28,4,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','Careers: teachers and training officials at pre-primary or primary schools. Police clearance certificate recommended.'),
('10000000-0000-4000-8000-000000000002','Bachelor of Education in Foundation Phase Teaching','Education',28,4,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','Grade R to Grade 3. Careers: teachers and training officials at pre-primary or primary schools.'),
('10000000-0000-4000-8000-000000000002','Bachelor of Education in Intermediate Phase Teaching','Education',28,4,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','Grades 4 to 6. Careers: teachers and training officials at primary schools.'),
('10000000-0000-4000-8000-000000000002','Bachelor of Education in Senior Phase and Further Education and Training Teaching','Education',28,4,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','Grades 7 to 12. Electives in Physical Sciences or Life Sciences require Mathematics and Physical Sciences at level 5 (60%). Careers: teachers at primary or secondary schools.'),
('10000000-0000-4000-8000-000000000002','Higher Certificate in Sports Sciences','Education',20,1,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','Selection programme with TuksSport. Diploma endorsement applicants considered. HCSS with 70% average can feed into BEd Senior Phase/FET Human Movement Studies. Careers: sports coaching.'),
('10000000-0000-4000-8000-000000000002','Higher Certificate in Sports Sciences (Online)','Education',20,2,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','Online programme over 2 years; needs part-time access to schools, sports clubs or accredited training facilities. Careers: trainers and coaches in private and public sectors.');
