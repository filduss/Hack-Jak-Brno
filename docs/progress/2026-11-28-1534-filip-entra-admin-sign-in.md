# Admin sign-in through Microsoft Entra ID works end to end
**Who:** Filip · **When:** 2026-11-28 15:34 · **Area:** backend

**Done:** `/admin` can sign in with Microsoft Entra ID instead of the shared password, when `ENTRA_TENANT_ID/CLIENT_ID/CLIENT_SECRET` are set. Tested end to end against our own free test tenant: a user with the app role `Admin` gets into admin, a user without it sees "Do správy zatím nemáte přístup". Without the variables, the shared password works as before (live demo unchanged). Also fixed a "Blocking Route" error (`Date.now()` during prerender) on all admin pages: `isAdmin()` now calls `connection()` first.
**Why this way:** access is granted by hospital IT in Entra, no user list in Myška; only the `openid` scope, nothing about the person stored. See `docs/notes/2026-11-28-1410-filip-entra-admin-sign-in.md`.
**Blockers / risks:** the free Entra plan assigns roles only to individual users (groups need Entra ID P1, which FN Brno likely has via Microsoft 365 E3/E5). Live demo still uses the password; switching it needs the redirect URI `https://myska.vercel.app/admin/callback`, the three variables in Vercel and a manual deploy.
**Next:** create mock accounts (one with Admin, one without) for the jury demo; decide whether to switch the live demo to Entra.
**Pitch angle:** "Who may see the management view is decided by your IT in Microsoft, like any other hospital app. We don't keep a list of managers, and the app never learns who signed in, only that they hold the role."
