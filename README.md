# FrictionMap

Community-powered navigation for real-world processes. A Builder Day MVP covering preparation, journeys and bottlenecks, resolution pathways, and exceptions.

## Run

```sh
npm install
npm run dev
```

Without environment variables the app runs a clearly labeled local demo. Demo submissions persist in localStorage and synchronize between tabs of the same browser. They are never sent to Supabase.

## Connect Supabase

1. Use a fresh Supabase project and run `supabase/setup.sql` once in its SQL editor.
2. Enable anonymous sign-ins under Authentication → Sign In / Providers.
3. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key. Never put a secret/service-role key in a NEXT_PUBLIC variable.
4. Restart Next.js. The app should show “Live updates” and zero real reports initially.
5. Open two browsers/devices. Submit a report in one; the other should update without reload.

All reports are intentionally public. The form asks contributors to exclude private information. RLS permits public reads and authenticated, owner-bound inserts only. The browser never receives administrative credentials. The SQL aggregate view is security-invoker. No demo data is inserted into the database.

The UI summarizes the latest 1,000 reports, clearly labeled. Reported step time is not total process duration; resolved counts are not population success rates. Realtime triggers a refetch, with a 15-second fallback refresh. Deploying to a wider audience should add moderation, reporting/removal tooling, and anonymous-auth abuse protection/CAPTCHA.

## Validate

```sh
npm test
npm run typecheck
npm run build
```

## Deploy

Import the user-created GitHub repository into Vercel as a Next.js project. Add the two environment variables before building. No separate backend deployment is needed. Confirm Supabase schema and anonymous sign-in, then run the two-device demo. A demo-only deployment works without environment variables.

## Source and scope

Official-source summaries: [Texas State Law Library](https://guides.sll.texas.gov/landlord-tenant-law/security-deposits), reviewed December 10, 2026. Practical preparation suggestions and community reports are distinguished from legal requirements. The product provides general information, not legal advice.

AI extraction was intentionally omitted because no AI credentials were available. The structured submission form works independently. Future extraction must produce a reviewable draft and never publish without user confirmation.

See CONTEXT.md for the preserved project handoff.
