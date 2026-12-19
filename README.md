# JobConnect — Group 5
Academic demonstration of an online job vacancy and application portal.

## Run locally (Mac or Windows)
1. Install Node.js LTS from https://nodejs.org/ (version 18 or newer).
2. Extract the ZIP. Open the JobConnect folder in VS Code.
3. Open Terminal > New Terminal. Run `npm install` then `npm start`.
4. Open http://localhost:3000 in your browser. Keep the terminal running. Ctrl+C stops it.
5. If port 3000 is busy, on Mac run `PORT=3001 npm start`; on Windows PowerShell run `$env:PORT=3001; npm start`.

## Demo accounts
Applicant: applicant@jobconnect.test / Demo12345
Employer: employer@jobconnect.test / Demo12345
The six original sample vacancies belong to the demo employer. All are fictional demonstration listings.

## Structure
- app.js: Express routes, validation, authentication, role permissions, JSON persistence.
- views/index.ejs: HTML templates with EJS conditional rendering.
- views/job.ejs: reusable vacancy card.
- public/style.css: responsive design.
- public/script.js: mobile navigation.
- data/db.json: automatically created on first run. Stop the server before deleting this file to reset demo data.

## SDLC documentation outline
Problem: job seekers need a central place to discover and apply for vacancies; employers need a way to publish and manage applications.
Objectives: simplify discovery, collect applications, track status, and support recruitment management.
Functional requirements: registration, login, search/filter, job details, applications, applicant dashboard, employer posting and closing, status updates, contact form.
Non-functional requirements: responsive interface, validation, hashed passwords, role-based access, persistence.
Design: browser sends HTTP requests to Express; Express validates and reads/writes JSON; EJS renders HTML returned to browser. CSS styles it; JS controls mobile navigation.
Entities: User (id, name, email, password hash, role); Job (id, owner, title, company, location, salary, type, description, requirements, open); Application (id, jobId, userId, phone, qualification, coverletter, status, date); Message (name, email, message, date). One employer can own many jobs; one applicant can submit many applications; each job can receive many applications.
Group members: insert all 11 names and matriculation numbers. Repository: insert actual GitHub link after uploading. Screenshots: capture home, jobs, application form, applicant dashboard, employer dashboard after running.

## Manual acceptance tests (not yet executed)
1. Home displays six open jobs and three featured cards.
2. Search Data Analyst; expect one result. Filter Lagos; expect two original vacancies with no keyword.
3. Register a new applicant; duplicate email should be rejected. Incorrect login should fail.
4. Sign in as demo applicant, apply to a vacancy, confirm Submitted status; repeat and confirm duplicate is blocked.
5. Sign out and sign in as demo employer; shortlist the application. Sign back in as applicant and confirm updated status.
6. Post a vacancy as employer; confirm it appears in search. Close it and confirm it disappears from search.
7. As applicant, navigate to /post-job; expect access denied.
8. Submit contact form; confirm saved message. Restart server and verify persisted data.
9. Resize browser to phone width; check menu and forms.

## Limitations
Local single-process JSON database, in-memory sessions, no CV uploads, email delivery, password reset or employer verification. Not intended for public production use. Demo passwords are public. Node syntax checked; full runtime testing requires npm dependencies, unavailable in the build environment. Do not submit real personal data. Contact messages are stored locally, not emailed.
