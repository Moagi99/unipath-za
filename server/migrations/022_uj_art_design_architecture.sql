-- UJ Faculty of Art, Design and Architecture (FADA)
-- Source: UJ Undergraduate Prospectus 2027 (uj2027.txt lines 1245-1700)
-- APS: sum of six NSC subjects, Life Orientation excluded. Levels: 3=40, 4=50, 5=60.
-- English HL or FAL. All programmes APB campus.
-- min_aps is the Mathematics APS; Mathematical Literacy / Technical Mathematics APS in description.

DELETE FROM courses
WHERE university_id = '10000000-0000-4000-8000-000000000001'
  AND faculty = 'Art, Design and Architecture';

INSERT INTO courses(university_id,name,faculty,min_aps,duration_years,maths_type,required_subjects,description) VALUES
('10000000-0000-4000-8000-000000000001','B Architecture','Art, Design and Architecture',30,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":60}]','B8BA3Q. APB campus. Mathematical Literacy and Technical Mathematics not accepted.'),
('10000000-0000-4000-8000-000000000001','BA (Communication Design)','Art, Design and Architecture',25,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":40}]','B8CD2Q. APB campus. APS 26 with Mathematical Literacy (50%+). Technical Mathematics not accepted.'),
('10000000-0000-4000-8000-000000000001','BA (Digital Media Design)','Art, Design and Architecture',25,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":40}]','B8DM3Q. APB campus. APS 26 with Mathematical Literacy (50%+). Technical Mathematics not accepted.'),
('10000000-0000-4000-8000-000000000001','BA (Industrial Design)','Art, Design and Architecture',25,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":50}]','B8ID1Q. APB campus. APS 26 with Mathematical Literacy (60%+). Technical Mathematics not accepted.'),
('10000000-0000-4000-8000-000000000001','BA (Interior Design)','Art, Design and Architecture',25,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":50}]','B8BA6Q. APB campus. APS 26 with Mathematical Literacy (60%+). Technical Mathematics not accepted.'),
('10000000-0000-4000-8000-000000000001','BA (Fashion Design)','Art, Design and Architecture',25,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":50}]','B8FD1Q. APB campus. APS 26 with Mathematical Literacy (60%+). Technical Mathematics not accepted.'),
('10000000-0000-4000-8000-000000000001','BA (Visual Art)','Art, Design and Architecture',25,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":40}]','B8BA7Q. APB campus. APS 25 with Technical Mathematics (40%+), APS 26 with Mathematical Literacy (50%+).'),
('10000000-0000-4000-8000-000000000001','Diploma in Architecture','Art, Design and Architecture',25,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":50}]','D8AT1Q. APB campus. APS 26 with Technical Mathematics (60%+). Mathematical Literacy not accepted.'),
('10000000-0000-4000-8000-000000000001','Diploma in Fashion Production','Art, Design and Architecture',22,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":40}]','D8FP1Q. APB campus. APS 23 with Mathematical Literacy (50%+). Technical Mathematics not accepted.'),
('10000000-0000-4000-8000-000000000001','Diploma in Jewellery Design and Manufacture','Art, Design and Architecture',20,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":40}]','D8JD1Q. APB campus. APS 21 with Mathematical Literacy (50%+), APS 22 with Technical Mathematics (60%+).');
