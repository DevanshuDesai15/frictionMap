# FrictionMap

**Know what to prepare, where you might get stuck, and what to try next.**

FrictionMap turns confusing real-world processes into step-by-step guides. It brings together source-linked official guidance and community experiences, so you can understand both the requirements and what happened to people going through the process.

**[Try the live app →](https://frictionmap-orcin.vercel.app/)** · **[Open the deposit guide →](https://frictionmap-orcin.vercel.app/explore)**

Built for a 90-minute solo Builder Day challenge with **Next.js, TypeScript, and Supabase Postgres + Realtime**.

Want to see the kinds of stories the app supports? [Explore six fictional example experiences](https://frictionmap-orcin.vercel.app/examples). These are separate from real reports and never affect live statistics.

[Browse sourced guidance and public experiences](https://frictionmap-orcin.vercel.app/sources): five official-source summaries and three attributed public accounts, reviewed December 11, 2026. External accounts are unverified editorial summaries, not user submissions, and never affect live statistics. Their original links and outcome limitations appear on every card.

## A concrete example

You’ve moved out of a rental in Texas and are waiting for your security deposit. What should you have ready? Which step are you at? What can you check if the refund or deductions are unclear?

FrictionMap helps you:

| View | What you can do |
| --- | --- |
| **Prepare** | Use a checklist for your lease, receipt, photos, and forwarding address. Progress stays saved in your browser. |
| **Journey** | Explore five stages from preparing for move-out to resolving the deposit. Read official-source summaries and community reports for each stage. |
| **Resolve** | See actions contributors tried alongside their reported outcomes. |
| **Exceptions** | Understand circumstances that can change the route, with official guidance distinguished from personal reports. |

**Available today:** Texas security-deposit recovery, Texas rental repairs, and US delayed online-order refunds. Choose a problem on the homepage or switch guides in Explore.

## Try it in one minute

1. Open the [live homepage](https://frictionmap-orcin.vercel.app/) and watch the animated map or explore the four-step walkthrough.
2. Choose **Choose your problem**, then open a guide. Select a journey step to see its guidance and reports.
3. Open **Prepare**, check an item, then return later—the checklist remembers your progress on the same browser.
4. Explore **Resolve** and **Exceptions** to see how experiences and official guidance are presented separately.
5. If you have a relevant experience, choose **Share an experience**, review your report, and publish it. You do not need to create an account manually.

New reports update the shared journey summaries through Supabase Realtime. You can open the guide on a second device to see updates without reloading.

**Please use the live app for genuine, relevant experiences only.** For test submissions, use the local demo described below. Public reports should never include names, addresses, account numbers, or other private information.

## What makes it useful

Official websites explain requirements. Personal experiences show where a process became confusing, what someone tried, and what happened next. FrictionMap organizes both around the same journey while keeping their sources clear.

- **Source-linked guidance:** official summaries link to the [Texas State Law Library](https://guides.sll.texas.gov/landlord-tenant-law/security-deposits). Reviewed December 11, 2026.
- **Honest community data:** zero reports means zero reports. Illustrations are labeled as examples and never counted as real community statistics.
- **Live summaries:** report counts, median reported time at a step, and reported resolutions are calculated from the latest 1,000 reports.
- **No promises about outcomes:** experiences are self-reported. Step time is not total process duration, and resolved-report counts are not population success rates.

FrictionMap is an independent project providing general information, not an official service or legal advice.

## Run locally — no credentials needed

Use Node.js 22.15+ or a newer supported LTS release and npm. The test suite uses Node’s module hooks.

```sh
git clone https://github.com/DevanshuDesai15/frictionMap.git
cd frictionMap
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000).

With the Supabase environment variables unset, the app runs in **clearly labeled demo mode**. Fictional examples and test submissions stay in browser localStorage, persist across visits, and synchronize between tabs of that browser. They are never sent to Supabase.

## Connect your own Supabase project

1. Create a Supabase project and run [`supabase/setup.sql`](supabase/setup.sql) once in its SQL Editor.
2. Under **Authentication → Sign In / Providers**, enable **Allow anonymous sign-ins** and save.
3. Copy the environment template:

   ```sh
   cp .env.example .env.local
   ```

4. Set your project values:

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
   ```

5. Restart the development server. The guide should connect to your project, show **Live updates**, and initially have no community reports.
6. In your own test project, submit a test experience and check that a second browser receives the update.

Use a **publishable key**, never a secret or service-role key, in these browser-visible variables. Do not commit `.env.local`.

If publishing reports that guest sign-in is disabled, confirm that anonymous sign-ins are enabled and saved in the **same Supabase project** as your configured URL.

## How it is built

| Part | Implementation |
| --- | --- |
| Homepage and guide | Next.js App Router, React, TypeScript, CSS Modules and custom CSS |
| Experience storage | Supabase Postgres with row-level security |
| Contribution identity | Supabase anonymous authentication |
| Live updates | Supabase Realtime, batched refreshes, and a 15-second fallback refresh |
| Saved preparation | Browser localStorage, scoped to the process |
| Hosting | Vercel, deployed from GitHub |

Public readers can access report content, but not reporter account IDs. Inserts require authentication and are bound to the current user. Account deletion removes the ownership link while preserving reports. Stale fetches cannot overwrite a successful publication or a newer response.

The SQL aggregate view uses security-invoker permissions and is reserved for future all-time analysis; the current interface calculates summaries from its latest-1,000-report dataset.

## Checks and deployment

```sh
npm test
npm run typecheck
npm run build
```

Tests cover report validation, aggregation, refresh races, search, saved checklists, walkthrough accessibility markup and keyboard mapping, and safe submission error messages.

To deploy your own copy, import the repository into Vercel as a Next.js project and add the two Supabase environment variables before building. Complete the database and anonymous-sign-in setup above. No separate backend deployment is needed. Leaving both variables unset creates a demo-only deployment.

## MVP boundaries and next steps

- One supported process and jurisdiction today.
- Community reports are public and self-reported; moderation and reporting/removal tools are not yet implemented.
- Broader rollout needs anonymous-auth abuse protection, CAPTCHA, and moderation.
- AI extraction is **not implemented**. The structured form works without AI credentials. A future extraction flow should create a reviewable draft and require confirmation before publishing.

For an existing database created with the original setup, apply [`supabase/review-fixes.sql`](supabase/review-fixes.sql) once. Fresh projects need only the updated `setup.sql`. The review fixes are already applied to the hosted FrictionMap database.

See [`CONTEXT.md`](CONTEXT.md) for the development handoff and implementation history.

### Choose a problem

- [Texas security-deposit recovery](https://frictionmap-orcin.vercel.app/explore?process=texas-security-deposit)
- [Texas rental repairs](https://frictionmap-orcin.vercel.app/explore?process=texas-rental-repairs)
- [US delayed online-order refunds](https://frictionmap-orcin.vercel.app/explore?process=us-online-order-refund)

Each guide has five journey steps, its own preparation checklist, scoped submissions and statistics, and linked official guidance. Public accounts appear beside relevant steps and on the guide’s sources page. They are attributed, unverified personal accounts—not submissions or statistical observations. One marketplace account has no stated location and is explicitly labeled as a platform example, not evidence of US legal eligibility. New guides start with zero community reports until users contribute.

Repair guidance comes from the Texas State Law Library; online-order guidance comes from the FTC and concerns delayed shipment/non-delivery of goods, not every return or quality dispute. Sources reviewed December 11, 2026. Summaries are general information; consult the originals for conditions and exceptions.

Existing database installations: apply `supabase/multiple-processes.sql` once before deploying this version. It expands allowed process identifiers and permits authenticated users to supply `process_id`; existing reports and row-level security remain intact. Fresh installations use the updated `supabase/setup.sql`.

### Supabase guide library and search

After the earlier setup, run [process-library.sql](supabase/process-library.sql) once for both new and existing databases. It seeds the three original guides and links reports by guide ID. The app reads published rows on each request. Without Supabase credentials it uses the bundled demo library.

To add a guide in the Supabase Table Editor, duplicate a row in `process_library`, give it a unique lowercase hyphenated ID, set `published` to false before saving, and edit its `content` JSON. Replace all text, scope, links, publisher, review date, steps, checklist, references, accounts and search terms. Use HTTPS links and match account and reference step names to journey titles. Keep checklist IDs stable. Reports use zero-based step positions, so append steps and preserve existing positions once reports exist. Set `position` for ordering and publish after review. Reload to see changes.

Search runs locally. It ranks matching phrases in `terms` and words in guide and step titles, region, category and introduction. Add synonyms and common problem descriptions to improve coverage. This is lexical matching without a language model. It does not infer eligibility or generate advice.

### Guide studio

Run [admin.sql](supabase/admin.sql) once after the library migration. Add the production URL ending in `/admin` to Supabase Authentication → URL Configuration → Redirect URLs. Add only the intended editor’s lowercase email to `public.guide_editors` from the Supabase dashboard. A confirmed email is required. Removing that row revokes editor permissions.

Open `/admin` and request a sign-in link. The studio saves new guides in private drafts. Editors share the draft list. Review checks links and required fields, then publishing inserts a new guide and removes its draft in one transaction. Existing published IDs cannot be overwritten. One publisher is used for all step references.

AI generation uses Vercel AI Gateway and web search. Enable project OIDC for production or configure a server-only `AI_GATEWAY_API_KEY` locally. Generation may incur provider charges. Only the public topic goes to the AI service. Verify every proposed source and claim before publication. Enter attributed personal accounts manually.
