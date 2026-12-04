-- UJ Faculty of Law
-- Source: UJ Undergraduate Prospectus 2027 (uj2027.txt lines 4100-4250)
-- Additional Language 50%+ required (waived for international non-SA certificates).

DELETE FROM courses
WHERE university_id = '10000000-0000-4000-8000-000000000001'
  AND faculty = 'Law';

INSERT INTO courses(university_id,name,faculty,min_aps,duration_years,maths_type,required_subjects,description) VALUES
('10000000-0000-4000-8000-000000000001','BA (Law)','Law',31,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":40}]','B4A01Q. APK campus. APS 32 with Mathematical Literacy (50%+). Additional Language 50%+ required. NCV, NASCA and ASC not accepted.'),
('10000000-0000-4000-8000-000000000001','BCom (Law)','Law',31,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":50}]','B4C01Q. APK campus. Mathematics only, Mathematical Literacy not accepted. Additional Language 50%+ required. NCV, NASCA and ASC not accepted.'),
('10000000-0000-4000-8000-000000000001','LLB','Law',31,4,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":40}]','B4L03Q. APK campus. APS 32 with Mathematical Literacy (50%+). Additional Language 50%+ required. NCV, NASCA and ASC not accepted.');
