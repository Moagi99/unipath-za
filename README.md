# UniPath ZA

A mobile-first university eligibility checker for South African Grade 11 and 12 learners. React + Vite + Tailwind + React Router frontend; Express API; PostgreSQL (Supabase) using `pg` and `DATABASE_URL`.

## Run locally

Requirements: Node.js 20+, PostgreSQL or a Supabase project.

1. Create a Supabase project and copy its PostgreSQL connection string (prefer the Supabase pooler for serverless use).
2. In the project root: `cp .env.example .env` and set `DATABASE_URL`. Also set `CLIENT_ORIGIN=http://localhost:5173`.
3. Run `psql "$DATABASE_URL" -f server/schema.sql` then `psql "$DATABASE_URL" -f server/seed.sql`.
4. Install and start both apps from the root: `npm install` then `npm run dev`.
5. Or separately: `cd server && npm install && npm run dev`; in another terminal `cd client && npm install && npm run dev`.
6. Client uses `VITE_API_URL` (default `http://localhost:4000/api`). Copy `client/.env.example` to `client/.env` if your API is hosted elsewhere.
7. Run eligibility unit tests: `npm test --workspace=server`.

## Deploy

- **Frontend:** import the repository into Vercel, set Root Directory to `client`, install command `npm install`, build command `npm run build`, output directory `dist`, and `VITE_API_URL=https://YOUR_API_HOST/api`.
- **API:** deploy `/server` as a separate Vercel project (Root Directory `server`) with `DATABASE_URL`, `CLIENT_ORIGIN`, `NODE_ENV=production` and a strong `ADMIN_API_KEY` (recommended; required by POST bursary route when set). The included `server/vercel.json` routes API requests to the Express entry point. Use Supabase's pooled connection string and keep SSL enabled.
- The included Vercel configurations are starting deployment configurations. Configure the client and server as separate projects or use a monorepo deployment setup.

## API

`GET /api/health`, `GET /api/universities`, `GET /api/courses?search=`, `GET /api/courses/:id`, `POST /api/check-eligibility`, `GET|POST /api/recommendations`, `GET /api/bursaries?open=true`, `POST /api/bursaries`.

POST `/api/check-eligibility` body: `{ "subjects": [{"name":"Mathematics","mark":65}], "dreamCourseId":"course-uuid" }`. Marks are 0–100. APS excludes Life Orientation and uses the best six entered subjects. Required subjects are independently checked. Mathematics is not interchangeable with Maths Literacy.

## Important data note

Seed courses and admission values are representative examples for demonstrating the checker, not official or guaranteed 2026 admission decisions. Admission requirements, APS calculation variants, selection tests, campus availability, programme names, deadlines and bursary status vary and change. Verify each programme against the institution's current official prospectus before applying. The bursary seed records are general funding links, not a live verified bursary feed. Do not use demo values to make application decisions.
