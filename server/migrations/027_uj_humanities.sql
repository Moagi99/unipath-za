-- UJ Faculty of Humanities
-- Source: UJ Undergraduate Prospectus 2027 (uj2027.txt lines 3800-4100)
-- Extended BA: APS 24-26 with English 60%+, or 27 with English 50%+ (stored 24 / 60).

DELETE FROM courses
WHERE university_id = '10000000-0000-4000-8000-000000000001'
  AND faculty = 'Humanities';

INSERT INTO courses(university_id,name,faculty,min_aps,duration_years,maths_type,required_subjects,description) VALUES
('10000000-0000-4000-8000-000000000001','Bachelor of Social Work','Humanities',31,4,'Mathematics','[{"subject":"English","min_mark":60}]','B7025Q. APK campus.'),
('10000000-0000-4000-8000-000000000001','BA','Humanities',27,3,'Mathematics','[{"subject":"English","min_mark":60}]','B7023Q. APK campus. Technical Mathematics not accepted. Mathematics major requires Mathematics 50%+.'),
('10000000-0000-4000-8000-000000000001','BA with specialisation in Language Practice','Humanities',27,3,'Mathematics','[{"subject":"English","min_mark":60}]','B7026Q. APK campus. Mathematics not applicable.'),
('10000000-0000-4000-8000-000000000001','BA with specialisation in Politics, Economics and Technology','Humanities',27,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":50}]','B7024Q. APK campus. Technical Mathematics not accepted.'),
('10000000-0000-4000-8000-000000000001','BA Community Development and Leadership','Humanities',27,3,'Mathematics','[{"subject":"English","min_mark":60}]','B7015Q. SWC campus. Mathematics not applicable.'),
('10000000-0000-4000-8000-000000000001','Extended BA with specialisation in Development Studies','Humanities',24,4,'Mathematics','[{"subject":"English","min_mark":60}]','B7EX2Q. APK campus. Extended degree, first-time entering only. APS 24-26 with English 60%+, or 27 with English 50%+. Interview.'),
('10000000-0000-4000-8000-000000000001','Extended BA with specialisation in Linguistics','Humanities',24,4,'Mathematics','[{"subject":"English","min_mark":60}]','B7EX3Q. APK campus. Extended degree, first-time entering only. APS 24-26 with English 60%+, or 27 with English 50%+. Interview.'),
('10000000-0000-4000-8000-000000000001','Extended BA with specialisation in Linguistics and Language Practice','Humanities',24,4,'Mathematics','[{"subject":"English","min_mark":60}]','B7EX4Q. APK campus. Extended degree, first-time entering only. APS 24-26 with English 60%+, or 27 with English 50%+. Interview.'),
('10000000-0000-4000-8000-000000000001','Extended BA with specialisation in Strategic Communication','Humanities',24,4,'Mathematics','[{"subject":"English","min_mark":60}]','B7EX5Q. APK campus. Extended degree, first-time entering only. APS 24-26 with English 60%+, or 27 with English 50%+. Interview.'),
('10000000-0000-4000-8000-000000000001','Diploma in Public Relations and Communication','Humanities',25,3,'Mathematics','[{"subject":"English","min_mark":60}]','D7002Q. APB campus.'),
('10000000-0000-4000-8000-000000000001','Extended Diploma in Public Relations and Communication','Humanities',24,4,'Mathematics','[{"subject":"English","min_mark":50}]','D7EX2Q. APB campus. Extended diploma.');
