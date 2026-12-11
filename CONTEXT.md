# FrictionMap — Builder Day handoff

Challenge started December 10, 2026. User requested a fresh repo and a 90-minute solo MVP.
Original conversation: 6b182c6d-bbf0-83e8-8abb-0d803e67a5a6 (Brainstorm Supabase Idea).
Vision: community-powered navigation for real-world processes, combining FirstTrip (prepare), FrictionMap (journey), ResolutionRoute (actions/outcomes), and ExceptionAtlas (unusual circumstances).
Core demo: submit an experience on one device and watch another device update through Supabase Realtime.
Never fabricate community statistics. Demo data is fictional and labeled, never seeded into the live database.
MVP scope: Texas residential security-deposit recovery; Next.js/TypeScript, custom CSS, Supabase Postgres + Realtime + anonymous Auth. Official guidance is linked separately from community reports.
AI structured extraction is optional if credentials exist. None were available initially; manual structured submission is the MVP path.
User will create the GitHub repository when told the local repo is ready, then provide its URL. Do not create or push a remote repository before that.
Supabase URL and publishable key supplied by user are in ignored .env.local. These are public client credentials, not database-admin credentials. Schema must be applied separately.

Homepage milestone: landing page at /, original workspace moved to /explore; /explore?share=1 opens the contribution form. GitHub remote is git@github.com:DevanshuDesai15/frictionMap.git, pushes authorized for meaningful milestones. Devin report-only review: https://app.devin.ai/sessions/bee1fabfb65a4b7dbae778efb825f68c. Claude Code assigned standalone saved-checklist component on claude/saved-checklist; avoid its components/ files until integration.
