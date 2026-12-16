# Apex — GitHub Pages release

**Mandatory development rule:** all changes must remain compatible with GitHub Pages as a static website. Use browser-compatible technologies and client-side storage; no backend, server-only APIs, secret-bearing server configuration or custom server routing may be required. Preserve existing data, features and experience unless changes are explicitly authorized. Keep this package self-contained, retain relative assets and hash routing, and verify packaged resources and affected browser behavior at root/repository URLs after significant changes. If a feature cannot meet these constraints, explain the limitation and propose a compatible alternative before implementing it. Local build/test tools are never production runtime dependencies. No commit, push or publication is authorized by compatibility checks alone.

A personal, responsive running companion for Benz: 47 weeks from November 2, 2026 through September 26, 2027. Primary goals: sub-2 at Chi Town Half Marathon (April 3) and sub-4:30 in Berlin (September 26). Secondary events: Shamrock Shuffle (March 21), Cinco de Miler (May 8) and Soldier Field 10 (May 29).

## Performance & Analytics

Choose Half Marathon or Full Marathon for race outlooks, observed trends, training progression, checkpoints and coach insights. Log actual weekly mileage in Training Progression. Add verified results in Performance Trends. Settings manages additional events and the Overview countdown. JSON and Markdown can include both campaign outlooks and actual weekly logs. The former Reports URL remains supported.

## Export Training Plan

Settings groups export and fitness references. Expand Data to include to customize the export, or open Sharing and Bevel for file guidance. Workout Details uses the prescribed phase and workout-specific paces.

In Settings, choose JSON or Markdown, select data sections, and export the entire plan or an inclusive date range. The file is generated locally and labels planned workouts, actual records and conditional projections. Weekly actual summaries require the whole week to fit. Profile and reference snapshots apply across dates. Bevel documents plan creation through Bevel Intelligence. Direct import of these generic files is unverified.

## Features and dependencies

Overview with an interactive compact 47-week mileage arc and current-week marked-distance context, a date-driven Today's Workout card and dynamic primary-race countdown, Monday-first icon-only monthly Overview calendar, phase/week Calendar, six consistent workout categories with subtype filters and combined-day icons, calculated HRR zones with clearly estimated effort pace examples, campaign-specific volume charts, Settings for exports, athlete history, 14 strength guides with static two-frame movement illustrations and front/back muscle-region maps, and a unified Performance & Analytics page. Verified 5K/10K PBs, reported versus derived paces, Riegel equivalents and goal gaps remain distinct. Performance Trends supports local verified-result entry. Settings manages events and countdown focus. Optional manual completion marks and JSON export stay in the current browser. Overview retains Today, race countdown, weekly summary, monthly calendar and the training arc; its former plan-note and small performance-summary panels are removed. Full race performance remains on its dedicated page. The calendar is a proposal, not completed activity or confirmed race readiness.

Shared interface refinements include readable supporting text, consistent form/focus/error states, field-linked validation, 44px dialog controls, responsive keyboard-accessible tables and focus clearance for mobile navigation. Historical records and local-storage formats are preserved. Local Chrome checks cover all nine views and the Reports alias at 320, 390, 768 and 1440 px; physical-device, screen-reader and live Pages checks remain outstanding.

Plain HTML/CSS and classic JavaScript; no packages, build step, Node installation, backend, account, keys, CDN, or remote fonts are needed to publish or use this folder. A modern browser with JavaScript is required. Research/event links are external only when opened. All application assets are local.

Scheduled running excludes the additional warm-up/cool-down running shown separately. The half marathon retains its exact 21.0975 km distance. Today follows Chicago except W12–13 (Bangkok, UTC+7). December 12 Bevel observations update pace references from Week 7. Weeks 1–6 retain their original prescriptions. The 25-week Berlin block follows the half marathon with recovery, endurance, fueling practice and taper. Friday recovery runs spread the load in W35–37, W39–41 and W43–44. Peak W43 is 57 km with 19 km easy + 7 km at MP capped at 180 minutes. Berlin splits target 4:27:15. See the calendar for conditional training and readiness reviews.

## Complete repository structure

~~~text
.
├── .nojekyll
├── README.md
├── index.html
├── styles.css
├── app.js
├── training.js
├── exercises.js
└── assets/
    ├── apex.svg
    └── terrain.svg
~~~

These nine files are the entire release. Put their CONTENTS at the repository root; do not upload a parent release/ folder. Keep the empty .nojekyll file (Finder: Command-Shift-period reveals hidden files). No custom workflow is needed: GitHub manages branch-based Pages deployment. No CNAME, base tag, URL rewrite, custom 404, package manifest, or machine configuration is required. The full development README.html is intentionally excluded; the app does not reference it. The no-JavaScript message explains how to enable the app; no private archive is needed.

## Before publication

This app embeds the athlete's birth date, body metrics, HR values, race history and full plan. Visitors can read these from the site and its static files. They are deliberately preserved, not anonymized. A private repository does not by itself make a Pages website private. Confirm the intended repository, visibility and access policy before publishing. No push, repository creation, Pages setting change or publication was performed to prepare this folder.

No credentials are required or intentionally packaged. Common credential-pattern checks are useful but are not an exhaustive security audit. Keep exports, .env files, private keys, browser profiles, archives and QA material out of this repository.

## Publish to GitHub Pages — owner actions after approval

1. Create an EMPTY GitHub repository using your own account and intended visibility. Do not prepopulate a competing README. Pages availability depends on your plan and organization policy. Copy its actual HTTPS clone URL.
2. Open Terminal in this release folder, or a separate copy of these nine files. Verify index.html and .nojekyll are at the top level. For a fresh folder with no Git repository, use the following commands, replacing OWNER and REPOSITORY with the actual destination. Do not run git init over an existing checkout; use that repository's normal review process instead.

~~~sh
git init -b main
git add index.html styles.css app.js training.js exercises.js assets/apex.svg assets/terrain.svg README.md .nojekyll
git diff --cached --stat
git diff --cached
git commit -m "Prepare Apex static release"
git remote add origin https://github.com/OWNER/REPOSITORY.git
git remote -v
git push -u origin main
~~~

Authenticate with your own GitHub account through the normal credential helper or SSH process; never put a token in these files or the remote URL. If Git requests a commit identity, configure your own name and verified or GitHub noreply email for this repository.

3. On GitHub open Settings → Pages → Build and deployment. Select Source: Deploy from a branch; Branch: main; Folder: /(root); Save. Do not select GitHub Actions as a custom publishing source for this package. GitHub still uses its own deployment run internally. No custom workflow or deployment token needs to be added.
4. Wait for GitHub's Pages deployment to finish; inspect Actions if it fails. Open the URL shown in Settings → Pages. A normal project URL has the form https://OWNER.github.io/REPOSITORY/ (placeholders only). Use the trailing slash. Confirm HTTPS and enable Enforce HTTPS when available. No domain or DNS change is needed for the standard URL.
5. Check Overview, Calendar, Workouts, HR Zones, Performance & Analytics, Athlete and Strength at phone/tablet/desktop sizes. Open sessions, both analytics campaigns and exercise guides; check search/filtering, exact race totals, charts, Escape/focus, and JSON export. Temporarily mark a session, refresh, then undo it. Open and refresh /REPOSITORY/#calendar directly. Use hash routes; /REPOSITORY/calendar is not a route. Check for missing resources or browser security errors.

Official instructions: [publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [creating a static Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site). The .nojekyll marker disables Jekyll processing.

## Update and redeploy

Keep a private source-project backup with its tests, build helpers, canonical README and AGENTS instructions. This release is independently editable and deployable; those development files are not production dependencies.

Preferred: edit the original source project, preserve its training contracts, run node scripts/check.cjs, node scripts/build-release.cjs, and node --test tests/plan.test.cjs tests/performance.test.cjs tests/daily.test.cjs tests/presentation.test.cjs tests/audit.test.cjs tests/segments.test.cjs tests/guidance.test.cjs tests/release.test.cjs from that project's root. The builder refreshes the nine release files with content-derived asset versions and HTML security/referrer metadata. It refuses unexpected files or links and never deletes a repository. If this release folder has become a Git checkout, generate in a clean source copy and copy the nine reviewed files into the checkout instead. Never overwrite .git or existing repository settings.

Alternatively, edit the static files directly in a separate release checkout with no build required. If a referenced asset changes, update its ?v= query in index.html; if terrain.svg changes update its version in styles.css, then update the stylesheet version in index.html. Versions are cache keys; the source builder computes SHA-256 prefixes automatically. Preserve relative paths, deferred script order, the HTML Content Security Policy, no-referrer metadata, and .nojekyll. Inline styles are allowed for existing UI rendering; inline scripts and remote resources are blocked. Keep this README aligned with intentional deployment changes.

Preview through any local static HTTP server rooted at this folder, then repeat the checks above. No file outside this folder is needed. Direct file opening is supported by classic scripts, though browser storage policies may differ; HTTP preview is preferred for deployment checks.

In the release repository, start from an up-to-date clean main, create an update branch, copy/edit the intended files, inspect git diff, stage only the nine release paths, commit, push that branch and open a pull request. Merge after review. Every later push/merge to the configured main branch automatically redeploys; it is a publication action. No local test workflow is included in this minimal package. Verify the live deployment after each approved update. To roll back, revert the relevant commit through the same reviewed process; do not force-push.

## Today's Workout

The first Overview card resolves the current training date to the same calendar day object, independently of the week being browsed. It displays type, main km, effort/pace/HR reference, estimated all-in running duration, additional preparation and strength details, or a clear rest message. Tap for the full inspector. Dates outside the campaign show no prescription. A minute/focus/visibility check updates changed dates; an open dialog defers refresh until close. Duration estimates exclude walking, untimed mobility and strength; no activity is marked complete automatically.

## Categories, monthly calendar and effort guides

Easy Run (easy/recovery), Long Run (regular/progressive), Speed (steady/fartlek/tempo/intervals/race practice), Strength, Rest (full/active) and Race are presentation categories over the original prescriptions. Combined days show multiple category icons; mileage is counted once. Reports show planned days by category, with overlap identified. No progressive session is invented when none is prescribed.

Overview keeps Today first and replaces the week strip with a Monday-first month grid, defaulting to the training month. Browse previous/next months or return with This month. Cells contain dates, category icons and a subtle manual-completion dot; tap for the original full details. Dates outside the campaign have no fabricated prescription. One existing date-based completion mark applies to the whole combined day. Browsing the month does not change Today or the full Calendar's selected week.

Current RHR is63bpm, maximum201, and HRR138. Rounded HRR bands are132–146 /146–160 /160–173 /173–187 /187–201bpm. December 12 observed paces (average and range, min/km) are Z2 6:40 (6:25–6:55), Z3 6:18 (6:03–6:33), Z4 5:51 (5:36–6:06), and Z5 5:24 (5:09–5:39). Observed ranges overlap. Progressive coaching targets apply from Week 7.

Strength artwork is original inline SVG: no added files, downloads, animations or dependency. Setup/end frames supplement written technique. Front/back maps distinguish primary/secondary muscle regions; deep structures are listed in text, not individually outlined. Follow written cues and individual comfortable range.

## Apex v2 training and calculations

Weeks 1–6 retain original prescriptions. Travel Weeks 12–13 have three runs and 25/21 km all-in. Week 14 is an easy return with a shorter option, and CP1 moves to Week 15 (February 9), conditional on recovery. The plan starts phase-progressive targets in Week 7, with explicit workout paces taking precedence. Settings shows observed Bevel references. Practical LT1 is 156 bpm and LT2 is 181 bpm. Historical LTHR and HRR calculation are preserved.

The planned all-in total includes warm-up, work, between-rep jogs, easy remainder and cool-down. Walking and mobility are excluded. Timed distance is seconds divided by midpoint seconds/km. Calculations retain unrounded segments and round sums to four decimals. Easy share uses both all-in distance and time. Overview, Calendar, Reports and exports use the same totals. Training outside race day excludes both race and race-day preparation. Weekend and weekday guidance appear in the existing workout details. Checkpoint contingencies are coaching guidance for manual review.

Chi Town race details show a conditional 1:58:05 plan with splits, race nutrition and three strides inside the 1.2 km preparation. Current fitness uses the longest recent eligible race. The 100% plan scenario assumes checkpoint success, initially a 44:00 8K equivalent. Riegel k=1.07 projects the half; Berlin uses Model 1 with planned mileage. Goals and marks do not drive forecasts. Controlled rehearsals do not establish race fitness. Schema v3 JSON and Markdown exports include workouts, targets, checkpoints and race execution.

## Peak half-marathon sessions and checkpoints

W10 uses 3 × 7 minutes at threshold. W16 uses 2 × 2.5 km at HM effort only after a comfortable CP1. Otherwise shorten to 2 × 2 km and run the balance easy. Added Berlin distance is easy. Shorten Thursday and omit Friday running if recovery is poor. Preserve the 43 km W42 cutback and the 180-minute W43 cap.

After December 15, 2026, prescribe non-race runs in 0.5 km all-in increments. Keep distance rounding within easy running. Preserve exact events, time caps and completed sessions. W7, 11, 16, 19 and 39 exceed the 30-day distance check after rounding. Use the shorter easy option if recent training does not support the full distance.

Log CP1 in W15. Missing or failed CP1 after W15 slows threshold and HM work by 8 s/km through W22. CP2 is 3 × 2 km, CP3 is 14 + 4 km, CP4 is a 44:00 chip-time check and CP5 uses official 6:20 then 5:58/km splits under a 170 bpm cap. W19 peaks at 42.5 km. A slower verified Chi Town finish shifts W25+ general targets by the rounded loss per km versus the half equivalent needed for sub-4:30 at planned mileage. Specific sessions override general ranges.

All 47 weeks use all-in Z1/Z2 time and distance. Strides up to 20 seconds are separate. Berlin uses a recent mileage average or labeled reported base and an independent W40–43 scenario with W36–44 sensitivity. Estimates are uncertain, especially with limited endurance evidence.

Category days count each date once, starting with Race, then Long Run, Speed, Easy, Strength and Rest. Full weeks total seven. Runs and strength sessions retain their own counts. Tempo and aerobic interval cues follow the active pace range.

## Workout date navigation

Workout Details has persistent44px Previous day / Next day controls and an announced date. Browse scheduled running/strength/combined sessions, rest days and event notices without closing the native dialog. Week/month/arc inspection follows the selected date; Today remains the local training date. Tab/Enter/Space are supported, with visible focus and disabled boundaries. Regular bounds are the campaign dates. Muted outside-campaign month dates are tappable and show No scheduled activities without completion/mileage; explicitly opening one extends that session's range to that date and the campaign. Navigation never extends the bounds itself or wraps. Generic reports/forms/exercise guides hide these controls. No marks, workouts or event mileage are fabricated.

## Release reliability and accessibility

Unknown hash routes safely open Overview. Cross-tab completion/race changes update the open page, defer visual replacement while a dialog is open, then refresh on close. Dialog focus returns to the matching control. Explicit workouts take precedence over the progressive phase model. Workout empty states include Reset filters. Phone form inputs/selects use 16px text, scrolling tables gain keyboard access, and desktop navigation scrolls on short screens. No runtime package or additional asset is required.

The app offers completion JSON export, not import or full race-data backup. Keep separate private copies of local race/result entries. A denied-storage visit keeps edits in memory with feedback. Local checks cover desktop Chrome and responsive viewport sizes; this does not establish physical iPhone/Safari/touch or assistive-speech behavior. The full development project's historical workflow is absent; this independent branch-root release does not require it.

## Training and race-data maintenance

Monday is full rest. Regular easy sessions target 144–156 bpm. Follow cutbacks and avoid catch-up mileage. Race preparation varies by event.

The new verified PBs are Will Run for Beer 5K (26:41, October 24, 2026) and Run Mag Mile 10K (57:34, September 12, 2026). The original 15.10 km / 1:29:57 result is retained. New 5K/10K distances are nominal, not inferred GPS distances. The 10K shows 5:45/km from 57:34 / 10 km, with 5:40/km preserved as the device-reported pace. Bests Within Scope also includes the measured 15.1 km result. Riegel HM equivalents are approximately 2:04:32 and 2:07:58; their spread is not a confidence interval or readiness guarantee.

Added race data/primary selection use apex-racing-v1 in this browser with visit-only fallback. New verified 5 or 10 km PB entries recalculate projections. Dated evidence equivalents are calculated now, not fabricated forecasts from the past. Built-in race priorities and dates are in training.js. Changing primary focus updates countdown and target-distance equivalents but does not automatically generate or retime a training plan. Additional events appear as notices on matching campaign dates; training changes need review. No new activity logs or physiology are inferred. Added entries are local and not included in the completion export; retain a private copy. They do not modify repository files and do not sync across devices. Existing date-based completion marks remain untouched when the schedule changes; review earlier marks against the revised schedule.

## Actual weekly summaries

User-reported totals/longest runs: W1 21.6/5.6 km; W2 21.3/6.1; W3 28.2/10; W4 27.2/9. No persistent soreness, unusual fatigue or pain reported November 29. They are stored separately in trainingEvidence and displayed read-only in Athlete/fitness report. Individual session dates, times, HR and preparation split were not supplied; daily completion marks are never inferred. Compare W5 all-in 28 km with reported W4 total 27.2 km (+2.9%), not only with the untouched W4 prescribed 22 km. Later tolerance remains conditional. The Berlin campaign begins in Week 32.

## Completion marks and limits

The existing apex-progress-v2 browser key is unchanged. Same-origin updates retain marks; a different browser/device or a move from file/localhost to Pages does not transfer them. Export privately first and keep the old browser available. Export is a reference backup: import and sync do not exist, so re-entry is manual. Repository paths on the same origin share storage scope.

This package has no service worker/offline cache and does not upload completion marks. Published use requires fetching static files; direct local use needs no network. Actual GitHub deployment, repository permissions, CDN/HTTPS, Safari/physical iPhone, touch and assistive technology behavior require checks in their real environments. Historical QA is retained privately in the source project, not shipped as release claims.
