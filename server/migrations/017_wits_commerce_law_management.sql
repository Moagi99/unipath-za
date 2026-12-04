-- Wits Faculty of Commerce, Law and Management
-- Source: Wits Undergraduate Prospectus for 2027 cohort (wits2.txt lines 577-670)
-- Closing date 30 September 2026. English HL or FAL.
-- Wits APS: best 7 incl. LO, English/Maths +2 bonus at 60%+, max 56. Stored as published.
-- Achievement levels converted: 5=60, 6=70, 7=80.
-- Graduate-entry 2yr/3yr LLB excluded (no matric APS). Waitlist bands in description.

DELETE FROM courses
WHERE university_id = '10000000-0000-4000-8000-000000000003';

INSERT INTO courses(university_id,name,faculty,min_aps,duration_years,maths_type,required_subjects,description) VALUES
('10000000-0000-4000-8000-000000000003','Bachelor of Commerce (General)','Commerce, Law and Management',38,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":60}]','School of Business Sciences. Waitlist: APS 35-37 with English level 6 and Mathematics level 6, subject to place availability.'),
('10000000-0000-4000-8000-000000000003','Bachelor of Commerce in Politics, Philosophy and Economics','Commerce, Law and Management',38,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":60}]','School of Business Sciences. Waitlist: APS 35-37 with English level 6 and Mathematics level 6, subject to place availability.'),
('10000000-0000-4000-8000-000000000003','Bachelor of Commerce in Information Systems','Commerce, Law and Management',38,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":60}]','School of Business Sciences. Waitlist: APS 35-37 with English level 6 and Mathematics level 6, subject to place availability.'),
('10000000-0000-4000-8000-000000000003','Bachelor of Accounting Science (BAccSci)','Commerce, Law and Management',44,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":70}]','Wits Margo Steele School of Accountancy. Waitlist: APS 39-43 with English level 6 and Mathematics level 6, subject to place availability.'),
('10000000-0000-4000-8000-000000000003','Bachelor of Commerce in Accounting','Commerce, Law and Management',38,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":60}]','Wits Margo Steele School of Accountancy. Waitlist: APS 35-37 with English level 6 and Mathematics level 6, subject to place availability.'),
('10000000-0000-4000-8000-000000000003','Bachelor of Economic Science (BEconSci)','Commerce, Law and Management',42,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":80}]','School of Economics and Finance. Waitlist: APS 39-41 with English level 5 and Mathematics level 7, subject to place availability.'),
('10000000-0000-4000-8000-000000000003','Bachelor of Commerce in Financial Sciences','Commerce, Law and Management',42,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":80}]','School of Economics and Finance. Waitlist: APS 39-41 with English level 5 and Mathematics level 7, subject to place availability.'),
('10000000-0000-4000-8000-000000000003','Bachelor of Commerce in Law','Commerce, Law and Management',43,3,'Mathematics','[{"subject":"English","min_mark":60},{"subject":"Mathematics","min_mark":60}]','School of Law. Waitlist: APS 35-42 with English level 6 and Mathematics level 6, subject to place availability.'),
('10000000-0000-4000-8000-000000000003','Bachelor of Laws (LLB)','Commerce, Law and Management',46,4,'Maths Lit Accepted','[{"subject":"English","min_mark":70},{"subject":"Mathematics","min_mark":60},{"subject":"Mathematical Literacy","min_mark":70}]','Four-year LLB, School of Law. Mathematics level 5 or Mathematical Literacy level 6. Waitlist: APS 40-45 with English level 6 and Mathematics level 5 or Maths Literacy level 6, subject to place availability.');
