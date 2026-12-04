-- UP Faculty of Theology and Religion
-- Source: UP Undergraduate Prospectus 2027 (NSC/IEB), lines 1399-1466 of up-2027.txt
-- Closing date 30 June. Achievement levels converted: 4=50.

DELETE FROM courses
WHERE university_id = '10000000-0000-4000-8000-000000000002'
  AND faculty = 'Theology and Religion';

INSERT INTO courses(university_id,name,faculty,min_aps,duration_years,maths_type,required_subjects,description) VALUES
('10000000-0000-4000-8000-000000000002','Bachelor of Theology','Theology and Religion',28,3,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','Careers: ministers, pastors, priests, preachers, missionaries, youth counsellors, ethics consultants.'),
('10000000-0000-4000-8000-000000000002','Bachelor of Divinity','Theology and Religion',28,4,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','Careers: ministers, pastors, priests, preachers, missionaries, youth counsellors, ethics consultants.'),
('10000000-0000-4000-8000-000000000002','Diploma in Theology','Theology and Religion',24,3,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','For NSC/IEB candidates without university admission. Careers: ministers, pastors, priests, lay preachers, missionaries, youth counsellors.');
