-- TUT Faculty of Arts and Design (Arts Campus)
-- Source: First-Year Course Information 2027, lines 200-269 of tut-2027.txt
-- All programmes close 31/7. English is the only compulsory subject.

DELETE FROM courses
WHERE university_id = '10000000-0000-4000-8000-000000000004'
  AND faculty = 'Arts and Design';

INSERT INTO courses(university_id,name,faculty,min_aps,duration_years,maths_type,required_subjects,description) VALUES
('10000000-0000-4000-8000-000000000004','Dip (Fine and Applied Arts)','Arts and Design',20,3,'Maths Lit Accepted','[{"subject":"English","min_mark":40}]','Arts Campus. Glass, ceramics, fibre, painting, sculpture and printmaking. Careers: product developer, designer, painter, sculptor, installation artist, museum/gallery curator, illustrator.'),
('10000000-0000-4000-8000-000000000004','Dip (Integrated Communication Design)','Arts and Design',24,3,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','Arts Campus. Layout, illustration, package and interactive design. Careers: layout artist, visualiser, illustrator, package designer, art director, games designer, interface designer.'),
('10000000-0000-4000-8000-000000000004','Dip (Interior Design)','Arts and Design',22,3,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','Arts Campus. Recommended subjects: Civil Technology, Design Studies, Engineering Graphics and Design, Visual Arts. Careers: residential, office, healthcare and community interior design, interior stylist, project manager.'),
('10000000-0000-4000-8000-000000000004','Dip (Jewellery Design and Manufacture)','Arts and Design',20,3,'Maths Lit Accepted','[{"subject":"English","min_mark":40}]','Arts Campus. Careers: CAD designer, bench worker, product developer, setter, CAM practitioner, artist jeweller, restorer, model maker.'),
('10000000-0000-4000-8000-000000000004','Dip (Motion Picture Production)','Arts and Design',22,3,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','Arts Campus. Careers: film producer, director, scriptwriter, VFX editor, camera operator, production manager, film editor, cinematographer.'),
('10000000-0000-4000-8000-000000000004','Dip (Performing Arts) (Dance)','Arts and Design',20,3,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','Arts Campus. Careers: choreographer, creative entrepreneur, dancer, dance captain, theatre maker.'),
('10000000-0000-4000-8000-000000000004','Dip (Performing Arts) (Jazz Music)','Arts and Design',20,3,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','Arts Campus. Careers: jazz musician, composer, film-score composer, music producer, choral conductor, theatre maker.'),
('10000000-0000-4000-8000-000000000004','Dip (Performing Arts) (Opera)','Arts and Design',20,3,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','Arts Campus. Careers: opera singer, composer, music producer, choral conductor, theatre maker.'),
('10000000-0000-4000-8000-000000000004','Dip (Performing Arts) (Technical Theatre and Design)','Arts and Design',20,3,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','Arts Campus. Careers: lighting/sound operator, stage manager, performing arts technician, production manager, theatre technician.'),
('10000000-0000-4000-8000-000000000004','Dip (Performing Arts) (Theatre Arts and Performance)','Arts and Design',20,3,'Maths Lit Accepted','[{"subject":"English","min_mark":50}]','Arts Campus. Careers: actor, director, musical theatre performer, physical theatre practitioner, scriptwriter, voice-over artist.'),
('10000000-0000-4000-8000-000000000004','HCert (Music)','Arts and Design',18,1,'Maths Lit Accepted','[{"subject":"English","min_mark":40}]','Arts Campus. One-year certificate feeding into Dip (Performing Arts). Careers: jazz musician, music producer, opera singer.');
