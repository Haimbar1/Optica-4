# optica-4 — notes for Claude

## Work on `main`: merge and push right away, without asking (Haim, 2026-11-26)

Haim's standing permission for all of his projects: when a change is ready, commit it and push it
to `main` (and so to production) right away — don't ask first. Working directly on `main` is
allowed. If the session has to start on a `claude/...` branch, merge it into `main` and push `main`
in the same step as the branch push, so no change is ever left unmerged. Don't open a pull request
unless asked.

## Branch hours / address / phones come from the portal (Haim, 2026-12-15)

One place for a branch's opening hours, address, area note, phones, WhatsApp, Waze and booking link:
the portal's "כרטיס סניף" (`GET https://portal.smartesek.com/api/public/branch/<portalTenantId>`).
`src/data/branches.ts` keeps only what the portal doesn't hold (`portalTenantId`, names, nearby, SEO,
geo, web bot…); `src/data/branchLive.ts` reads the cards and lays them onto the branch objects in place.
- Browser (`src/main.tsx` + `src/branchStore.ts`): the build's copy (`__PORTAL_BRANCH_CARDS__`) or the
  last copy in localStorage (whichever the portal saved last) before the first render, then a fresh
  read; `useBranchDataVersion()` re-renders — put it in the deps of any `useMemo` / effect that reads
  branch fields.
- Build (`vite.config.ts`): reads the cards first, so heads / JSON-LD / crawler text / `/about`
  (`<!--branches-->` in `src/content/about.html`) / `dist/llms.txt` (from `src/content/llms.txt`) carry
  the real hours; the portal unreachable = the build still succeeds without them (a warning).
  Locally behind the agent proxy run the build with `NODE_USE_ENV_PROXY=1`.
- Server (`server.ts` `botBranchLines`): the AI bot's branch lines, 2-minute copy.
Never type hours / addresses / phones of a branch into a component or text again.
- Phones (Haim, 2026-12-17): the card's `phones` list — each `{ label, number }`, the label written whole in
  the portal ("קביעת תור – חנה", "חנות – סמדר") and shown exactly as written, in its order; the first = the
  main phone (`branch.phone`). Don't add words like "חנות" / "קביעת תור" in front of a number in code.

## Where a visitor came from — found by the site itself (Haim, 2026-12-25)

Someone else runs פרדס חנה's Facebook campaign and its ad links must not be touched, so `src/utils/visitSource.ts`
recognises Facebook / Instagram by `fbclid`, the referrer or the in-app browser (kept 28 days in localStorage; our
own WhatsApp / bot links are never counted as Facebook). It can't tell a paid ad from a regular post. What it does:
- the callback form's source becomes "פייסבוק (אתר)" / "אינסטגרם (אתר)" + fbclid / fbc / fbp; a Cal.com booking carries
  the same (and the ad: `metadata[campaign]` / `[adId]` / `[adsetId]`, from the link's utm_*, remembered with the visit) as `metadata[from]` / `metadata[fbclid]`… (`metaCalParams`), read back by the CRM's `server/calWebhook.ts`;
- **every** booking also carries `metadata[origin]` (`visitOrigin`: utm_source / a Google ad's click id / the referring site, kept 28 days, else `direct`) — the CRM shows it as the lead's source; a booking without it was made on a bare cal.com link;
- a WhatsApp link pressed by such a visitor opens with the ads' agreed line (`AD_OPENER`, BotApp's `isAdOpener`);
- `trackStep` counts each step once per visit → `POST /api/visit-step` (server.ts) → the branch's CRM `/api/site-visits`
  → the CRM dashboard's "👣 מפייסבוק לאתר". No personal data. A new step = `VisitStep` here, `VISIT_STEPS` in
  server.ts and in the CRM's `server/webSource.ts`, and its label in the CRM's `SiteVisitsCard.tsx`.
