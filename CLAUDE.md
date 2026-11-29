# CLAUDE.md — Agency Website

Full specification: @PROJECT_SPEC.md — read the relevant section before every task.

## Project
Marketing site for a software agency: Next.js App Router + Payload CMS v3 (admin at `/admin`), Postgres, Tailwind v4 + shadcn, GSAP/Lenis/Motion, R3F 3D hero (§1, §2).
The agency name is **pllums**. Never hardcode the name, logo text, email or domain; read them from `src/content/site.ts` and the `site-settings` global (§4, §5.9, §13).

## Current phase
Mark a phase done only when every acceptance item in §10 passes.
- [ ] Phase 0: Content & design inputs (human task) ← current
- [x] Phase 1: Foundation
- [x] Phase 2: Static pages (no animation)
- [x] Phase 3: Blog & case studies
- [x] Phase 4: Motion layer
- [x] Phase 5: 3D hero
- [x] Phase 6: Performance, accessibility, testing
- [ ] Phase 7: Launch ← next
- [ ] Phase 8: AI agent

## Commands
Run `corepack enable pnpm` once before Phase 1 (on this WSL box `/usr/bin` is root-owned, so use `corepack enable pnpm --install-directory ~/.local/bin`). From then on use **pnpm only**: never npm, yarn or npx (use `pnpm dlx`).
Scripts are defined in `package.json` during Phase 1.
```bash
pnpm dev                      # Next + Payload on :3000, admin at /admin
pnpm build
pnpm lint
pnpm typecheck                # tsc --noEmit
pnpm test                     # Vitest (tests/unit)
pnpm e2e                      # Playwright (tests/e2e)
pnpm payload generate:types   # after any collection/global change
pnpm payload migrate:create   # end of every phase that changes the schema (§5.10)
pnpm seed                     # idempotent seed data (§5.4)
pnpm screenshot               # 360px + 1440px, until the Playwright MCP is installed
pnpm embed:all                # Phase 8 only: re-index content for the agent
```

## Non-negotiable rules
1. GSAP owns scroll-driven and multi-step timeline animation (including the hero intro); Motion owns state-driven animation. Never animate one element with both (§6.1).
2. Import `gsap`, `ScrollTrigger`, `SplitText` and `useGSAP` only from `@/lib/gsap`, never from `gsap` directly (§6.2).
3. Import Motion from `motion/react`, never `framer-motion` (§2).
4. Run GSAP inside `useGSAP(() => {}, { scope })`, never inside `useEffect` (§6.2).
5. All 3D code lives in `src/components/three/` and loads through the `'use client'` `HeroSceneLoader` with `next/dynamic({ ssr: false })` (§4, §6.4).
6. Payload reads only in `lib/queries/` (with `cache()`) and writes only in `lib/mutations/`; Payload hooks and agent tools are the only exceptions (§4).
7. Server Components by default. `'use client'` only on small, leaf-level interactive components (§13).
8. No dependency outside §2.1, and never change a pinned version on your own (§2.1, §2.2).
9. Never edit generated files: `src/types/payload-types.ts` and `src/app/(payload)/**` (§14.7).
10. Every animation has a reduced-motion branch. Content is visible in SSR HTML, and reveals use the `html.js` class gate (§6.5).
11. No hardcoded brand values (name, email, domain, prices, client names) or raw colours; use `content/`, `site-settings` and CSS tokens (§7, §13).
12. No lorem ipsum. Use copy from `src/content/`, or `TODO(spec): copy needed` (§13).
13. One phase and one feature at a time. Never build ahead of the current phase (§10, §14).
14. `globals.css`, fonts and providers live only in the `(frontend)` layout and must never leak into `/admin` (§16).

## Workflow per task
1. **Plan.** Use plan mode for anything touching more than 3 files, Payload config or the 3D scene (§14.3).
2. **Quote the spec section(s)** you are implementing in the plan.
3. **Implement** within the current phase only.
4. **Verify:** `pnpm lint && pnpm typecheck && pnpm build`. All must pass, with output shown.
5. **Screenshot** the affected pages at 360px and 1440px (Playwright MCP, or `pnpm screenshot`).
6. **Check acceptance criteria** for the phase (§10) and report each item as pass or fail.
7. **Commit** (`phase-N: <summary>`) only after the steps above pass.

## When unsure
- Stop and ask. If the spec is ambiguous or seems wrong, don't silently choose; leave `TODO(spec):` where needed (§14.9).
- Never invent APIs from memory. These package versions are newer than model training data, so check the installed types in `node_modules/<pkg>` and that version's docs (§14.6).
- A prompt overrides the spec only if it says "override spec".
- Check the bundled Next docs referenced in AGENTS.md before relying on memory.

## Decisions log
One line per decision, with the spec section it lives in.
- C1 → complete dependency list with exact versions (§2.1, §2.2)
- C2 → SmoothScrollProvider is a passthrough until Phase 4, when Lenis turns on (§6.3, §10)
- C3 → `leads.conversation` is added in Phase 8 via migration (§5.7)
- C4 → reads in lib/queries (cache), writes in lib/mutations; hooks and agent tools may use the Local API (§4, §13)
- C5 → reveals use the `html.js` CSS class gate, skipped under reduced motion; never `initial={false}` (§6.5)
- C6 → `/api/preview` + `/api/exit-preview` in `src/app/(frontend)/api/` (§3.1, §4, §5.5)
- C7 → `motion-tokens.ts` lives in `src/lib/` (§4, §7)
- C8 → route files use default exports; `ui/` files may export several components (§13)
- C9 → Payload-generated files (custom.scss, layout, importMap, GraphQL routes) allowed, never edited; we write no Sass (§2, §4)
- C10 → spec tokens are canonical, shadcn variables alias them; CSS in `src/styles/globals.css` (§7)
- C11 → GSAP owns scroll + multi-step timelines (hero intro); Motion owns state (§6.1)
- C12 → counters animate 0 → final once on enter, no scrub (§3.2)
- C13 → hooks call revalidatePath directly; `/api/revalidate` is for external triggers only (§3.1, §5.5)
- C14 → agent `summary` maps to `leads.message` (§5.7, §10 Phase 8)
- C15 → `EMBEDDING_DIMENSIONS` (default 1536); a model change needs a migration + `pnpm embed:all` (§10 Phase 8, §12)
- C16 → root folder is `agency-website/` (§4)
- A11 → push in dev, migrations in prod, `migrate:create` per schema-changing phase (§5.10)
- A12 → `pnpm seed`, idempotent (§4, §5.4)
- A13 → editors have full CRUD on authors and categories (§5.1)
- A14 → public read on media/authors/categories; published-only on posts/case studies (§5)
- A15 → dark only; light tokens under `[data-theme="light"]`, no toggle (§7)
- A16 → Phase 2 CMS sections render typed empty states (§10 Phase 2)
- A17 → low tier = reduced motion, deviceMemory ≤ 4, < 768px or no WebGL2 (§6.4)
- A18 → camera dolly runs over the hero's exit range (§6.4)
- A19 → enter-only page transition in `(frontend)/template.tsx` (§4, §10 Phase 4)
- A20 → `/blog/page/1` redirects to `/blog`; categories unpaginated until > 9 posts (§3.1)
- A21 → rate limiting fails open in dev only, closed in prod (§8)
- A22 → agent session = httpOnly `sessionId` cookie (§10 Phase 8)
- A23 → agent SDK choice left open until Phase 8 (§2, §10 Phase 8)
- A24 → conversation cleanup via Vercel Cron + `CRON_SECRET` (§5.8, §12)
- A25 → `scripts/screenshot.ts` until the Playwright MCP is installed before Phase 2 (§14.4)
- A26 → `git init` at Phase 1 start, `.gitignore` covers `.env*` (§4, §10 Phase 1)
- A27 → added `S3_PUBLIC_URL` and `NEXT_PUBLIC_ANALYTICS_SRC` (§12)
- R1 → exact pins: next 16.4.3, react/react-dom 19.3.1, typescript 6.0.3, payload/@payloadcms/* 3.92.1 (§2.1, §2.2)
- R2 → non-Payload tables only via migrations or schema hooks, never push (§5.10)
- R3 → 4 MB upload cap + storage-s3 client uploads if available (§5.2)
- R4 → static (non-nonce) CSP for the frontend, separate looser CSP for `/admin` (§11)
- R5 → hooks honour `context.disableRevalidate` (§5.5)
- R6 → revalidate concrete paths + patterns, including pagination and categories (§5.5)
- R7 → Lenis `lagSmoothing(0)`, reset + `ScrollTrigger.refresh()` on route change (§6.3)
- R8 → SplitText never hides the LCP headline (§6.2)
- R9 → HeroSceneLoader is `'use client'` (§4, §6.4)
- R10 → 3D colours use hex tokens (§6.4, §7)
- R11 → globals.css and providers only in `(frontend)` (§16)
- R12 → verify OG image / not-found behaviour with multiple root layouts in Phase 1 (§9)
- R13 → Motion `LazyMotion` + `m`, GSAP kept in client leaves (§6.2, §10 Phase 4)
- R14 → upstream dev warnings that can't be fixed are allowed only if listed below (§10 Phase 1)
- R15 → our hook is `usePrefersReducedMotion` (§6.5, §13)
- R16 → pooled `DATABASE_URL` in production (§2, §12)
- Neon Postgres → `DATABASE_URL` (pooled) for the app, `DATABASE_URL_DIRECT` for migrations (§2, §12)
- Node → `>=24.22.1` via nvm (Payload engines requirement); `.nvmrc` = 24 (§2.1)
- pnpm → pinned to 11.28.9 via `packageManager` (pnpm 12 failed under corepack 0.34); never bump on your own (§2.1)
- Commit gate → commit only after `pnpm build` succeeds: chain verify and commit with `&&` (never `;`), and never build in parallel with the dev server (human decision) (§14.4)
- WSL memory → the box has ~3.8 GB RAM: stop `pnpm dev` before `pnpm build` (running both gets the build OOM-killed, exit 137) (§14.4)
- Repo location → Linux filesystem only (`~/projects/agency-website`), never `/mnt` (§4)
- Extra files → root tool configs allowed; `src/lib/access.ts` + `src/lib/fields.ts` added (§4)
- Install scope → every §2.1 package except the Phase 8 group is installed in Phase 1 (§2.1)
- ESLint → eslint 10.13.0 kept: works with eslint-config-next 16.4.3; `no-html-link-for-pages` off (no Pages Router) (§2.1)
- shadcn → init with `-b radix -p nova`; its extra deps `cn` and `shadcn` were rejected: `cn()` uses clsx + tailwind-merge, and lines 1-96 of `shadcn/tailwind.css` are copied into globals.css (§2.1, §7)
- pnpm builds → build-script allowlist in `pnpm-workspace.yaml` (pnpm 11 names it `allowBuilds`; it replaces `onlyBuiltDependencies`) approves only `esbuild` + `unrs-resolver`. Ask before adding any other package, sharp included (§2.1)
- DB URL switch → `payload.config.ts` picks `DATABASE_URL_DIRECT` when the CLI command is `migrate`/`migrate:*` (checked via argv, because `PAYLOAD_MIGRATING` is set after the config loads) (§5.10, §12)
- Neon sslmode → use `sslmode=verify-full` in both URLs (`require` triggers a pg deprecation warning; same behaviour) (§12)
- R12 result → `(frontend)/not-found.tsx` only catches `notFound()` inside (frontend); unmatched URLs use `app/global-not-found.tsx` (see Branded 404). OG: inside a route group Next serves `opengraph-image` at a hashed path (`/opengraph-image-<hash>`), so it lives at the app root `src/app/opengraph-image.tsx` per §4 → `/opengraph-image`. Page metadata with explicit `openGraph.images` wins over the file (posts use their cover) (§9)
- Branded 404 → done in Phase 2: `app/global-not-found.tsx` + `experimental.globalNotFound` build fine (no fallback needed). It imports `globals.css` and `src/lib/fonts.ts` itself, a scoped exception to rule 14 (never renders under `/admin`); 404 copy lives in `site.ts` and both 404s share `NotFoundContent` (§9, §16)
- Phase 2 extra files → `src/lib/{fonts,icons,media}.ts`, `src/emails/theme.ts`, `src/app/global-not-found.tsx`, `src/app/(frontend)/error.tsx`, `src/hooks/payload/revalidateGlobals.ts`, `src/content/{home,pages,contact,privacy}.ts`, `sections/shared/{NotFoundContent,SectionHeading,PageHeader,EmptyState,CtaBanner,FaqAccordion}.tsx`, `components/layout/SkipLink.tsx`, `components/blog/CategoryNav.tsx`; `screenshots/` gitignored (§4)
- Error boundary → one `(frontend)/error.tsx` covers every data-fetching segment; uses Next 16.3+ `retry` (re-fetches), not `reset` (§13)
- Contact flow → `schemas/contact.ts` owns the option lists (Leads imports them); route order validate → rate limit → honeypot → `createLead` → emails. An email failure after the lead is saved is logged and the route still returns ok (§8)
- Email in dev → without `RESEND_API_KEY`, `lib/email.ts` logs instead of sending (production throws); without a contact email, `NewLeadEmail` is skipped with a logged error (§8, §12)
- Email styling → `src/emails/theme.ts` holds inline styles + hex equivalents of the §7 tokens; email clients can't read CSS vars (scoped exception to rule 11) (§7, §8)
- Test data → `pnpm seed:test` / `pnpm seed:test:clean` (`scripts/seed-test-data.ts`): 12 posts (10 in ai-agents, so it paginates) + 3 case studies + 1 author + 3 generated covers + 4 home-content stats (Phase 4 counters); markers: slug `test-`, tag `test-data`, alt `[test data]`, stat label suffix `(test data)` (other stats kept); must be cleaned before a phase is ticked (§10 Phase 3)
- `payload run` args → only positional args reach the script (flags like `--clean` are silently dropped), so scripts take `clean`, not `--clean` (§4)
- Media URLs → Payload returns absolute URLs once `serverURL` is set; `mediaImage()` (`src/lib/media.ts`) makes same-origin URLs relative so `next/image` `localPatterns` match; always render uploads through it. `src/lib/site-url.ts` is the single site-origin helper (§5.2, §12)
- Neon pool → `pg` pool uses `idleTimeoutMillis: 10000`, `maxLifetimeSeconds: 300` (no socket outlives a laptop sleep / Neon auto-suspend), `connectionTimeoutMillis: 15000` (covers a Neon cold start), `keepAlive`; `lib/queries/db.ts` adds a pool `error` listener (Payload only watches its first client; an unhandled pool error would crash Node) (human decision, Phase 5) (§2, §12)
- DB retry → every `lib/queries` read goes through `withDbRetry` (`lib/queries/db.ts`): one retry after 750 ms on connection errors only (`lib/dbRetry.ts` `isConnectionError` walks Drizzle's "Failed query" `cause` chain: pg 08xxx/57P0x, ECONNRESET/ETIMEDOUT/…, "Connection terminated…"); other errors are not retried (unit-tested) (human decision) (§4, §12)
- DB fallback → layout-level globals (`getSiteSettings`, `getNavigation`) and home-only reads (`getHomeContent`, `getLatestPosts`, `getFeaturedCaseStudies`) use `withDbFallback`: after the retry they log `[db] … unavailable` and return null/[], and callers fall back to `src/content` (`buildSiteConfig` in `lib/siteConfig.ts`, unit-tested). The fallback calls `connection()`: dev renders with defaults; a production background revalidation then fails ("static to dynamic at runtime") and Next keeps the last good page, so an outage never caches default branding. Detail/list pages (`/blog`, `/work/[slug]`, …) only retry and otherwise hit `error.tsx` (human decision) (§5.9, §13)
- Screenshots → `pnpm screenshot` scrolls the page and waits for every image (lazy images otherwise render blank), 120 s navigation timeout for dev cold compiles (§14.4)
- Category pagination → `/blog/category/[slug]/page/[n]` added (implied by §3.1 "same pattern as /blog", missing from the §4 tree); all list routes share `BlogListing` + `lib/pagination.ts`; `/page/1` → 308 to the base path, malformed/out-of-range `n` → 404 (§3.1, A20)
- Reserved slugs → `reservedSlugField()` (`lib/fields.ts`) wraps Payload's `slugField` with a validator from `lib/slugs.ts`: posts reject `page`/`category`, case studies and categories reject `page` (field error in the admin) (human decision) (§3.1, §5)
- Post rendering → `components/blog/RichText.tsx` wraps Payload's `RichText` with custom converters (heading ids, next/image uploads, internal links, `Code`/`callout` blocks); `CodeBlock` uses shiki `codeToTokens` + a CSS-variables theme (`--shiki-*` alias §7 tokens), so no innerHTML (§11); TOC ids come from `lib/lexical.ts` `createHeadingIds()` shared by converter + `extractToc` (§5.5, §9)
- Draft mode → `/api/preview` (timing-safe `PREVIEW_SECRET`, same-site path only) enables draft mode; `/api/exit-preview` disables it; post/case-study pages read drafts only when `draftMode().isEnabled` and show `PreviewBar` (+ `RefreshRouteOnSave` client leaf so admin live preview refreshes on save). Admin `livePreview.url` and `preview` both point at `/api/preview` (§5.5, C6, §11)
- `/api/revalidate` → POST, header `x-revalidate-secret` (timing-safe via `lib/secrets.ts`), body `{ path, type? }` with same-site paths only (§3.1, C13)
- SEO → every page uses `buildMetadata()` (`src/lib/seo.ts`): canonical, OG, Twitter `summary_large_image`; OG order `seo.ogImage` → cover `og` size → `defaultSeo.ogImage` → `/opengraph-image`. JSON-LD via `components/seo/JsonLd.tsx` (only sanctioned innerHTML, `<` escaped): Organization (layout), Article + BreadcrumbList (posts), BreadcrumbList (case studies, services), FAQPage (services). `app/sitemap.ts`, `app/robots.ts` (§9, §11)
- `NEXT_PUBLIC_SITE_URL` → required in production: `next.config.ts` throws a clear error on a production build/start without it (canonical/OG/sitemap need an absolute origin); dev falls back to `http://localhost:3000` (human decision) (§9, §12)
- Route-pattern revalidation → `revalidatePath` patterns must include the route group: `revalidateRoutePattern('/blog/[slug]')` (`hooks/payload/revalidateRoute.ts`) calls `revalidatePath('/(frontend)/blog/[slug]', 'page')`. Without the group the pattern matches no page tag and silently does nothing (found via the author-hook check; unit-tested). Concrete paths and `revalidatePath('/', 'layout')` are unaffected (§5.5, R6)
- Related revalidation → `hooks/payload/revalidateRelated.ts`: authors → every post page; categories → `/`, blog lists + pagination, category pages (old/new slug), every post page, sitemap; media → whole site (`revalidatePath('/', 'layout')`); all honour `disableRevalidate` (human decision) (§5)
- Security headers / CSP → assigned to Phase 6 (§10 task + acceptance); still per §11 / R4 (human decision) (§10, §11)
- Globals revalidation → `revalidateGlobals.ts` afterChange on all 3 globals calls `revalidatePath('/', 'layout')`, honouring `disableRevalidate` (human decision; spec had no hook) (§5.9)
- Header/footer data → `getSiteConfig()` in `lib/queries/globals.ts` merges site-settings + navigation over `site.ts`; socials render as text links (lucide 1.x has no brand icons) (§5.9, §3.2)
- Reduced motion (CSS) → one `prefers-reduced-motion` rule in globals.css makes all CSS animations/transitions instant (shadcn sheet/accordion, hovers) (§6.5)
- shadcn adds → every `shadcn add` re-adds the `cn` package; remove it and import `cn` from `@/lib/utils`. `button` gained a `cta` size for marketing buttons (§2.1, §7)
- Token rename → spec `--color-accent` → `--color-brand`, `--color-muted` → `--color-fg-muted` so they don't collide with shadcn's `muted`/`accent` surface utilities, which keep shadcn's names (human decision) (§7)
- Payload email → `@payloadcms/email-resend@3.92.1` (exact, lockstep with Payload) when `RESEND_API_KEY` is set; otherwise a console adapter logs one info line per email, so nothing crashes and Payload doesn't warn (human decision) (§2.1, §12)
- Payload serverURL → `NEXT_PUBLIC_SITE_URL`, falling back to `http://localhost:3000` outside production; without it Payload warns on emails that need absolute URLs. Cookie-auth API calls must send an allowed `Origin` (browsers do) (§12)
- AGENTS.md → generated by `next dev` (points at the bundled Next docs); committed, never hand-edited (human decision)
- @types/node → bumped to `^24.19.2` to match the Node 24 runtime (human decision) (§2.1)
- React Email → `@react-email/components` (deprecated) replaced by `react-email@^6.11.6`; import components + `render` from `react-email` (human decision) (§2.1, §8)
- Peer warnings → known and accepted: eslint-plugin-import/jsx-a11y/react declare `eslint ≤9` (they work on 10); vite 8's optional `esbuild` peer resolves 0.25.12 (vitest works). pnpm prints these only on `pnpm add` (§2.1)
- html.js gate → a plain `<script id="js-gate">` in the `(frontend)` layout `<head>` (`src/lib/js-gate.ts`); React 19 renders the constant verbatim, so no `dangerouslySetInnerHTML`. `next/script` `beforeInteractive` was rejected: in the App Router it queues inline code in `<body>` (`self.__next_s`) until Next's runtime loads, i.e. after first paint. `<html suppressHydrationWarning>` for the added class (§6.5, C5)
- Lenis → `SmoothScrollProvider` uses `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`, not the hook (the hook reads `false` during hydration and briefly created Lenis); `anchors: true` honours each target's `scroll-margin-top`; scroll reset skipped on first render (hash links/restoration) (§6.3, R7)
- gsap.matchMedia → with a conditions object the callback runs only when a condition matches, so list both `reduce` and `no-preference` (§6.2, §6.5)
- Hero intro → `SplitTextReveal`: masked lines rise (`yPercent`, expo.out, 0.9s), `[data-intro]` items fade up after. Skipped when the SSR headline has been on screen > 800 ms at hydration (would read as a glitch; prod: desktop ~150 ms gap, 4× CPU mobile 660 ms+). `[data-intro]` has a 1s CSS fallback reveal. Split matches browser hyphen breaks (`prepareText` + zero-width delimiter); if the split height still differs it reverts and skips (CLS 0); masks unwrapped on complete (R8, §6.2)
- Phase 4 extra files → `src/lib/{js-gate,counter}.ts`, `src/providers/MotionProvider.tsx`, `components/motion/{StaggerItem,PinnedSteps,NodeSequence,HorizontalScroll}.tsx` + `revealVariants.ts` (shared fade-up/instant variants and the no-JS fallback cancel), beside the §4 wrappers (§4)
- Reveals → `Reveal`/`Stagger`+`StaggerItem` use `whileInView` with keyframe arrays and no `initial`; `html.js [data-reveal]` hides, with a 2.5s CSS fallback reveal cancelled on hydration (`[data-intro]` 1s). Motion 14: `delayChildren: stagger(0.08)` (`staggerChildren` is deprecated). §3.2 wording kept: Services stagger, Latest posts a single `Reveal` (§3.2, §6.5, C5)
- Trust marquee → CSS-only loop (40s linear, constant speed: not a §7 token) with a pause/play toggle for WCAG 2.2.2, shown only behind `html.js`; no storage (human decision) (§3.2, §6.5)
- Pinned sections → built in `gsap.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)')` with `invalidateOnRefresh`. Process pins the section (0.6 viewport per step, human decision), steps reached get `data-active`, others muted by colour only (AA contrast). Featured work: row layout set by CSS (gate + media query, so no shift at hydration; native overflow scroll as no-JS fallback), only the card row pins, centred below the navbar, 1:1 travel (human decision); focusing an off-screen card scrolls to it; section uses `overflow-x: clip` (§3.2, §6.2)
- GSAP gotchas → Tailwind v4 `scale-*` uses the CSS `scale` property, which multiplies with GSAP transforms: use `[transform:…]` on GSAP targets. GSAP rounds px values (`autoRound`): SVG line draws use `pathLength={100}`, not 1 (§6.2)
- Counters → value is numeric in the schema; `lib/counter.ts` keeps decimals and grouping on every frame (unit-tested); invisible final value reserves width, sr-only final for screen readers; a counter already on screen at hydration keeps its value (§3.2, C12)
- Page transition → `(frontend)/template.tsx`: opacity-only fade on client navigation (a transform would break sticky/pins); first load has no `initial` (SSR visible, LCP untouched); module flag tells first load from navigation (§10 Phase 4, A19)
- LCP images → list pages load the first row eagerly: `BlogListing` passes `PostGrid eagerCount={3}`, `/work` makes its first 3 `CaseStudyCard`s eager (Next 16: `loading="eager"` for multiple LCP candidates; `priority` is deprecated, still used on the navbar logo and detail covers → Phase 6 image audit). Next's dev LCP check keys images by URL (last wins), so a duplicate cover rendered lazily later on the page can warn falsely (seen only with shared test covers) (§9, §10 Phase 6)
- 404 console line → the 404 page logs Chrome's `Failed to load resource: 404` for the document itself; that is the correct status (a soft 200 would hurt SEO), not an app error, so Phase 4's "no console errors" was judged on app/runtime messages (human may overrule) (§9, §10 Phase 4)
- Playwright browsers → live in `~/.cache/ms-playwright`; if that cache is cleared, restore with `pnpm exec playwright install chromium` (pinned 1.64.1) (§14.4)
- Home JS budget → §10 Phase 5 "< 200 KB" replaced: the 3D adds 0 KB to home's initial JS (all in the lazy chunk) AND home first-load JS ≤ 300 KB gzip, excluding the lazy 3D chunk and the Phase 8 chat bundle; also a Phase 6 acceptance item. Measured as the gzip transfer of the home HTML's `<script src>`s on a production build (prefetched routes don't count). Why: Next 16 + React 19 ≈156 KB and the bare 404 ≈206 KB, so 200 was unreachable; Phase 4 home was 309 KB (layout: GSAP 46, Motion 43, Lenis 11). Cuts made in Phase 5: Radix mobile-menu sheet loaded on first use (−11.5 KB) and `LazyMotion` features loaded async (−3 KB; Motion's engine is in the `m` core, so dropping springs/`stagger()` saved only 1.7 KB and was reverted) → 297.4 KB. 280 was first chosen, then raised to 300 because the only remaining lever was lazy-loading GSAP (Lenis + hero intro need it at first load). Phase 6 should push further below 300 without weakening motion (human decisions) (§10)
- Phase 5 extra files → `components/three/{network,colors,glowTexture,camera,quality,adaptiveQuality}.ts`, `{ExitRig,DevStats,HeroPoster}.tsx`, `effects/SoftBloom.tsx`, `scripts/hero-poster.ts` (`pnpm hero:poster`), `public/images/hero-poster{,-mobile}.webp`, `lib/{dbRetry,siteConfig}.ts`, `lib/queries/db.ts` (§4)
- Agent Network → seeded layout (`network.ts`, unit-tested; same seed = same picture, so the poster matches); nodes = InstancedMesh + a camera-facing halo InstancedMesh (radial-gradient texture: the camera never rotates), edges = one LineSegments, particles = one Points; all motion is buffer writes in `useFrame` with per-frame state in refs (React Compiler lint forbids mutating `useMemo` values; ref props must end in `Ref`). Camera fov 35 at z 13 (round nodes on wide screens); CSS `mask-fade-scene` keeps the headline area clean; cursor via the hero `<section>` (canvas `pointer-events: none`), mouse only; exit ScrollTrigger in `HeroSceneLoader` → ref → `ExitRig` dolly (z 13 → 20) + material fade (§6.4, A18)
- Device tiers → `useDeviceTier` (`resolveDeviceTier`, unit-tested): low = reduced motion, < 768px, `deviceMemory` ≤ 4 or no `WebGL2RenderingContext` (capability check, no context created); high = ≥ 8 cores and memory ≥ 8 GB or unknown; else mid. Server snapshot = low. Counts high 600/60 particles, mid 250/25; DPR high 1.75, mid 1.5 (human decision); `frameloop="never"` while the hero is off-screen; canvas keyed by tier (§6.4, A17)
- Bloom + adaptive quality → `SoftBloom` (no composer MSAA, `UnsignedByteType`, bloom `resolutionScale` 0.5, 4 levels; `EffectComposer` `resolutionScale` only scales a depth pass): measured 25–27 fps → 60 fps on the user's laptop. `AdaptiveQuality` (pure, 10 unit tests) replaces drei `PerformanceMonitor`: 500 ms buckets of frame interval + main-thread work (`addEffect`/`addAfterEffect`); slow = < 50 fps AND (work > 3.5 ms OR interval CV > 0.3); steady caps (30/24/48 fps, low work) never step down; down after 4.5 s sustained, up after 10 s good, a level failing within 15 s of recovery is locked; poster only after 6 s < 20 fps at the last step; pauses after mount/resize/visibility/back on screen/each change (human decisions) (§6.4)
- Hero poster → `pnpm hero:poster` (needs `pnpm dev`; uses `?tier=high`) captures the network layer only (no text/glow/grid/mask/dev indicator, transparent) early, before adaptive quality can act: landscape 1600×935 (~152 KB) for ≥ 768px, portrait 430×649 at 1× (~43 KB) for phones (art direction via `getImageProps` + `<picture>`, `unoptimized` so the tuned WebP is served as-is, eager + `fetchPriority="high"`). Shown at once, cross-faded out once the canvas has drawn, shown again if the canvas is removed. It is now the LCP element on all tiers (allowed by §10 P5) — Phase 6 checks mobile LCP. Re-run it when `--color-3d-*` or the scene change (human decision) (§6.4, §10 Phase 0)
- Dev-only overrides → `/?fps` (stats-gl panel) and `/?tier=low|mid|high`; both fold away in production builds (verified: `?tier` ignored, no stats code in chunks). `data-tier` / `data-quality` attributes stay for tests (human decision) (§6.4)
- Hero headline typography → hyphenated words wrapped in `min-[375px]:whitespace-nowrap` spans (below 375px "production-ready" is wider than the headline box at the minimum display size) and the last two words joined by a no-break space (no one-word last line); SplitText line matching unchanged, CLS 0 from 320 to 1920 (human decision) (§3.2, §7)
- Software WebGL → `HeroSceneLoader`, after idle and before the dynamic import, calls `probeSoftwareRenderer()` (`components/three/softwareRenderer.ts`: throwaway WebGL2 context, unmasked renderer read, `WEBGL_lose_context`; matcher unit-tested). SwiftShader/llvmpipe/softpipe/"Basic Render"/"Software" or no context → poster (like low tier) and the 3D chunk is never fetched. Mid/high tier only; low tier still creates no context. Dev `?tier=` skips the probe (`allowSoftwareRenderer`; headless Chromium here is always SwiftShader, so `pnpm hero:poster` still renders). Why: headless Chrome (Lighthouse, PSI) and GPU-less machines rendered on the CPU: desktop home TBT 22 s → 0.8 s (check after canvas creation) → 0.07–0.11 s (probe before import), Performance 57 → 98–99 (human decision, Phase 6) (§6.4)
- Image priority → Next 16 `priority` removed: detail covers `loading="eager"` + `fetchPriority="high"`; list pages' first card `highPriority` (eager + high), the rest of the first row eager; navbar logo eager only. Logos get `fitHeight()` (`lib/media.ts`) so the srcset matches the displayed height. List-page cards render `h2` (`headingLevel`), home sections keep `h3` (axe/Lighthouse heading-order) (§9, §13, §10 Phase 6)
- Lighthouse → `pnpm dlx lighthouse@13.5.0` (CLI only, not in package.json, like shadcn) against `pnpm start`, Chromium launched with `--remote-debugging-port` (chrome-launcher can't connect on this WSL box). This box's benchmarkIndex swings 325–1030, so lab mobile scores are noisy; the human's real-Chrome run is authoritative (human decision) (§1, §10 Phase 6)
- Security headers → `src/lib/security-headers.ts` (pure, unit-tested) → `next.config.ts` `headers()`. All routes: nosniff, `strict-origin-when-cross-origin`, Permissions-Policy (camera/mic/geo/payment/usb/topics off), HSTS 2 y + includeSubDomains (prod only, no preload). Frontend CSP per §11 + `style-src 'unsafe-inline'`, `worker-src 'self' blob:`, `base-uri`/`form-action 'self'`, `object-src 'none'`; dev adds `'unsafe-eval'` + `ws:`. Admin CSP on `/admin/*` + `/api/*` (later rule wins): `'unsafe-eval'`, jsDelivr (Payload's Monaco loader), Gravatar (default avatar), bucket origins for client uploads, `frame-src 'self'`; `/api/(contact|revalidate|preview|exit-preview)` get the frontend CSP back. Verified: zero violations on every frontend route, 3D chunk + canvas, admin login/lists/edit/globals, Monaco, live preview (human decision) (§11, R4)
- zod jitless → `z.config({ jitless: true })` in `schemas/contact.ts`: zod 4 probes `Function('')` (caught, but a CSP violation report) (§11)
- e2e → `playwright.config.ts` (desktop 1440 + Pixel 7; `webServer` = `pnpm start`, so build first), `tests/e2e/{routes,blog-pagination,contact,mobile-nav,a11y,security}.spec.ts` + `helpers.ts`. Needs `pnpm seed:test` data *in the build* (static pages). Contact happy path intercepts `/api/contact` by default; `E2E_REAL_CONTACT=1` submits for real (`delivered@resend.dev`; creates a lead, sends emails, uses quota). axe: WCAG 2.0–2.2 A/AA + best-practice, fails on serious/critical, minor/moderate attached. CI: `.github/workflows/e2e.yml` (guard → migrate:fresh → seed → seed:test → build → e2e → seed:test:clean; secrets on an empty, disposable Neon branch, see "CI database") (human decision) (§10 Phase 6)
- a11y fixes → code blocks' `<pre>` is focusable (scrollable-region-focusable); the 404 watermark is CSS generated content (axe colour-contrast on decorative text) (§6.5)
- Favicon → `src/app/icon.svg` placeholder mark (OG image's accent dot on the dark bg; hex equivalents, scoped rule-11 exception); frontend + 404 link it, admin keeps Payload's icons. Fixed Lighthouse Best Practices 96 (`/favicon.ico` 404). Replace with the real logo in Phase 7 (§7, §9)
- inlineCss → tried `experimental.inlineCss`: no mobile LCP gain (3.4–3.9 s), page HTML 15 → 41 KB gz, admin 14 → 185 KB gz; rejected (§10 Phase 6)
- Mobile lab deviation → §1 mobile Performance ≥ 85 and LCP < 2.5 s are not met in lab (Lighthouse simulated slow 4G): medians home 77 (human real-Chrome 79, LCP 3.4 s, TBT 490 ms), service 83, /blog 90, post 88; LCP 3.0–3.8 s. Cause: ~300 KB first-load JS starts before the LCP paint (blocking JS → LCP 2.0 s, P 99). Tried: `inlineCss` (no gain), GSAP + Lenis removed entirely as a ceiling for lazy-loading them on touch (home median 86, LCP 3.7 s, −52 KB; the real lazy version would land lower and break rule 4), so not built. Accepted: lab mobile below target; mobile LCP gated on field p75 from Vercel Speed Insights after launch (Phase 7). Desktop ≥ 95 everywhere (human decision, Phase 6) (§1, §10 Phase 6)
- CI database → `payload migrate` (3.92.1) has no non-interactive mode: if `payload_migrations` holds the dev-push marker (batch −1) it always prompts, and in CI it exits. CI therefore rebuilds an empty, disposable Neon branch on every run: `scripts/ci-db-guard.ts` (refuses if the DB has users, leads or non-`test-` posts) → `payload migrate:fresh --force-accept-warning` (drops `public`, runs every committed migration) → `pnpm seed` + `pnpm seed:test`, all with `NODE_ENV=production` (push is on whenever NODE_ENV ≠ production, which is what writes the marker). Verified on a Postgres 17 container: reproduced the prompt, then fresh → seed → build → e2e. The production branch was built by dev push too, so Phase 7 must baseline it before the first `payload migrate`; options and risks are in §10 Phase 7 (option A, in-place baseline after a schema diff, recommended) (human decision) (§5.10, §10 Phase 6/7)
- Dev/prod database split → local `.env` points at the Neon `dev` branch (`ep-delicate-cherry-…`, copied from production on 2026-11-12); production (`ep-dark-frog-b4y6sctq`) gets schema only from committed migrations. Backup: `prod-backup-2026-11-12` (`ep-snowy-truth-…`), read via the gitignored `.env.prod-backup`. Guard: `PRODUCTION_DB_ENDPOINT` (§12, set in local `.env`) + `assertNotProductionDb()` (`src/lib/dbGuard.ts`, unit-tested), called in `payload.config.ts`: refuses the production endpoint unless `NODE_ENV=production`, and refuses `migrate:fresh/reset/down/refresh` on it always. Unset (CI, fresh clones) = off (human decision, Phase 7 prep) (§5.10, §12)
- Production baseline → done 2026-11-13 (Option A, §10 Phase 7): the backup and the migration-built reference had identical schemas (`pg_dump --schema-only`, same SHA-256: 38 tables, 14 enums, 126 indexes, 51 FKs). Rehearsed on `prod-rehearsal` (`ep-withered-rain-…`): guarded transaction (abort unless exactly one `dev/-1` row) → `migrate` with no prompt → app + admin login OK. Then the same on production (`ep-dark-frog-b4y6sctq`): `payload_migrations` = `20261029_214852_initial / batch 1`, `migrate` → nothing to run, `migrate:status` → ran. Branches `prod-backup-2026-11-12` (restore point) and `prod-rehearsal` kept for now (human decision) (§5.10, §10 Phase 7)
- Launch task: rotate the `neondb_owner` password once, while setting the Vercel env vars, and update local `.env`, `.env.prod-backup` and both CI secrets. A password prefix appeared in a Claude Code session during the baseline prep (human decision, rotation deferred to launch) (§11, §12, §10 Phase 7)
- Credentials in tooling → never echo, `source`, `cat` or print any part of a connection string or password, even redacted; confirm a database by its Neon endpoint ID (`ep-…`) only (human rule) (§11)
- Media storage → Supabase Storage (S3-compatible, free tier, no card) replaces Cloudflare R2. `@payloadcms/storage-s3` with `S3_ENDPOINT` (`https://<ref>.storage.supabase.co/storage/v1/s3`), `forcePathStyle: true`, request/response checksums `WHEN_REQUIRED` (newer AWS SDK defaults trip S3-compatible APIs), `clientUploads` kept. Bucket `media` is public: with `S3_PUBLIC_URL` (bucket URL incl. `/storage/v1/object/public/media`), media gets `disablePayloadAccessControl` + `generateFileURL` (`src/lib/storage.ts`, unit-tested), so files are served by Supabase, not proxied; `next.config.ts` allows exactly that path in `remotePatterns`. Unset `S3_BUCKET` = local disk (dev, CI). The keys are server-only. Local dev uses the public bucket `media-dev`, production `media`. `S3_PUBLIC_URL` is the bucket's public URL (`https://<ref>.supabase.co/storage/v1/object/public/<bucket>`), not the dashboard page. Verified 2026-11-13 on `media-dev`: a server upload stored the original and all 4 sizes, publicly readable; an admin browser upload went direct (signed URL → PUT to Supabase, no CSP/CORS errors), stored under a UUID prefix with sizes generated (no upscaling: `hero` is skipped for images under 1600 px wide); `next/image` serves both as WebP and rejects other hosts; delete removes the objects (human decision, Phase 7) (§2, §5.2, §12)
- Analytics → Umami Cloud (free, cookieless): `components/layout/Analytics.tsx` renders a plain `<script defer>` (src `NEXT_PUBLIC_ANALYTICS_SRC`, `data-website-id` = `NEXT_PUBLIC_ANALYTICS_DOMAIN`) only when both are set. Not `next/script`: it is a client component and cost ~6 KB of home first-load JS (298.7 → 304.8 with test data). The CSP adds the script origin and Umami Cloud's event host `gateway.umami.is` (`analyticsEventOrigins`, unit-tested; read from its script.js). Verified: script 200, `POST gateway.umami.is/api/send` allowed, no CSP violations, admin untouched (human decision) (§2, §11, §12)
- Speed Insights → plain `<script defer src="/_vercel/speed-insights/script.js">` (`components/layout/SpeedInsights.tsx`), rendered only when `VERCEL=1` (the path 404s elsewhere: local, CI). The `@vercel/speed-insights` package was tried and removed: its client component pushed home to 301.6 KB, and in dev it loads a debug script from va.vercel-scripts.com. No dependency added. Enable Speed Insights in the Vercel project. It is the field-data gate for mobile LCP (Phase 6 deviation) (human decision) (§1, §2)
- Deploy migrations → `vercel-build` (Vercel runs it instead of `build`): `if [ "$VERCEL_ENV" = production ]; then NODE_ENV=production payload migrate; fi && next build`. Production deploys only, so a preview of an unmerged branch never migrates production; a failed migrate fails the build. Needs `DATABASE_URL_DIRECT` in the Production env scope. Verified on a throwaway Postgres 18: migrate ran with no prompt, then the build (human decision) (§5.10, §10 Phase 7)
- JS budget scope → the 300 KB home first-load ceiling covers the app's own scripts (`/_next/static/…`) only. Third-party monitoring scripts (Umami ≈ 4 KB gz, Speed Insights) are tracked separately. Measured 2026-11-13 with test data: app 298.7 KB, plus Umami 4.0 KB (human decision, Phase 7) (§10 Phase 5/6)
- Sitemap freshness → on Vercel, `revalidatePath('/sitemap.xml')` from the Payload hooks leaves the cached sitemap stale (seen 2026-11-13: the post was live on `/blog`, `/` and its own page within 3 s of publish, but still missing from the sitemap ~10 min later). The prerender carries `_N_T_/sitemap.xml`, and on a local `next start` the same revalidation works (5 → 17 URLs). Fix: `export const revalidate = 3600` in `sitemap.ts` as an hourly backstop, keeping the hook call (option (a), human decision, Phase 7) (§5.5, §9)
- Bundle analysis → `pnpm analyze` (`next analyze`, Turbopack-native); `@next/bundle-analyzer` is webpack-only and stays unused (§2.1, §10 Phase 6)

### Open checks (resolve in Phase 1)
- [x] ESLint 10 compatibility with `eslint-config-next` 16.4.3: peer is `eslint >=9`; a probe TSX ran every plugin (TS, react, react-hooks, jsx-a11y, @next) with no crashes, although nested plugins still declare `^9` peers
- [x] `@payloadcms/storage-s3` 3.92.1 client-uploads option: `clientUploads` exists (`boolean | { access }`) and is enabled; it needs bucket CORS to allow PUT from the site. Also `alwaysInsertFields: true`, so the schema matches whether or not S3 is enabled
- [x] React Email pairing: since v6, `react-email` exports every component and re-exports `@react-email/render` (`render(node, { pretty?, plainText? }): Promise<string>`). All other `@react-email/*` packages are deprecated except `render`/`ui`/`editor`. `resend` has only an optional peer on `@react-email/render`, which `react-email` provides

### Upstream warnings (R14)
- Browser console, home desktop/mid-high tier, once the hero canvas mounts: `THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.` Raised by three 0.186.1 for the `new THREE.Clock()` inside `@react-three/fiber` 9.8.2's store (not our code). Unfixable without a version change (§2.2); accepted (human decision, Phase 5). Re-check on the next deliberate R3F/three bump
