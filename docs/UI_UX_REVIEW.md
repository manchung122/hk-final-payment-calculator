# UI/UX & Responsive Design Review — Stage 6.4

> **Review Scope & Honesty Notice**: Executed on **2026-12-16** on **FinalPay HK (`v0.8.0 Development`)** using real **Google Chrome (`Chrome/159.0.8154.59`)** via Chrome DevTools Protocol with synthetic `F021 UAT001` data. All 6 required viewports and 6 application states were rendered, measured programmatically, and visually inspected via captured screenshots before and after targeted improvements. **Physical handheld touch testing, live external link reachability checks, real OS clipboard paste testing, and independent Hong Kong legal review remain pending.**

## 1. Inspected Browser, Viewports & Application States

- **Browser Engine**: Google Chrome Headless (`Chrome/159.0.8154.59`, macOS)
- **Viewports Audited (Before & After)**:
  - Desktop: `1920×1080`, `1440×900`
  - Laptop: `1280×800`
  - Tablet: `768×1024`
  - Mobile: `390×844`, `320×568`
- **States Audited**:
  1. Blank Form (initial `0 of 6 sections confirmed`, all 7 Review Checks `Unsure`)
  2. Sample Data Loaded (`F021 UAT001`, awaiting Calculate)
  3. Completed (`UAT001`, `Gross Final Payment HK$37,600.00`, both Form & `#final-summary` Worksheet views)
  4. Review Required (`W001` `Calculated Subtotal HK$37,600.00`)
  5. Recalculation Required (editing Monthly Basic Salary after Calculate)
  6. Error (`ERR001` start date after termination date, suppressed total `—`)

### Quantitative Layout & Accessibility Checks (Across All 6 Viewports)

| Check | Result (Before & After) |
|---|---|
| Horizontal page overflow (`scrollWidth > innerWidth`) | **0 / 6 viewports** (exact match across `1920`, `1440`, `1280`, `768`, `390`, `320`) |
| Overlapping interactive controls (`button`, `.sidebar nav a`) | **0 overlaps** across all viewports |
| Undersized touch/click targets (`height < 40px`) | **0 small targets** (all buttons/inputs/links ≥ 42px) |
| Unlabeled form inputs / broken `aria-describedby` references | **0 unlabeled inputs**, **0 broken `aria-describedby`** |
| Measured WCAG 2.1 AA contrast ratios (post-fix) | **4.57:1 to 14.42:1** across all sampled labels, pills, statuses, banners, buttons, and links (all ≥ 4.5:1 AA) |
| Static F019 official links (`#official-references`) | All **9** links static HTTPS with `target="_blank" rel="noopener noreferrer"`; zero form data transmitted; zero auto-loaded external assets |
| F018 HR Guidance density | 5 collapsible `<details class="hr-guidance">` blocks (96–242 words each, collapsed by default so forms stay uncluttered) |

---

## 2. Weighted UX Evaluation (0–100)

| Dimension | Weight | Before | After | Key Evidence |
|---|---:|---:|---:|---|
| **Usability** | 30% | 78 | **87** | Clean 7-section sidebar & one-click UAT001 loader; added per-section sidebar status badges (`✓` / `!` / `×`) so unconfirmed or errored sections are located immediately without clicking through all 6 tabs; tightened sample banner wording (`UX-05`, `UX-06`). |
| **Error Prevention** | 25% | 84 | **93** | Strong overwrite/reset confirms, `inputRevision` stale clearing, `copyInFlight` lock, `W011` global hold; promoted `Review & Warnings` directly below `Payment Summary` so `ERR001`/`W001` appear above the fold without scrolling, and added semantic pill separation between `Gross Final Payment`, `Calculated Subtotal`, and `Calculation Blocked (Error)` (`UX-01`, `UX-02`). |
| **Information Hierarchy** | 20% | 79 | **90** | Right-side summary now follows natural payroll decision order: Total Type Pill → Amount → Status Badge → Breakdown → Review & Warnings → Calculation Details → Official Reference Links; HR Guidance remains collapsed by default (`UX-01`, `UX-02`). |
| **Responsive Design** | 15% | 80 | **90** | Zero horizontal overflow down to `320×568`; fixed Tablet `768×1024` `#employment-summary` label crushing (`UX-03`); added mobile-only horizontal scroll cue and bordered keyboard-focusable `.table-container` (`UX-04`). |
| **Visual Consistency** | 10% | 86 | **91** | Preserved existing Navy/Slate/Blue CSS Design System tokens; unified semantic badge colours across sidebar, summary panel, and worksheet; tightened `.payment-breakdown` wrapping (`UX-07`); all measured contrast ratios pass WCAG AA (`≥ 4.57:1`). |
| **Weighted Total** | **100%** | **80.8** | **90.0** | **+9.2 points** from 7 targeted, non-disruptive improvements without weakening any payroll control, warning, or disclaimer. |

---

## 3. Findings, Evidence & Targeted Improvements (Before vs After)

| ID | Severity | Observed Issue (Before — Screenshot Evidence) | Targeted Improvement (After) | Verification |
|---|---|---|---|---|
| `UX-01` | Medium | On `1440×900` (`04-review-required`, `06-error`), `Review & Warnings` sat beneath all 7 `Calculation Details` blocks, pushing `ERR001` and `W001` below the fold even while `Error` / `Review Required` showed at top. | Moved `Review & Warnings` (`#warnings-card`) immediately below `Payment Summary` and above `Calculation Details` in [index.html](../index.html). | Post-fix `04-review-required` & `06-error` screenshots show `ERR001` / `W001` immediately above the fold; regression test `AT17`. |
| `UX-02` | Medium | `Gross Final Payment` and `Calculated Subtotal` shared identical muted 12px grey `#total-type` text, making incomplete subtotals easy to mistake for complete gross totals. | Applied semantic pill/badge classes (`status-completed` green for Gross, `status-review` amber for Subtotal / Recalculation Required, `status-error` red for Error) to `#total-type` and `#calculation-status` in [ui/result-renderer.js](../ui/result-renderer.js) and [styles.css](../styles.css). | Verified in `03-completed`, `04-review-required`, `06-error` screenshots (`4.57:1`–`4.79:1` contrast) and `AT17`. |
| `UX-03` | Medium | On Tablet `768×1024` (`vp-tablet-768x1024-worksheet`), `#employment-summary` `minmax(0, 1fr) auto` let long `Length of Service` text crush `<dt>` labels to 1 word per line (`Employment / Start / Date`). | Updated `#employment-summary` grid to `minmax(140px, 190px) minmax(0, 1fr)` on desktop/tablet and single-column label-above-value stacking on `≤ 700px` mobile in [styles.css](../styles.css). | Post-fix `768×1024` & `390×844` screenshots render all 7 labels cleanly on single lines. |
| `UX-04` | Medium | On Mobile `390×844` & `320×568`, `.payment-worksheet` (`min-width: 480px`) scrolled horizontally with `Amount (HKD)` off-screen and no visual or keyboard scroll cue. | Added mobile-only scroll hint (`.table-scroll-hint`), bordered `.table-container`, and `tabindex="0" role="region" aria-label="Final payment breakdown table"` in [index.html](../index.html) and [styles.css](../styles.css). | Post-fix `390×844` screenshot displays scroll cue cleanly; keyboard region verified in `AT18`. |
| `UX-05` | Low-Med | Verification Progress showed `5 of 6 sections confirmed` without indicating *which* section was unconfirmed or errored, forcing users to click through all 6 tabs. | Updated `updateVerificationProgress()` in [ui/verification.js](../ui/verification.js) to set `data-section-status="confirmed|review|error"` and `title` on the 6 sidebar nav links, styled as subtle `✓`/`!`/`×` pills in [styles.css](../styles.css). | Verified in post-fix screenshots (`03`, `04`, `06`) and `AT17`; zero change to validation rules. |
| `UX-06` | Low | After calculating UAT001, `#sample-data-banner` still prompted `"Click Calculate Final Payment to compute"`. | Tightened banner copy in [app.js](../app.js) to `"Synthetic Sample Data (UAT001): Fictional employee data for demonstration and testing only. Use Reset Form to clear."` while keeping `"modified"` indicator after edits. | Verified in post-fix screenshots and `SD01–SD10`. |
| `UX-07` | Low | Long `(Display roll-up)` values in `.payment-breakdown` forced left labels (`Payment in Lieu of Notice`, `Other Payments (Roll-up)`) to wrap to 3 narrow lines on `1280×800` and `1440×900`. | Refined `.payment-breakdown` grid (`minmax(110px, 1fr) auto`, `gap: 8px 12px`, `dd` `12.5px`) in [styles.css](../styles.css). | Verified in post-fix `1440×900` and `1280×800` screenshots. |
| `UX89-01` | Low | On mobile and narrow viewports, `.payment-worksheet` tables wider than their container had no overflow indicator, so users could miss that more content exists off-screen. | Added `ui/worksheet-scroll-hint.js` (`refreshWorksheetScrollHint()`) detecting `table.scrollWidth > container.clientWidth` and toggling `.table-scroll-hint.is-visible`; wired into `app.js` on init, `resize`, `hashchange`, and after each result render. CSS `.table-scroll-hint.is-visible { display: block }` replaces the mobile-only override; hint carries `aria-hidden="true"` and `.table-container` keeps `tabindex="0" role="region"`. | Node regression `tests/ux89-regressions.test.js` `UX89-01` confirms `.table-scroll-hint` element exists and `is-visible` CSS rule is present; no Chrome change in headless environment. |
| `UX89-02` | Low-Med | `#total-type`, `.status-neutral`, `.sidebar nav a.active`, and `.app-footer p` shared muted grey text with insufficient distinction from semantic status colours (`status-completed` green, `status-review` amber, `status-error` red). | `styles.css`: `#total-type`, `.status-neutral`, `.app-footer p` set to `#475569`; `.sidebar nav a.active` set to `#1d4ed8`; status colours (`status-completed`/`status-review`/`status-error`) and global `--color-muted` token unchanged. | Node regression `tests/ux89-regressions.test.js` `UX89-05`–`UX89-08` confirm all four colour rules are present in `styles.css`. |
| `UX89-03` | Medium | Review warnings (`W011`, `W012`) were treated identically to blocking errors in `getBlockingIssues()`, causing the error summary to appear for non-blocking review states and misleading users into thinking calculation was fully blocked. | `ui/result-renderer.js`: exported `getBlockingIssues(result)` filters `severity === "error"` and explicitly excludes `W011`/`W012` (review severity), plus `W005` informational. `renderErrorSummary()` / `clearErrorSummary()` in `app.js` render only blocking issues on `result.status === "error"` and clear on invalidation/reset/language switch. | Node regression `tests/ux89-regressions.test.js` `UX89-09`–`UX89-11` confirm ERR codes included, W011/W012 excluded, non-error/null results yield zero blocking issues. |
| `UX89-04` | Low | `#lang-en` and `#lang-zh` header language switcher buttons lacked explicit `lang`, `type`, `data-locale`, and `aria-pressed` attributes, reducing accessibility clarity for assistive technology. | `index.html`: `#lang-en` has `lang="en-HK"`, `type="button"`, `data-locale="en-HK"`, `aria-pressed="true"`; `#lang-zh` has `lang="zh-Hant-HK"`, `type="button"`, `data-locale="zh-Hant-HK"`, `aria-pressed="false"`. | Node regression `tests/ux89-regressions.test.js` `UX89-01`–`UX89-04` confirm all attributes preserved on both buttons. |

---

## 4. Items Not Verified in This Automated / Headless Review (Updated Stage 6.6)

1. **Physical Mobile / Tablet Handheld Testing**: Still **pending** (no live iOS Safari / Android Chrome handheld testing; desktop Safari & narrowed-window checks were reported working in Stage 6.5 [MANUAL_UAT.md](MANUAL_UAT.md)).
2. **Real OS System Clipboard Paste Test**: **Completed manually by Product Owner in Stage 6.5** ([MANUAL_UAT.md](MANUAL_UAT.md)); `S6-M04` native-write non-cancellation Residual Risk retained.
3. **Live External Official Link Click-Through**: Reported working by Product Owner in Stage 6.5 ([MANUAL_UAT.md](MANUAL_UAT.md)); static HTTPS / `rel="noopener noreferrer"` / zero-transmission attributes verified in `CR30` & `AT16`.
4. **Screen-Reader Assistive Technology Testing**: Still **pending** (no live VoiceOver / NVDA walkthrough beyond DOM ARIA/label structural verification).
5. **Independent Hong Kong Legal Professional Review**: Still **pending** per [LEGAL_REVIEW.md](LEGAL_REVIEW.md) and [RELEASE_READINESS.md](RELEASE_READINESS.md).

---

## 5. Stage 8.9 — Targeted UX Corrections (UX89-01–UX89-05) plus refinements Q892-01–Q892-03 (`feature/i18n`, Development)

Executed on 2026-12-17 on local branch `feature/i18n` at commit `5de4528` (HEAD `e3bbb1e` plus accepted uncommitted Stage 8.8 changes; version remains `v1.0.0 Portfolio Release`). No calculation, validation, legal, dictionary, or version changes.

| Check | Result |
|---|---|
| Node.js (`node tests/run-node-tests.mjs`) | **472/472 passed** across 18 suites (17 baseline + `ux89-regressions` `UX89-01–UX89-11`), exit 0 |
| Runner protocol (`node --test tests/runner-protocol.test.mjs`) | **9/9 passed**, exit 0 |
| Chrome Headless (`node tests/run-chrome-tests.mjs`) | **671/671 passed** across 32 suites (incl. new `i18n-ux89-ui.test.html` `UX89B-01–UX89B-07`), exit 0 |
| `git diff --check` | exit 0, no whitespace errors |
| Dictionary parity | Unchanged: **474 keys per locale** with full key and `{placeholder}` parity |

### UX89-01 — Worksheet scroll hint (overflow awareness)
Added `ui/worksheet-scroll-hint.js` exporting `refreshWorksheetScrollHint()` which measures `table.scrollWidth > container.clientWidth` and toggles `.table-scroll-hint.is-visible` on `.table-scroll-hint`. Wired into `app.js` on init, `window.resize`, `hashchange`, and after each result render branch (result/stale/failure/initial/subscribe). Hint carries `aria-hidden="true"`; `.table-container` retains `tabindex="0" role="region"`.

**Q892-02 refinement**: `refreshWorksheetScrollHint()` is also invoked after every locale refresh in `refreshDynamicPresentationForLocale()` (result, stale, and technical-failure branches), so overflow is remeasured on locale switch as well as resize/render.

### UX89-02 — Colour contrast corrections
`#total-type`, `.status-neutral`, `.app-footer p` set to `#475569`; `.sidebar nav a.active` set to `#1d4ed8`. Semantic status colours (`status-completed`, `status-review`, `status-error`) and global `--color-muted` CSS token unchanged. Independently computed contrast: footer & neutral total text improved 4.34:1 → 6.92:1; active navigation 4.47:1 → 5.80:1.

### UX89-03 — Blocking error summary gating
`getBlockingIssues(result)` exported from `ui/result-renderer.js` returns only `severity === "error"` issues, explicitly excluding `W011`/`W012` (review severity) and `W005` (informational). `renderErrorSummary()` / `clearErrorSummary()` in `app.js` render a `#error-summary` (`role="alert"`, `aria-labelledby="error-summary-heading"`, `tabindex="-1"`, `hidden` when clear) only when `result.status === "error"`; cleared on invalidation, reset, and language switch. Summary kept hidden for Completed, W011, and W012 outcomes.

**Q892-01 refinement**: `refreshDynamicPresentationForLocale()` now refreshes the blocking error summary in the ordinary result branch so its heading and issue messages update to the active locale on language switch — without recalculating, without stealing focus from the language switcher (focus moves to the active `.language-switcher [data-locale]` button), and without touching `inputRevision` or copy eligibility.

**Q892-03 refinement**: `renderErrorSummary()` now assigns a unique `error-item-<field>-<index>` ID per blocking issue (no duplicate DOM IDs when multiple issues refer to the same field) and associates each affected field with all its relevant error messages via `aria-describedby` while preserving pre-existing help-text tokens. Only tokens owned by the error-summary implementation (`error-summary` and `error-item-*`) are removed on clear. `#error-summary` carries a visible `:focus-visible` outline (`styles.css`).

### UX89-04 — Language button accessibility
`#lang-en`: `lang="en-HK"`, `type="button"`, `data-locale="en-HK"`, `aria-pressed="true"`. `#lang-zh`: `lang="zh-Hant-HK"`, `type="button"`, `data-locale="zh-Hant-HK"`, `aria-pressed="false"`. All 474 dictionary keys per locale retained (no `error.summary.heading` key added; existing `result.totalType.blockedError` reused for error summary heading).

### UX89-05 — Native date input browser/OS locale dependency (documented limitation)
The employment/termination date inputs use native `<input type="date">`. Their rendered format, calendar picker, and accepted input pattern depend on the user's browser and operating system locale settings (e.g. `YYYY-MM-DD` vs `DD/MM/YYYY`), not on the app's `en-HK`/`zh-Hant-HK` UI locale. The app validates dates as `YYYY-MM-DD` via structured parsing in `modules/date-utils.js` and `application/*-validation.js`, independent of how the browser displays the native date picker. **No replacement of the native date control is planned.** Users encountering date-picker format mismatches should enter dates in `YYYY-MM-DD` format or rely on validation feedback; physical handheld and screen-reader verification of date-picker behaviour remains pending (see Section 4 items 1, 4, 5).

### Stage 8.9.4 Acceptance (`feature/i18n`, 2026-12-17)
Stage 8.9 (UX89-01–UX89-05) and Stage 8.9.2 refinements (Q892-01–Q892-03) are **accepted by the Product Owner**. Checkpoint preparation complete pending Product Owner checkpoint approval. No application source, test source, calculation, validation, legal, dictionary, or version changes beyond the accepted Stage 8.9 work. Current version remains `v1.0.0 Portfolio Release`; target `v1.1.0` not applied.

- **Distinction of evidence**:
  - **Independent source review** (`AUD-01–AUD-04`, `Q882-01–Q882-02`, `X88-01–X88-05`): accepted in prior Stage 8.8 stages; preserved as historical record, not re-executed here.
  - **Local automated tests (this session)**: Node.js `472/472` (18 suites), Runner Protocol `9/9`, independently verified; Chrome Headless `671/671` (32 suites incl. `UX89B-01–UX89B-07`) verified on the Product Owner's Mac; independent Chrome execution not completed in this Kilo environment.
  - **Product Owner's manual UAT**: UAT89-01–UAT89-08 accepted based on Product Owner's confirmation; responsive viewport-locale matrix `14/14` accepted based on Product Owner's manual UAT confirmation; cumulative bilingual Manual UAT now `48/48` (Stage 8.4.2 `10/10` + 8.5.2 `10/10` + 8.6.2 `10/10` + 8.7.2 `10/10` + Stage 8.9 accepted).
- **Not recorded as completed**: UAT89-09 physical device testing and UAT89-10 screen-reader testing (no specific confirmation). Physical mobile/tablet testing, screen-reader testing, and independent Hong Kong legal professional review remain outstanding. Screen-reader compatibility of the error summary is **not claimed** without manual assistive-technology testing.

### New browser integration coverage: `tests/i18n-ux89-ui.test.html` (UX89B-01–UX89B-07)
Registered in `tests/test-manifest.mjs` `browserSuites` (7 browser tests, executed in real Chrome Headless against the live app UI):
- **UX89B-01** — ERR001 blocking summary appears near Calculate and receives focus.
- **UX89B-02** — EN↔ZH switching updates error text without recalculation or focus stealing.
- **UX89B-03** — Field `aria-invalid` and `aria-describedby` error associations correct.
- **UX89B-04** — Multiple errors do not produce duplicate DOM IDs.
- **UX89B-05** — Input invalidation, reset and successful recalculation clear obsolete errors.
- **UX89B-06** — W011 and W012 do not display the blocking summary.
- **UX89B-07** — Worksheet scroll hint matches actual overflow after resizing, locale switching and result rendering.

Screen-reader compatibility of the error summary is **not claimed** without manual assistive-technology testing (Section 4 item 4).

---

## 6. Stage 9.7 — UI/UX Redesign v1.2.0 (Concept 3 Fluent Enterprise Workbench) (`feature/ui-ux-redesign`, Development)

Executed on 2026-12-18 on local branch `feature/ui-ux-redesign` based on `dee963bade2f80b22bbc63ac72c7b5dd0bf76774`. Uncommitted; application version label remains **`v1.1.0 Portfolio Release`** (the `v1.2.0` specification label is not applied to the running application). Stage 9.7 itself made no calculation, validation, legal, i18n dictionary, `ui/`, `application/` or `modules/` logic changes; Stage 9.8.1.1 below adds only a minimal `app.js` presentation-navigation guard for the `#official-references` shortcut (AUD120-02).

- **Full specification and UX120-01–10 / AC120 status**: [UI_UX_REDESIGN_V1.2.md](UI_UX_REDESIGN_V1.2.md)
- **Design system**: Approved light palette (`#005396` primary, `#F5F6FA` background, `#FFFFFF` surface, `#F2F3FB` secondary surface, `#D1D5DF` border, `#717783` input outline, `#191C21`/`#414751` text, `#107C10`/`#8A5100`/`#BA1A1A` semantic, `#EBF3FC` info), 28/20/16/14/12px typography with tabular numerals, 4/8/12/16/24/32px spacing, 4/6/8/12px radii, restrained borders/shadows, 100–150ms motion with `prefers-reduced-motion` support, system font stacks and one inline SVG (no external CDN/fonts/icons, no dark mode).
- **Layout**: Global Command Bar (existing Calculate/Sample/Reset moved from form footer to header; language switcher; `v1.1.0` label) → Top-KPI Ribbon (Payment Summary, Verification Progress, MPF W005 info notice, Gross reference warning notice) → three-column workbench (sidebar nav + official-reference anchor, workspace forms/worksheet, sticky summary panel) → footer. `#sample-data-banner` relocated below the ribbon. All existing IDs/classes/data attributes/ARIA/event hooks preserved; `#final-summary` remains inside `.workspace`; right-panel card order preserved (`Payment Breakdown`, `#warnings-card`, `Calculation Details`, `#official-references` with all 9 links).
- **States & roll-ups**: Single authoritative state elements (`#total-type`, `#gross-total`, `#calculation-status`, `#progress-label`, `#verification-progress`, `#progress-text`) render all states through the existing renderer; no UAT001 totals hard-coded. Annual-leave and other-payment roll-ups use `.breakdown-rollup-label` / `.breakdown-rollup-value` (secondary surface fill + 2px divider) without changing amounts or double counting.
- **Responsive**: Breakpoints at 1280/1080/820/760/480px; compact 2×2 KPI ribbon and density reduction ≤480px; single-column workbench ≤760px; worksheet horizontal scroll remains contained inside `.table-container`. Headless screenshots captured locally and visually inspected (blank/calculated/review/worksheet at 1440/1280/768 and fixed-width 390/320 mobile frames); physical-device testing remains pending.
- **Automated evidence (executed locally on 2026-12-18)**:

| Check | Baseline | Stage 9.7 Result |
|---|---|---|
| `node tests/run-node-tests.mjs` | 472/472 (18 suites) | **484/484 passed** (19 suites; adds `tests/presentation-v1_2.test.js` `PR120-01–12`) |
| `node tests/run-chrome-tests.mjs` | 671/671 (32 suites) | **683/683 passed** (33 suites; adds `tests/presentation-v1_2_ui.test.html` `PRUI-01–12`) |
| `node --test tests/runner-protocol.test.mjs` | 9/9 | **9/9 passed** |
| `git diff --check` | clean | exit 0 |
| Dictionary parity | 474 keys/locale | **474 keys/locale** unchanged |

- **Changed presentation assertions**: `tests/ux89-regressions.test.js` `UX89-05–08` updated from legacy `#475569`/`#1d4ed8` to approved `#414751`/`#005396` with WCAG AA contrast checks. Stage 6.4/8.9 records above are preserved as historical evidence; this Stage 9.7 palette supersedes the legacy visual colour values. `UX89-01–04` and `UX89-09–11` are unchanged.
- **Not verified / not claimed**: Product Owner Manual UAT (pending checklist in [MANUAL_UAT.md](MANUAL_UAT.md)), physical mobile/tablet handheld testing, screen-reader assistive-technology testing, independent Chrome verification, and independent Hong Kong legal professional review. No commit, push, merge, rebase, tag, release or deploy performed.

---

## 7. Stage 9.8.1.1 — Independent Review Corrections (`feature/ui-ux-redesign`, 2026-12-18)

Targeted corrections to the Stage 9.7 diff only; approved Concept 3 design preserved, no calculation/statutory/validation/i18n/privacy changes, no version bump, no commit/push/merge/tag/release/deploy. Full detail: [UI_UX_REDESIGN_V1.2.md](UI_UX_REDESIGN_V1.2.md) Section 6.

| ID | Correction | Files | Verification |
|---|---|---|---|
| `AUD120-01` | Relocated `#error-summary` outside `#final-payment-form` (inside `.workspace`, before `#final-summary`) so blocking summary is visible/focusable when Calculate is clicked from Final Worksheet; ARIA/ID/field associations preserved. | [index.html](../index.html) | `PRUI-13` browser test (reproduced failing pre-fix); `PR120-13` static test. |
| `AUD120-02` | Guarded `hashchange`/`getCurrentSection`: non-section fragment `#official-references` reveals target via `scrollIntoView` without switching active workspace section, calculation state, inputs or revision; valid workspace hashes unchanged. | [app.js](../app.js) | `PRUI-14` browser test (reproduced failing pre-fix); `PR120-16`; full navigation/acceptance suites. |
| `AUD120-03` | Restored `aria-live="polite"` on `.kpi-summary-card` only; removed separate `aria-live` from Payment Breakdown card to avoid duplicate summary announcements; ribbon/other cards not live; `#warnings-card` unchanged. | [index.html](../index.html) | `PRUI-15` DOM accessibility contract (no screen-reader testing claimed); `PR120-14`. |
| `AUD120-04` | Added `#worksheet-status.status-completed` / `.status-review` / `.status-error` semantic colour rules so ID base colour no longer overrides status classes. | [styles.css](../styles.css) | `PRUI-16` computed `rgb()` colours for completed/review/stale/error (reproduced failing pre-fix); `PR120-15`. |
| `AUD120-05` | Extended `PRUI-10` to all seven workspace sections × English/Traditional Chinese × six widths, verifying section/form visibility, root overflow, visible controls, KPI readability and worksheet scroll/hint. | [tests/presentation-v1_2_ui.test.html](../tests/presentation-v1_2_ui.test.html) | `PRUI-10` passes 84 combinations. |
| `AUD120-06` | Restored original Stage 9.5 AC120-01–14 criteria in acceptance matrix; `AC120-14` Product Owner Manual UAT remains **Pending**; related docs aligned. | [UI_UX_REDESIGN_V1.2.md](UI_UX_REDESIGN_V1.2.md), this file, [TEST_CASES.md](TEST_CASES.md), [MANUAL_UAT.md](MANUAL_UAT.md), [CHANGELOG.md](../CHANGELOG.md) | Documentation traceability. |
| `AUD120-07` | Kept `v1.1.0` version label and `PR120-05` assertion; documented deferred update required during separately authorised v1.2.0 version bump. | [tests/presentation-v1_2.test.js](../tests/presentation-v1_2.test.js), docs | `PR120-05` passes; deferred item documented. |

- **Pre-fix browser reproduction**: `tests/presentation-v1_2_ui.test.html` `12/16` passed (`671/687` Chrome overall) with `PRUI-13–16` failing; post-fix `16/16` pass.
- **Final local automated evidence (executed 2026-12-18)**: Node `488/488` (19 suites, +4 correction tests), Chrome Headless `687/687` (33 suites, +4 correction tests), Runner Protocol `9/9`, `git diff --check` exit 0; dictionaries remain 474 keys/locale.
- **Not claimed / pending**: Product Owner functional Manual UAT (`AC120-14` / `MAC120-10` **Pending**; UAT120-01–16 in [MANUAL_UAT.md](MANUAL_UAT.md)), physical handheld testing, screen-reader testing, independent Chrome execution, independent Hong Kong legal professional review.

---

## 8. Stage 9.8.2.4.3 & Stage 9.8.5 — Mobile Concept A & Final Corrections (`feature/ui-ux-redesign`, 2026-12-18)

Product Owner has accepted both Desktop **Concept 3 — Enterprise Workbench** and Mobile **Concept A — Enterprise Drawer** UI/UX appearance; the design scope is **frozen**. Application version label remains **`v1.1.0 Portfolio Release`**; payroll formulas, validation, statutory eligibility, sample data and privacy architecture remain unchanged; `v1.3.0` intelligent payroll features remain deferred.

| ID | Finding / Scope | Actual Fix & Verification | Disposition |
|---|---|---|---|
| **Mobile Concept A** (`MOB120-01–09`) | Sticky mobile app bar, accessible navigation drawer (`inert`, `role="dialog"`, `aria-modal`, focus trap/restore, 7 sections, actions/language switch), quick actions, compact summary, single-column `16px`/`44px` forms, card worksheet, EN/zh parity (`479` keys/locale), `320`/`390`/`768` breakpoints. | Implemented in [ui/mobile-navigation.js](../ui/mobile-navigation.js), [index.html](../index.html), [styles.css](../styles.css), [app.js](../app.js), [ui/result-renderer.js](../ui/result-renderer.js), [i18n/en-hk.js](../i18n/en-hk.js), [i18n/zh-hant-hk.js](../i18n/zh-hant-hk.js). Verified by `MOBUI-01–09` (`tests/mobile-concept-a-ui.test.html`). | **Implemented (`MAC120-10` Manual UAT Pending)** |
| **MAUD120-01** | `MOBUI-09` `at768` assertion ended with `\|\| true`. | Replaced with motion completion + real open-drawer DOM/ARIA/inert/bounds checks at `768px`. Verified in `MOBUI-09`. | **Resolved** |
| **MAUD120-02** | `#official-references` `<details>` stayed collapsed on shortcut activation; repeated shortcut clicks did not re-reveal/re-scroll; mobile sticky header clearance needed explicit safeguard. | Added `revealShortcutTarget()` and repeated non-section click handler in `app.js`; updated mobile `scroll-padding-top`/`scroll-margin-top` to `calc(68px + env(safe-area-inset-top, 0px))`. Verified in `MOBUI-05` & `PRUI-14`. | **Resolved** |
| **MAUD120-03** | Mixed history (`#salary` → `#official-references` → `#annual-leave` → Back → Forward) lost `#salary` on Back to `#official-references`. | Added `replaceHistorySection()` in `app.js` scoped strictly to non-section fragment entries and restored `history.state?.sectionId` in `hashchange`. Verified in `MOBUI-05` & `PRUI-14`. | **Resolved** |
| **MAUD120-04** | Mobile card-style `.payment-worksheet` overrides table `display` (`block`/`grid`), hides `<thead>`, and uses `td::before` `data-label` attributes, which can degrade screen-reader table semantics on some assistive technologies. | Documented as an open accessibility limitation; no broad accessibility refactor undertaken without Product Owner approval; screen-reader testing not claimed. | **Documented / Open Limitation** |

- **Stage 9.8.5 targeted automated evidence (executed 2026-12-18)**:
  - `node tests/run-node-tests.mjs`: **488/488 passed** across 19 suites (`479` dictionary keys per locale verified by `KI88-02` & `PR120-12`, subject to verification).
  - `node --test tests/runner-protocol.test.mjs`: **9/9 passed**.
  - Timeout-safe headless Chrome targeted runs: `tests/mobile-concept-a-ui.test.html` **9/9 passed**, `tests/presentation-v1_2_ui.test.html` **16/16 passed**, `tests/acceptance-e2e.test.html` **18/18 passed**.
  - `git diff --check`: exit 0.
- **Not run / pending**: Full Chrome suite (`node tests/run-chrome-tests.mjs`) was not re-executed (reserved for Release Readiness Review). Functional Manual UAT (`AC120-14` / `MAC120-10`), physical-device testing, and screen-reader testing remain **Pending**.
