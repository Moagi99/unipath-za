-- UP Faculty of Law
-- Source: UP Undergraduate Prospectus 2027 (NSC/IEB), lines 1361-1398 of up-2027.txt
-- Closing date 30 June. Achievement levels converted: 6=70.
-- BCom (Law) is in 008 (EMS) and BA (Law) is in 012 (Humanities); not duplicated here.

DELETE FROM courses
WHERE university_id = '10000000-0000-4000-8000-000000000002'
  AND faculty = 'Law';

INSERT INTO courses(university_id,name,faculty,min_aps,duration_years,maths_type,required_subjects,description) VALUES
('10000000-0000-4000-8000-000000000002','Bachelor of Laws','Law',35,4,'Maths Lit Accepted','[{"subject":"English","min_mark":70}]','LLB. Conditional admission to available places; apply as early as possible from 1 April. Careers: attorneys, advocates, legal advisors, prosecutors, magistrates/judges.');
