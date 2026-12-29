# SkillVault — skills passport and services demo

SkillVault helps practical workers describe their skills and work evidence, and customers discover relevant services. This is a **local fictional prototype**, not a live marketplace or verification service.

## Run the frontend
Requires Node.js 22.12+ (tested with Node 24).
```sh
cd frontend
npm ci
npm run test
npm run dev
npm run build
npm run preview
```
For a Vercel preview use the Vite framework preset, root directory `frontend`, build command `npm run build`, and output directory `dist`. No environment variables are needed.

## Demo workflows
- Discover six fictional professionals across Johannesburg categories; filter by skill, area, category and presence of evidence.
- View sample work evidence and skills; all evidence is self-submitted and not verified.
- Edit a local passport, add/remove fictional evidence descriptions and export the passport as JSON.
- Create fictional service requests and explicitly simulate acceptance/completion/cancellation. Nothing is sent to another person.
- Use browser-local persistence and reset the demo.

Do not enter real personal details, identity documents, phone numbers, addresses, client references or payment information. Local storage is not encrypted, account-isolated or backed up. No uploads, real bookings, payments, external verification or dispatch occur. All examples are fictional.

## Legacy backend
The existing `backend/` FastAPI/SQLite prototype is retained for historical development context. It is **not production-ready**: it lacks identity-bound authorization and its short test-based verification is not a defensible professional qualification check. The new frontend intentionally makes no API calls to it. Do not deploy or expose that API, connect it to the new UI, or ingest real worker/customer data until authorization, consent, evidence review and privacy safeguards are implemented.

## Production readiness gates
1. Restore/authorize the appropriate Asili Tech Supabase environment. Use separated SkillVault schemas, role-based RLS, secure evidence storage and server validation.
2. Implement professional and customer authentication, explicit visibility choices, consent, data deletion, ownership checks and abuse prevention. Customer/worker/admin roles must be enforced server-side.
3. Design a review workflow with evidence type, source, reviewer, consent, decision and history; no automatic accreditation from a short quiz or self-reported work.
4. Implement consent-based contact and service requests with authenticated participant-only transitions, notifications, reporting and safe dispute handling.
5. Validate the Johannesburg pilot scope with real stakeholders, then test data integrity, security, accessibility and recovery before publishing profiles or collecting real data.

Do not connect real data to the demo.
