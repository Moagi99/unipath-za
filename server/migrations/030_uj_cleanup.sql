-- Remove generic UJ seed placeholders superseded by 023 and 025.
DELETE FROM courses
WHERE university_id = '10000000-0000-4000-8000-000000000001'
  AND faculty LIKE '%&%';
