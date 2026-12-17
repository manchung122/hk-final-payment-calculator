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
