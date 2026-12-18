# Changelog

All notable changes to FinalPay HK are documented in this file. Versions below `v1.0.0` are development milestones and not production payroll releases.

## [v1.2.0] - 2026-12-18 (Stage 9.9.1 Release Preparation on `feature/ui-ux-redesign`)

### Added
- **Mobile Concept A — Enterprise Drawer (`MOB120-01–09`, `≤768px`)** implemented in `ui/mobile-navigation.js`, `index.html`, `styles.css`, `app.js`, `ui/result-renderer.js`, and `i18n/` (`en-hk.js`, `zh-hant-hk.js` — 479 keys per locale, +5 mobile keys, subject to verification): sticky mobile app bar with hamburger toggle, section context, Calculate button, mobile quick actions, accessible `inert` slide-out drawer with 7 sections/statuses, forwarded sample/reset actions, bilingual switcher, single-column `16px`/`44px` forms, and card-style `.payment-worksheet` with `data-label` attributes (`tests/mobile-concept-a-ui.test.html` `MOBUI-01–09`).
- **Stage 9.8.5 Final Corrections (`MAUD120-01–04`) & Design Scope Freeze**:
  - Product Owner accepted Desktop Concept 3 and Mobile Concept A UI/UX appearance; design scope frozen; `v1.3.0` intelligent payroll features remain deferred.
  - `MAUD120-01`: removed invalid `|| true` in `MOBUI-09` `at768` check and replaced with real motion-completed open-drawer DOM/ARIA/inert/bounds assertions.
  - `MAUD120-02`: added `revealShortcutTarget()` and repeated non-section click handling in `app.js` plus `68px` mobile scroll offset in `styles.css` so `#official-references` `<details>` opens on shortcut activation (including repeated clicks), clears the sticky header on mobile, reveals expanded content on desktop, and closes the drawer cleanly.
  - `MAUD120-03`: added `replaceHistorySection()` in `app.js` scoped strictly to non-section fragment entries so mixed Back/Forward history (`#salary` → `#official-references` → `#annual-leave` → Back → Forward) restores the originating workspace section and revealed shortcut target without hitting browser `replaceState` rate limits.
  - `MAUD120-04`: documented the screen-reader table semantics limitation of the mobile card-style `.payment-worksheet` (`display: block`/`grid` with `thead` hidden and `td::before` labels) without refactoring or claiming screen-reader compatibility.
- **Concept 3 Fluent Enterprise Workbench presentation** implemented in native HTML/CSS on branch `feature/ui-ux-redesign` (base `dee963bade2f80b22bbc63ac72c7b5dd0bf76774`), using approved light palette tokens, 28/20/16/14/12px typography, tabular numerals, 4/8/12/16/24/32px spacing, 4/6/8/12px radii, restrained borders/shadows, short transitions and reduced-motion support. No external CDN/fonts/icons; system font stacks and one inline SVG brand mark; no dark mode.
- **Stage 9.8.1.1 independent-review corrections (AUD120-01–AUD120-07)**:
  - `AUD120-01`: relocated `#error-summary` outside `#final-payment-form` (inside `.workspace`, before `#final-summary`) so blocking errors are visible and focusable when Calculate is clicked from Final Worksheet; existing ID/ARIA/field associations preserved.
  - `AUD120-02`: guarded `app.js` hash navigation so `#official-references` reveals the official reference section without switching the active workspace section, changing calculation state, clearing inputs or changing `inputRevision`; valid workspace hash navigation unchanged.
  - `AUD120-03`: restored `aria-live="polite"` on `.kpi-summary-card` only; removed duplicate `aria-live` from Payment Breakdown card; ribbon and other cards remain non-live; `#warnings-card` unchanged. DOM check only; screen-reader testing not claimed.
  - `AUD120-04`: added `#worksheet-status.status-completed` / `.status-review` / `.status-error` rules so semantic colours override the neutral base ID colour.
  - `AUD120-05`: extended `PRUI-10` to all seven workspace sections in English and Traditional Chinese across all six widths (1920/1440/1280/768/390/320), checking overflow, visible controls, KPI readability and worksheet scroll/hint.
  - `AUD120-06`: restored original Stage 9.5 AC120-01–14 criteria; AC120-14 Product Owner Manual UAT remains **Pending**; related docs aligned.
  - `AUD120-07`: retained `v1.1.0` version label and `PR120-05` assertions; documented deferred update during separately authorised v1.2.0 version bump.
- **Global Command Bar**: existing `#calculate-payment`, `#load-sample-data`, `#reset-form`, `#language-switcher` and `.version` (`v1.1.0 Portfolio Release`) retained in the header (actions moved from form footer).
- **Top-KPI & Compliance Status Ribbon**: Payment Summary (`#total-type`, `#gross-total`, `#calculation-status`), Verification Progress (`#progress-label`, `#verification-progress`, `#progress-text`), MPF W005 notice and Gross reference notice, bound solely to existing authoritative renderer/verification state; no hard-coded UAT001 figures.
- **Responsive three-column workbench** with compact 2×2 mobile KPI ribbon (≤480px density reductions) and breakpoints at 1280/1080/820/760/480px.
- **New test suites**: `tests/presentation-v1_2.test.js` (`PR120-01–16`, Node-only) and `tests/presentation-v1_2_ui.test.html` (`PRUI-01–16`, browser), registered in `tests/test-manifest.mjs`.
- **New documentation**: `docs/UI_UX_REDESIGN_V1.2.md` (design specification, UX120-01–10 disposition, AUD120-01–07 corrections, restored Stage 9.5 AC120-01–14 status with AC120-14 Pending).

### Changed
- **`index.html`**: shell/ribbon/sidebar/summary panel markup restructured; existing IDs, classes, data attributes, ARIA associations, conditional/disabled states, five HR guidance disclosures, seven calculation detail blocks, worksheet/table/copy controls, all nine official links and form inputs preserved. Payment Breakdown card heading uses existing `worksheet.paymentBreakdown` key; roll-up rows use `breakdown-rollup-label` / `breakdown-rollup-value` classes. Stage 9.8.1.1: KPI Payment Summary carries `aria-live="polite"`; `#error-summary` relocated outside the form; Payment Breakdown duplicate `aria-live` removed.
- **`styles.css`**: replaced legacy visual tokens/layout rules with approved Fluent Enterprise design system; worksheet status column kept nowrap for zh-Hant-HK; `[hidden]`, focus-visible, scroll hint and semantic status colours preserved. Stage 9.8.1.1: semantic `#worksheet-status.status-*` colour overrides added.
- **`app.js`**: payroll/UI calculation logic unchanged; minimal `hashchange` / `getCurrentSection()` navigation guard added for non-section `#official-references` shortcut (AUD120-02).
- **`tests/ux89-regressions.test.js`**: `UX89-05–08` presentation colour assertions updated from legacy `#475569`/`#1d4ed8` to approved `#414751`/`#005396` with WCAG AA contrast checks; `UX89-01–04` and `UX89-09–11` preserved.
- **Documentation**: appended Stage 9.7 and Stage 9.8.1.1 records to `docs/UI_UX_REVIEW.md`, `docs/TEST_CASES.md`, `docs/MANUAL_UAT.md` (pending checklist UAT120-01–16), `CHANGELOG.md` and `README.md` document index.

### Business Logic & Version
- **No calculation, validation, legal, sample data or privacy architecture changes.** `app.js` changes only presentation navigation for non-section hash fragments and mixed history restoration. Dictionaries hold 479 keys per locale (`474` baseline + `5` mobile keys).
- **Version Label**: Updated active application version labels from `v1.1.0 Portfolio Release` / `v1.1.0 作品集版本` to `v1.2.0 Portfolio Release` / `v1.2.0 作品集版本` across `app.js`, `index.html` (`.version`, `.mobile-drawer-version`, footer), `i18n/en-hk.js`, `i18n/zh-hant-hk.js`, and version-specific test assertions (`tests/presentation-v1_2.test.js`, `tests/copy-summary.test.html`, `tests/summary-formatter.test.js`, `tests/i18n-copy-links.test.js`).
- `v1.3.0` intelligent payroll features remain deferred.

### Testing
- Confirmed Stage 9.8.5 / Release Readiness automated regression:
  - `node tests/run-node-tests.mjs`: **488/488 passed** across 19 suites (exit 0).
  - `node tests/run-chrome-tests.mjs`: **696/696 passed** across 34 suites.
  - `node --test tests/runner-protocol.test.mjs`: **9/9 passed** (exit 0).
  - `git diff --check`: exit 0; no whitespace errors.
- Product Owner Acceptance:
  - Desktop UI/UX visual acceptance: **PASS**.
  - Mobile UI/UX visual acceptance: **PASS**.
  - Final Manual Smoke Test: **7/7 passed** (sample loading, calculation, worksheet copy, language switching, stale-result protection, recalculation, and reset). This smoke test does not constitute completion of every original Manual UAT case.
- Known Limitations: full original Manual UAT coverage remains incomplete; physical-device testing, screen-reader testing (incl. `MAUD120-04`), and independent Hong Kong legal review remain pending; `v1.3.0` intelligent payroll features remain deferred.
- No commit, push, merge, rebase, tag, release or deployment performed.

## [v1.1.0] - Release Candidate (Prepared Locally, Not Yet Published)

Prepared locally on branch `feature/i18n`; not yet merged, tagged, or deployed. No publication date assigned.

### Localization & Bilingual Support
- English (`en-HK`) and Hong Kong Traditional Chinese (`zh-Hant-HK`) localization across header, sidebar, all form sections, worksheets, disclaimers, and Copy Summary.
- Live language switching without recalculation; Result Object identity and `inputRevision` preserved across switches.
- Localized validation messages, warning codes (`W001`–`W018`), error codes (`ERR001`–`ERR004`), calculation status labels, and calculation results.
- Bilingual Final Payment Worksheet and Copy Payment Summary with manual-copy fallback.
- Localized official reference links (Labour Department, MPFA, IRD) as static, offline-safe anchors — no external loading or tracking.

### User Experience & Accessibility
- Responsive layout improvements (Hybrid Dashboard + Payroll Worksheet) across desktop, tablet, and mobile breakpoints.
- Worksheet scroll hint indicating horizontal overflow on narrow viewports.
- Colour contrast corrections for neutral status text and active navigation links.
- Accessible blocking error summary (`role="alert"`, unique per-issue IDs, `aria-describedby` field associations, `:focus-visible` outline) that appears only for genuine blocking errors (`ERR` codes), excluding review warnings (`W011`, `W012`) and informational notices (`W005`).
- Language switcher buttons carry explicit `lang`, `type`, `data-locale`, and `aria-pressed` attributes.
- Error summary refreshed to the active locale on language switch without recalculation or focus stealing; focus returns to the active language switcher.

### Translation Integrity & Regression Testing
- Translation dictionaries maintained at 474 keys per locale with full key and `{placeholder}` parity; no `error.summary.heading` key added (`result.totalType.blockedError` reused).
- New Node-only regression suite (`tests/ux89-regressions.test.js`, `UX89-01–UX89-11`) and new browser integration suite (`tests/i18n-ux89-ui.test.html`, `UX89B-01–UX89B-07`) registered in the test manifest.
- Independent translation key integrity scanner (`KI88-02`) asserts exact key count per locale.

### Version
- Application version bumped from `v1.0.0 Portfolio Release` to `v1.1.0 Portfolio Release` across header, footer, Copy Summary, dictionaries, and JavaScript labels.
- Historical `v1.0.0` release records preserved unchanged.

### Release Status
- Conditional GO for educational portfolio use only.
- Independent Hong Kong legal professional review, physical mobile/tablet testing, and screen-reader testing remain outstanding.
- Not approved for live production payroll processing.

## [Unreleased] - 2026-12-17 (Stage 8.9.4 Acceptance & Git Checkpoint Preparation on `feature/i18n`)

### Accepted
- **Stage 8.9 Targeted UX Corrections (UX89-01–UX89-05)**: Accepted by the Product Owner — worksheet scroll hint, colour contrast corrections, blocking error summary gating, language button accessibility, and native date input browser/OS locale dependency note.
- **Stage 8.9.2 Refinements (Q892-01–Q892-03)**: Accepted — `refreshDynamicPresentationForLocale()` now refreshes the blocking error summary on locale switch without recalculation/focus stealing/revision change; `refreshWorksheetScrollHint()` invoked after every locale refresh; unique per-issue error item IDs with `aria-describedby` field associations preserving pre-existing help-text tokens; `#error-summary` visible `:focus-visible` outline.
- **Verification Results**: Node.js `472/472` (18 suites, independently verified); Chrome Headless `671/671` (32 suites, verified on Product Owner's Mac including `UX89B-01–UX89B-07`; independent Chrome execution not completed in this Kilo environment); Runner Protocol `9/9` (independently verified); dictionaries `474` keys per locale with full key and `{placeholder}` parity; bilingual Manual UAT `48/48` cumulative (including UAT89-01–UAT89-08 accepted); responsive viewport-locale matrix `14/14` accepted.
- **Current version**: `v1.1.0 Portfolio Release`; target `v1.1.0` applied; no commit, push, merge, rebase, tag or deployment performed.

## [Unreleased] - 2026-12-17 (Stage 8.8.4 Acceptance & Git Checkpoint Preparation on `feature/i18n`)

### Accepted
- **Stage 8.8.1–8.8.3 Outcomes**: AUD-01–AUD-04, Q882-01–Q882-02 and X88-01–X88-05 accepted by the Product Owner (X88 source review accepted; local browser tests passed). Stage 8.8.4 acceptance and Git checkpoint preparation complete pending Product Owner checkpoint approval.
- **Accepted Verification Results**: Node.js `461/461` (17 suites, independently verified); Chrome Headless `664/664` (31 suites, locally verified only; simulated Clipboard API; independent Chrome execution not completed); Runner Protocol `9/9` (independently verified); dictionaries `474` keys per locale with full key and `{placeholder}` parity; bilingual Manual UAT `40/40` (historical cumulative, not re-executed).

## [Unreleased] - 2026-12-17 (Stage 8.9.2 Targeted UX Corrections on `feature/i18n`)

### Added
- **UX89-01 — Worksheet scroll hint**: New `ui/worksheet-scroll-hint.js` exports `refreshWorksheetScrollHint()` detecting `table.scrollWidth > container.clientWidth` and toggling `.table-scroll-hint.is-visible`. Wired into `app.js` on init, `resize`, `hashchange`, and after each result render. CSS `.table-scroll-hint.is-visible { display: block }`; mobile-only hint override removed.
- **UX89-03 — Blocking error summary**: `ui/result-renderer.js` exports `getBlockingIssues(result)` (filters `severity === "error"`, excludes `W011`/`W012` review and `W005` informational); `renderErrorSummary()` / `clearErrorSummary()` added. `app.js` renders `#error-summary` (`role="alert"`, `aria-labelledby="error-summary-heading"`, `tabindex="-1"`, `hidden` when clear) only on `result.status === "error"`; clears on invalidation/reset/language switch. Summary stays hidden for Completed, W011, and W012 outcomes.
- **`tests/ux89-regressions.test.js`** (NEW, Node-only): 11 tests (`UX89-01–UX89-11`) registered in `tests/test-manifest.mjs` `nodeOnlySuites`.
- **`tests/i18n-ux89-ui.test.html`** (NEW, browser): 7 browser integration tests (`UX89B-01–UX89B-07`) registered in `tests/test-manifest.mjs` `browserSuites`, executed in real Chrome Headless against the live app UI.

### Changed
- **UX89-02 — Colour contrast**: `styles.css` — `#total-type`, `.status-neutral`, `.app-footer p` set to `#475569`; `.sidebar nav a.active` set to `#1d4ed8`; status colours and `--color-muted` token unchanged. Independently computed contrast: footer & neutral total text 4.34:1 → 6.92:1; active navigation 4.47:1 → 5.80:1.
- **UX89-04 — Language button accessibility**: `index.html` — `#lang-en` `lang="en-HK"`, `type="button"`, `data-locale="en-HK"`, `aria-pressed="true"`; `#lang-zh` `lang="zh-Hant-HK"`, `type="button"`, `data-locale="zh-Hant-HK"`, `aria-pressed="false"`.
- **Q892-01** (`app.js`): `refreshDynamicPresentationForLocale()` now refreshes the blocking error summary in the ordinary result branch so heading and issue messages update to the active locale on language switch — without recalculation, without stealing focus from the language switcher (focus moves to the active `.language-switcher [data-locale]` button), and without touching `inputRevision` or copy eligibility.
- **Q892-02** (`app.js`): `refreshWorksheetScrollHint()` is also invoked after every locale refresh (result, stale, technical-failure branches).
- **Q892-03** (`ui/result-renderer.js`, `styles.css`): unique per-issue `error-item-<field>-<index>` IDs (no duplicate DOM IDs); each affected field associated with all its error messages via `aria-describedby` while preserving pre-existing help-text tokens; only error-summary-owned tokens removed on clear; `#error-summary:focus-visible` outline added. Screen-reader compatibility not claimed without manual assistive-technology testing.
- **Documentation**: `docs/UI_UX_REVIEW.md`, `docs/TEST_CASES.md`, `docs/I18N_REQUIREMENTS.md` updated with Stage 8.9 UX89-01–UX89-05 records plus Q892-01–Q892-03 refinements, including native `<input type="date">` browser/OS locale dependency note (UX89-05; native control not replaced).
- **Dictionary parity preserved**: 474 keys per locale; no `error.summary.heading` key added (`result.totalType.blockedError` reused for error summary heading).

### Testing
- Node.js regression: **472/472 passed** (18 suites, exit 0; `ux89-regressions` `UX89-01–UX89-11` all pass).
- Runner protocol (`node --test tests/runner-protocol.test.mjs`): **9/9 passed**, exit 0.
- Chrome Headless (`node tests/run-chrome-tests.mjs`): **671/671 passed** across 32 suites (incl. `i18n-ux89-ui.test.html` `UX89B-01–UX89B-07`), exit 0. Executed on Product Owner's Mac (Chrome available there; not available in this Kilo environment).
- `git diff --check`: exit 0, no whitespace errors.
- No new manual UAT; no commit, push, merge, rebase, tag, deployment, or version bump performed.

## [Unreleased] - 2026-12-17 (Stage 8.8.3 Cross-feature Regression Testing on `feature/i18n`)

### Added
- **`X88-01–X88-05` Cross-feature Browser Regression Suite**: Added `tests/i18n-cross-feature-ui.test.html` (registered in `tests/test-manifest.mjs` with expected IDs independent of test source) exercising the actual application iframe, form controls, live language switching and simulated Clipboard API. Synthetic `UAT001` independently expected outcomes: Completed Gross Final Payment `1,000 + 8,000 + 21,000 + 3,450 + 650 + 1,500 + 2,000 = HK$37,600.00`; `W012` (`probation-status: "unsure"`) Review Required with PILON/statutory/contractual leave held and Calculated Subtotal `1,000 + 8,000 + 1,500 + 2,000 = HK$12,500.00`.
  - `X88-01`: Actual UI `UAT001` Completed `HK$37,600.00`, normal-event probation change to `unsure` clearing verification, UI re-verification, then `W012` Calculated Subtotal `HK$12,500.00` with held items, localized Employment Summary probation status and Copy eligibility.
  - `X88-02`: Actual Copy Summary button output in English (`Probation Status: Unsure`, `Calculated Subtotal: HK$12,500.00`, Review Required, `W012` guidance, verified leaves, held lines, roll-up, incomplete note) and live switch to Traditional Chinese without recalculation (same Result Object identity, `inputRevision` and revision datasets, localized UI/warnings/worksheet/held-item reasons, cleared prior feedback, Copy eligible), then exact Chinese clipboard output (`試用期狀態：未能確定`, `已計算小計：HK$12,500.00`, localized warnings/held lines, unchanged `Commission`/`Bonus`, no incorrect gross-total representation).
  - `X88-03`: Salary edit invalidates the old `W012` Result Object, disables Copy, clears obsolete feedback and adds no clipboard write on disabled-button click; restoring original synthetic inputs and probation `no`, re-verifying and recalculating recovers Completed Gross Final Payment `HK$37,600.00`, and Copy Summary succeeds in active `zh-Hant-HK`.
  - `X88-04`: Actual UI distinguishes Completed (`HK$37,600.00` Gross), `W012` (`HK$12,500.00` subtotal with held items), `W011` (no eligible total, Copy disabled, direct click adds no write) and `ERR001` (blocking error, totals suppressed, Copy disabled, direct click adds no write) across `en-HK` / `zh-Hant-HK`, including live locale switching while `W011` or `ERR001` is displayed, with no stale totals or copyable prior summaries.
  - `X88-05`: Material gaps only — Reset preserving active Chinese locale; loaded/modified `UAT001` sample markers; preservation across language switching of captured inputs, Other Payments rows/verification, checkboxes, review selects, progress, navigation/hash/active nav, expanded Calculation Details and Result Object/revision; zero network requests, storage/cookie mutations or added resource entries across calculation and switching. Existing coverage (`RWU86`, `DU85`, `UI84`, `CLU87`, `AT`, `SD`, `RI`, `CS`, `I18N`) is mapped in `docs/TEST_CASES.md` rather than duplicated.

### Changed
- **Resolved Deferred UI Integration Note**: Actual application copy-button workflow coverage for `probationStatus: "unsure"`, language switching, `W012` and clipboard output (deferred after Stage 8.8.2.1) is now provided by `X88-01–X88-03`.

### Testing
- Node.js regression: **461/461 passed** (17 suites, exit 0; no new Node tests).
- Chrome Headless regression: **664/664 passed** (31 suites, exit 0; 659 baseline + `X88-01–X88-05`; local development environment only, Clipboard API simulated — independent Chrome verification not claimed).
- Runner Protocol: **9/9 passed** (exit 0).
- `git diff --check`: exit 0, no whitespace errors.
- Dictionaries remain **474 keys per locale** with full key and `{placeholder}` parity.
- **Limitations / Not performed**: No production defects reproduced; no production application, payroll, validation, legal, dictionary, dependency, scanner or expected-ID changes; no new manual UAT, physical mobile/tablet testing, screen-reader testing or independent Hong Kong legal review; no version bump, commit, push, merge, rebase, tag, deployment, or Stage 8.8.4/8.9 work. Version remains `v1.0.0 Portfolio Release`; not production payroll software.

## [Unreleased] - 2026-12-17 (Stage 8.8.2.1 Guardrail Quality Improvements on `feature/i18n`)

### Fixed
- **AUD-01 — Copy Summary Probation `Unsure` Label**: Corrected `PROBATION_STATUS_KEYS.unsure` in `application/summary-formatter.js` from non-existent `common.unsure` to `common.choice.unsure`, so Copy Summary renders localized `Unsure` / `未能確定` instead of `—` while preserving `W012` Review Required status, Copy Summary eligibility, payment amounts and Calculated Subtotal semantics. Added `CL87-20–CL87-22` (Node.js and Chrome Headless). The independently established expected subtotal for `makeUat001()` remains **HK$12,500.00**; the Stage 8.8.1 audit's HK$10,500.00 figure used a separate fixture whose exact definition was not available for verification and is documented as a fixture difference.
- **`Q882-01` — Actionable Key-Integrity Diagnostics**: `tests/i18n-key-integrity.test.js` now reports production scanner errors through the structured `report.errors` channel so the parent Node runner displays source file, line/column, invalid key, affected locale and dynamic-pattern details where applicable, alongside `Failed test: KI88-01.` and non-zero exit status. Added an isolated temporary-copy mutation test to `tests/runner-protocol.test.mjs` restoring `common.unsure` only in the temporary copy; no invalid key remains in the working tree.
- **`Q882-02` — Orphan Keys Diagnostic Only**: Removed the `productionScan.orphans.length === 0` hard-failure condition from `KI88-09`; potentially unused keys remain diagnostic only. Synthetic orphan detection, dynamic-key coverage, defensive-key coverage, missing-reference failures and dictionary key/placeholder parity checks are preserved with no dictionary entries removed.

### Added
- **AUD-04 — Translation Key Integrity Guardrail**: Added dependency-free Node-only test suite `tests/i18n-key-integrity.test.js` (`KI88-01–KI88-09`) and regex scanner `tests/translation-key-scanner.mjs`, covering production HTML/JS key references, HTML attributes, mapping objects, structured metadata, official link labels and documented `validation.review.<prefix>.yes/.confirm` dynamic keys against both **474-key** dictionaries, with negative tests for missing keys such as `common.unsure`. Registered under `nodeOnlySuites`; not a browser suite. Limitation: regex-based extraction is not a full parser and does not prove 100% dynamic-key coverage.
- **AUD-02 Regression Coverage**: Added `CL87-23` and `CL87-24` confirming intentional defensive sample-notice behaviour (caller-provided notice without `caseId` preserved verbatim, localized missing/blank defaults, normal UI-generated notices localized) with `CL87-18` retained.

### Changed
- **AUD-03 Documentation Reconciliation**: Marked historical Stage 8.2.2 inventory/proposed key names as historical, identified current dictionaries as the authoritative implemented 474-key set, corrected pre-checkpoint status references, and recorded Stage 8.8.1 findings and Stage 8.8.2 resolutions in `docs/I18N_TRANSLATION_INVENTORY.md`, `docs/I18N_REQUIREMENTS.md`, `docs/TEST_CASES.md`, and `CHANGELOG.md`.

### Testing
- Node.js regression: **461/461 passed** (17 suites, exit 0; 447 baseline + 5 `CL87-20–CL87-24` + 9 `KI88-01–KI88-09`).
- Chrome Headless regression: **659/659 passed** (30 suites, exit 0; 654 baseline + 5 `CL87-20–CL87-24`; local development environment only, Clipboard API simulated — independent Chrome verification not claimed).
- Runner Protocol: **9/9 passed** (exit 0; 8 baseline + 1 isolated `common.unsure` mutation diagnostic test).
- `git diff --check`: exit 0, no whitespace errors.
- Dictionaries remain **474 keys per locale** with full key and `{placeholder}` parity; no new manual UAT performed. Scanner limitations remain (regex extractor, not a full parser; does not claim complete runtime translation coverage). No commit, push, merge, rebase, tag, deployment, version bump, or Stage 8.8.3 work.

### Deferred to Stage 8.8.3
- Full application copy-button workflow UI integration coverage for `probationStatus: "unsure"`, language switching, `W012` and clipboard output. `CL87-20–CL87-24` currently exercise the summary formatter in Node and Chrome only.

## [Unreleased — Stage 8.7.2 Record] - 2026-12-17 (Stage 8.7.2 Accepted on `feature/i18n`)

### Added
- **Stage 8.7 — HR Guidance, Copy Summary & Official Links Localization**: Bilingual `en-HK` / `zh-Hant-HK` HR Guidance review, full `Copy Payment Summary` plain-text output, localized Clipboard status feedback, and 9 verified locale-specific official reference links (`i18n/official-links.js`, `ui/dom-i18n.js`). Final dictionaries contain **474 keys per locale** with full key and `{placeholder}` parameter parity.
- Structured i18n quality coverage for `I18N25`, `CL87-01–CL87-19`, `CLU87-01–CLU87-15`, and `RW86-18`; added Node and browser test suites for copy summary, clipboard feedback and official links.

### Fixed
- **Stage 8.7.1 Required Corrections (`Q87-01`–`Q87-04`)**:
  - `Q87-01`: Stale `ClipboardTimeoutError` branch now checks attempt/revision validity before returning fallback; invalidated attempts return a stale outcome without obsolete summary text or manual fallback.
  - `Q87-02`: Annual Leave display roll-up uses non-navigation key `copySummary.rollup.annualLeave`, removing the `04.` navigation prefix while preserving amounts.
  - `Q87-03`: `CL87-13` and `CLU87-10` verify all 9 official link identifiers against independently specified EN/TC URLs and labels, detecting swapped or incorrect destinations.
  - `Q87-04`: `resolveCalculationSteps()` treats canonical `calculation.steps` length and order as authoritative, preventing surplus descriptors from adding steps while preserving localized and legacy fallback behaviour.
- **Additional Defensive Improvements**: Explicit-locale lookup/availability (`I18N25`), official-link URL/label fail-safe (`CL87-17`), caller-provided sample notice preservation (`CL87-18`), and explicit unsupported copy-locale fallback (`CLU87-13`).

### Testing
- Node.js regression: **447/447 passed** (16 suites, exit 0; independently verified and re-executed locally).
- Chrome Headless regression: **654/654 passed** (30 suites, exit 0; Clipboard API simulated; local development environment only — independent Chrome verification not claimed).
- Runner Protocol: **8/8 passed** (exit 0; independently verified and re-executed locally).
- Additional independent simulated clipboard tests: **8/8 passed**.
- `git diff --check`: exit 0, no whitespace errors.

### Acceptance
- **Stage 8.7.2 Manual UAT**: `UAT87-01–UAT87-10` all **PASS** with no additional findings; cumulative bilingual manual UAT **40/40 passed**. Stage 8.7.2, `Q87-01`–`Q87-04`, and the four additional defensive improvements accepted by the Product Owner and independent reviewer.
- **Checkpoint Preparation (Stage 8.7.3)**: Documentation reconciled only. No version bump, commit, push, merge, rebase, tag, deployment, or Stage 8.8 work performed. Version label remains `v1.0.0 Portfolio Release`; not a production payroll system.
- **Outstanding**: Physical mobile/tablet testing, screen-reader testing, and independent Hong Kong legal professional review remain pending.

## [1.0.0] - 2026-12-16 (Portfolio Release)

### Milestone
- **v1.0.0 Portfolio Release**: Educational and portfolio demonstration only. Not a production payroll system.
- Completes `F001–F021` (`F022–F024` formally Deferred), Stage 6.1–6.6 remediation, legal review documentation, automated end-to-end acceptance testing, real-browser UI/UX review, Product Owner manual UAT (including real OS clipboard paste), and pre-publication privacy/security/path review.

### Added & Fixed (Since v0.8.0 Development)

- **Step 6.1.1 (S6-H03, S6-M06)**: Node.js and Chrome validate structured test results against an independent manifest. Both require completion and fail on missing, duplicate, invalid, or failed results. The runners capture uncaught errors and enforce configurable process deadlines. Inline browser tests and the form-controls diagnostic use the same protocol.
- **Step 6.1.2 (S6-H01, S6-H02, S6-M02, S6-M07)**: Required independent per-row verification for all Other Payments rows so section completeness no longer substitutes for row accuracy (`S6-H01`); enforced inclusive date-only employed calendar-day cap (`ERR004`) for Calendar Days partial months when payroll month matches termination month (`S6-H02`); added Entitlement Review when PILON notice date precedes employment start date (`S6-M02`); and conservatively held all payment items with no Gross, Subtotal or Copy eligibility when Special Termination Circumstances (`W011`) are `Yes`, `Unsure` or unanswered (`S6-M07`).
- **Step 6.1.3 (S6-M01, S6-M03, S6-M04, S6-M05)**: Preserved raw numeric input text and rejected IEEE-754 precision loss (`690.00499999999999`), truncation and positive underflow to zero (`1e-325`) via `money.js` exact decimal checks (`S6-M01`); shared Entry & Calculate safe-integer cent overflow checks across Salary, PILON, Annual Leave and Other Payments so overflowing sections cannot confirm (`S6-M03`); added Copy in-flight UI locking, duplicate-write prevention and timeout fallback with documented native Clipboard API non-cancellation limitation (`S6-M04`); and enforced atomic Calculate error state clearing plus safe `groups: null` handling (`S6-M05`).
- **Step 6.1.4 (S6-L01, S6-L02, S6-L03, S6-L04)**: Included verified Custom Proration Basis in Result Object and rendered it safely as plain text in Calculation Details and Final Payment Worksheet (`S6-L01`); replaced duplicated year/month/day Length of Service logic with shared date-only inclusive calendar-day utility `modules/date-utils.js` labelled informational only (`S6-L02`); added `YYYY-MM` payroll month guidance and verified Firefox 149 text-fallback compatibility (`S6-L03`); and reconciled all six project documents with a complete 14-finding Stage 6.1 status register and S6-M04 Residual Risk (`S6-L04`).
- **Stage 6.2.7 (Legal Review Remediation)**: Refined Global Employment Gate so `W012`-only uncertainty allows independently verified `F001`/`F002` into `Calculated Subtotal` while keeping `F003`/`F004` held, `W012` active (`Completed` blocked), and unverified employment / `W011` global holds unchanged; added pure date-only 12-month average wages reference period guidance (`modules/date-utils.js`) across live input banners, Result Object, Calculation Details, Worksheet and Copy Summary without fabricating missing/invalid periods or auto-computing AMW/ADW; implemented `F018` inline/expandable HR Guidance and `F019` 9 static offline-safe Hong Kong official reference links; clarified Other Payments supported-gross scope prohibition (no keyword inference) and unincluded End-of-Year Payment review wording (`W007`); reclassified `BR001` to `AR`; and added `docs/LEGAL_REVIEW.md` while retaining `S6-M04` Residual Risk and pending legal/manual gates.
- **Stage 6.3.1 (F021 Synthetic Sample Data)**: Added reusable `UAT001` synthetic fixture (`application/sample-data.js`), form loader (`ui/sample-loader.js`), and `Load Sample Data (UAT001)` action button with overwrite confirmation, duplicate-row prevention, real validation & `inputRevision` synchronization (requiring explicit Calculate), Clipboard in-flight blocking, and persistent Synthetic Sample Data marker across UI and Copy Summary until Reset.
- **Stage 6.3.2 (Automated Acceptance Testing)**: Added `tests/acceptance-e2e.test.html` (`AT01–AT16`) exercising real-form end-to-end acceptance workflows against independent hardcoded expected results (including UAT001 `1000+8000+21000+4100+3500 = 37600` and `AC017` network/storage privacy checks), registered in `tests/test-manifest.mjs`, and added full item-by-item requirements traceability in `docs/ACCEPTANCE_REVIEW.md` (keeping real OS clipboard, multi-viewport visual inspection, and independent legal review explicitly pending).
- **Stage 6.4 (UI/UX & Responsive Design Review)**: Conducted real-Chrome 6-viewport (`1920×1080` to `320×568`) and 6-state visual review documented in `docs/UI_UX_REVIEW.md` (weighted UX score improved from 80.8 to 90.0/100); promoted `Review & Warnings` directly below `Payment Summary`, added semantic pill differentiation for Gross vs Subtotal vs Error, added per-section sidebar status indicators (`✓`/`!`/`×`), fixed Tablet `#employment-summary` label wrapping, added mobile worksheet scroll hint and keyboard-focusable table region, tightened Sample Data banner copy, and added UI regression tests `AT17–AT18`.
- **Stage 6.5 & Stage 6.6 (Manual UAT Record & Portfolio Release Readiness Review)**: Documented Product Owner manual UAT results in `docs/MANUAL_UAT.md` (distinguishing direct evidence—UAT001 `HK$37,600.00`, real OS clipboard paste, `ERR001`—from PO-reported interactive checks and untested items), added `docs/RELEASE_READINESS.md` covering `F001–F021` implemented / `F022–F024` formally Deferred, Stage 6.1–6.5 summary, `S6-M04` Residual Risk, average-wages informational reference period scope clarification, Portfolio vs Production Payroll distinction, and static deployment readiness.
- **Stage 7.1 (`v1.0.0 Portfolio Release` Preparation)**: Upgraded active version display across header, footer, Copy Summary, tests and core docs to `v1.0.0 Portfolio Release`; completed pre-publication security, privacy, Git history and GitHub Pages subpath compatibility audit.

### Retained Known Limitations
- Educational and portfolio demonstration only; **not** a production payroll system.
- `S6-M04` Residual Risk: native Web Clipboard API cannot cancel an already-initiated write.
- Physical iOS/Android handheld testing, live screen-reader testing, and independent Hong Kong legal professional review remain pending.

## [0.8.0] - 2026-12-15 (Development Prototype)

### Milestone
- **Feature Complete Development Prototype** covering all 15 Must Have features (F001–F015) and implemented Should Have features (F016, F017, F020), with end-to-end validation, calculation, result rendering, stale-result invalidation, Reset and Copy Summary.
- Not production ready: Stage 6 manual UAT, real OS clipboard verification and independent Hong Kong legal review remain pending.

### Added
- **Step 5.2.1 (Employment & Salary Validation)**: Entry and Calculate validation modes, Gregorian Calendar Days helper (`getCalendarDays`), Fixed 30 / Working Days / Custom proration basis controls, exact two-decimal currency input precision checks, and `SalaryOverpaymentError` review signal (`W018`).
- **Step 5.2.2 (PILON & Annual Leave Validation)**: `application/notice-validation.js` and `application/annual-leave-validation.js` with HR no-notice basis confirmation, employee-payable PILON deduction review (`W006`), independent statutory/contractual leave verification, and blank daily rates for verified zero leave days.
- **Step 5.2.3 (Other Payments & Review Validation)**: `application/other-payments-validation.js` and `application/review-validation.js` with per-row accuracy verification, duplicate payment detection (`W014`) with explicit HR confirmation and no auto-merge, and three review scopes (`entitlement`, `deduction`, `paymentRelease`).
- **Step 5.2.4 (Verification & Data Dependencies)**: `application/validation-coordinator.js`, `application/cross-module-validation.js` (`W015`–`W017`), `application/data-dependencies.js` (`DATA_DEPENDENCY_RULES` + `createInputRevisionTracker`), full six-section H01 progress validation, Other Payments completeness control (`W013`), and extended warning IDs (`W009`–`W018`).
- **Step 5.3 (Result Builder)**: DOM-decoupled `application/result-builder.js` with H04 aggregation precedence, leaf-only cent summation, Global Employment Gate, informational `W005` MPF scope notice separation, `inputRevision` stale-result rejection (`ERR_STALE_REVISION`), and domain vs technical error distinction (`ERR_TECHNICAL`).
- **Step 5.4.1 (Calculate & Result Rendering)**: Enabled `Calculate Final Payment` in `app.js` with XSS-safe `ui/result-renderer.js` across Payment Summary, Calculation Details, Final Payment Worksheet, Status and Review & Warnings, plus immediate stale-result clearing.
- **Step 5.4.2 (Result Invalidation & Reset)**: Enabled `Reset Form` with data-loss confirmation, full state/conditional-field/dynamic-row restore (`Unsure` for all 7 Review Checks), `renderInitialResultState()`, and monotonic `inputRevision` progression without listener duplication.
- **Step 5.4.3 (Copy Payment Summary)**: Added `application/summary-formatter.js` and `ui/copy-summary.js` with strict copy eligibility re-checks, `navigator.clipboard.writeText`, async stale-revision race guard, and revision-bound manual copy fallback.
- **Step 5.5 (Technical Debt & Documentation)**: Added portable, zero-dependency regression runners (`tests/run-node-tests.mjs`, `tests/node-esm-loader.mjs`, `tests/run-chrome-tests.mjs`) with non-zero failure exit codes, aligned version labels to `v0.8.0 Development`, and reconciled all project documentation (`L01`, `L02`).

### Testing (Automated — 2026-12-15)
- Chrome Headless (17 pages via `node tests/run-chrome-tests.mjs`, simulated Clipboard API): **416/416 passed**.
- Node.js (12 suites via `node tests/run-node-tests.mjs`, counted separately): **314/314 passed**.
- Manual Stage 6 UAT (`TC001–TC015`, `UAT001`) and real OS clipboard paste testing remain **Pending**.

### Known Limitations
- Real OS clipboard paste verification and full manual UAT are pending Stage 6.
- F018 (Tooltips) and F019 (in-app Official Links) remain pending / deferred.
- Section-level Employment Ordinance (Cap. 57) legal review, BR014 no-notice reference date confirmation, proration/rounding legality, SP/LSP offsetting transition and IR56F/IR56G obligations remain pending professional legal review.
- Educational and portfolio prototype only; not intended for production payroll processing.

## [0.7.0] - 2026-12-11

### Added
- Hybrid Dashboard and Payroll Worksheet UI.
- Responsive desktop, tablet and mobile layouts.
- Centralised CSS design system.
- Sidebar navigation and input retention.
- Dynamic salary and PILON form controls.
- Dynamic other payment items.
- Verification progress tracking.
- Automatic verification invalidation.
- Dynamic form diagnostic test page.

### Fixed
- Missing CSS stylesheet reference.
- Missing form controls module initialization.
- Conditional field visibility issues.

### Testing
- Business Logic: 134/134 passed.
- UI Layout: 10/10 passed.
- Navigation: 10/10 passed.
- Dynamic Forms: 13/13 passed.
- Other Payments UI: 12/12 passed.
- Verification Progress: 14/14 passed.
- Cumulative latest results: 193/193 passed.

### Milestone
- Completed initial user interface development.

## [0.6.0] - 2026-12-11

### Added
- Gross final payment calculation (F006).
- Payment aggregation and breakdown.
- Gross total and calculated subtotal distinction.
- Calculation status and review warnings.
- Unresolved payment item tracking.
- Final payment input validation.

### Changed
- Standardised outstanding salary monetary rounding.
- Unified monetary handling across all six core calculation functions.

### Fixed
- Salary test syntax error.
- Missing monetary validation for outstanding salary.

### Testing
- Salary 31/31, Notice 19/19, Money 20/20, Annual Leave 20/20, Other Payments 20/20, Final Payment 24/24 (134/134 passed).

## [0.5.0] - 2026-12-11

### Added
- Other payments calculation (F005) with multiple custom payment items, item-level monetary rounding, breakdown and sparse-array validation fix.

### Testing
- 108/108 passed across module tests.

## [0.4.0] - 2026-12-11

### Added
- Unused annual leave payment calculation (F004): accrued statutory, pro-rata statutory and additional contractual leave with fractional day support and `multiplyMoneyBySum`.

### Testing
- 88/88 passed across module tests.

## [0.3.0] - 2026-12-10

### Added
- Payment in lieu of notice calculation (F003), shared `money.js` BigInt arithmetic, shared `validation.js` and shared `test-utils.js` with duplicate test ID detection.

### Testing
- 68/68 passed across module tests.

## [0.2.0] - 2026-12-10

### Added
- Outstanding salary (F001) and salary proration (F002) calculation modules and unit tests.

### Testing
- 28/28 passed.

## [0.1.0] - 2026-12-10

### Added
- Initial HTML application structure, CSS variables, JavaScript environment test and browser console verification.

## [0.0.10] - 2026-12-10 (Stage 1 – Stage 2.4 Baseline)

- Stage 1: Confirmed requirement baseline v1.0 (scope, inputs, outputs, 45 business rules, MVP, 18 acceptance criteria).
- Stage 2.1–2.4: Verified macOS development environment, created initial repository structure (`5da8dd1`), and prepared initial Markdown documentation and legal review gates.
