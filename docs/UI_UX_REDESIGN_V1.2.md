# UI/UX Redesign v1.2.0 — Fluent Enterprise Workbench (Concept 3)

> **Status**: Implemented on local branch `feature/ui-ux-redesign` (Stage 9.7, with Stage 9.8.1.1 independent-review corrections applied), uncommitted and awaiting Product Owner review. **Application version label remains `v1.1.0 Portfolio Release`**; the `v1.2.0` identifier in this document refers to the authorised UI/UX redesign specification only and must not be applied to the application until separately approved and released.

## 1. Scope & Baseline

- **Branch**: `feature/ui-ux-redesign`
- **Base commit**: `dee963bade2f80b22bbc63ac72c7b5dd0bf76774` (`main`, clean working tree before branching)
- **Design direction**: Stitch Concept 3 — **Top-KPI Ribbon Enterprise Workbench**, inspired by Microsoft Fluent 2 / Dynamics 365 (restrained light theme, crisp 1px borders, tonal surfaces, dense enterprise typography).
- **Reference reviewed**: `~/Projects/stitch_finalpay_hk_enterprise_redesign/finalpay_hk_fluent_enterprise_design_system.md`, the seven blank-state Concept 3 `code.html` screens and seven UAT001 calculated `code.html` screens. Concept 1/2 and absent sticker sheets were not used.
- **Implementation target**: `index.html` (shell/markup), `styles.css` (design system and responsive presentation), and — added only for the Stage 9.8.1.1 AUD120-02 correction — a minimal presentation-navigation change in `app.js` `hashchange` handling so the `#official-references` shortcut does not switch the active workspace section. No calculation, validation, legal, i18n dictionary, `ui/`, `application/` or `modules/` logic changes.
- **Not authorised / not performed**: commit, push, merge, rebase, tag, release, deployment, runtime dependencies, CDN fonts/icons, dark mode, version bump, business-rule changes.

### Inline SVG & System Fonts

The Stitch reference used Tailwind CDN, Google Fonts and Material Symbols. These were not copied. The redesign uses native HTML/CSS/ES Modules, the existing local stylesheet/script, one small inline SVG brand mark (`aria-hidden="true"`), and system font stacks (`-apple-system`, `Segoe UI`, `PingFang HK/TC`, `Microsoft JhengHei`, `Noto Sans TC`, `Arial` for sans; `ui-monospace`, `SFMono-Regular`, Menlo, Consolas for monospace). No external request is introduced.

## 2. Approved Design System Applied

### 2.1 Light-Theme Palette Tokens (`styles.css :root`)

| Token | Value | Role |
|---|---|---|
| `--color-primary` | `#005396` | Primary action, KPI amount, active navigation, focus ring |
| `--color-background` | `#f5f6fa` | Application canvas |
| `--color-surface` | `#ffffff` | Command bar, sidebar, workspace cards, summary cards |
| `--color-surface-secondary` | `#f2f3fb` | KPI ribbon background, roll-up highlight, headers |
| `--color-border` | `#d1d5df` | Structural 1px borders |
| `--color-input-border` | `#717783` | Input/select/textarea outline |
| `--color-text` | `#191c21` | Primary text |
| `--color-text-secondary` | `#414751` | Secondary text, labels, legacy neutral classes |
| `--color-success` / container | `#107c10` / `#dff6dd` | Completed state / verified badges |
| `--color-warning` / container | `#8a5100` / `#fff4ce` | Review Required / reference notice |
| `--color-error` / container | `#ba1a1a` / `#ffdad6` | Error / blocked state |
| `--color-info-container` | `#ebf3fc` | W005 informational notice |

No dark-mode stylesheet or `prefers-color-scheme: dark` rules are included. Semantic status colours are reserved for state; the palette is otherwise neutral. The legacy Stage 8.9 colour assertions for `#total-type`, `.status-neutral`, `.sidebar nav a.active` and `.app-footer p` were updated to the approved palette values and WCAG AA contrast checks (see `docs/TEST_CASES.md`). `#worksheet-status` retains its neutral base colour and re-applies semantic colours through equal-or-higher specificity rules for `.status-completed`, `.status-review` and `.status-error` (AUD120-04).

### 2.2 Typography & Numerals

- KPI value (`#gross-total`): `28px` / `600`, `tabular-nums` (`18px` in the compact ≤480px ribbon).
- Page/section headings: `.form-section > h2` `20px` / `600`; card/section headings `16px` / `600`.
- Body and form labels: `14px`; supporting labels, help text, notices, tables and captions: `12px`.
- Tabular numerals (`font-variant-numeric: tabular-nums`) on the KPI value, monetary summary values, breakdown amounts, worksheet amounts, native number/date/month inputs, progress count and version label.
- Monospace stack reserved for the manual-copy fallback textarea; no external font files are loaded.

### 2.3 Spacing, Radii, Elevation & Motion

- Spacing scale variables: `4 / 8 / 12 / 16 / 24 / 32px`.
- Radii scale: `4px` controls/badges, `6px` cards, `8px` workspace/sidebar/summary panels, `12px` maximum token; status/progress pills use `999px` where appropriate.
- Elevation: subtle `0 1px 2px rgba(0, 0, 0, 0.04)` only on workspace/summary cards; tonal surface layering and 1px borders carry most separation.
- Motion: `100ms ease-out` state transitions and `150ms cubic-bezier(0.2, 0, 0, 1)` surface token; `@media (prefers-reduced-motion: reduce)` reduces animation/transition durations to `0.01ms`, limits iteration to `1`, and disables smooth scrolling.
- `[hidden] { display: none !important; }` preserved.

## 3. Layout Architecture

### 3.1 Global Command Bar (`.app-header`)

- Brand mark (inline SVG) + `FinalPay HK` + localised subtitle.
- Existing actions relocated from the old form footer into the header: `#calculate-payment` (primary), `#load-sample-data` (secondary), `#reset-form` (tertiary). All retain `type="button"`, initial `disabled` attribute and existing i18n keys/IDs/events.
- Existing language switcher `#language-switcher` with `#lang-en` / `#lang-zh` and all `type`, `data-locale`, `lang`, `aria-pressed` attributes preserved in the original markup pattern.
- Existing `.version` element retains `v1.1.0 Portfolio Release` / `v1.1.0 作品集版本`.
- On narrow viewports the actions wrap into a two-column full-width row with Calculate spanning both columns; language/version wrap cleanly.

### 3.2 Top-KPI & Compliance Status Ribbon (`.kpi-ribbon`)

Four cards below the command bar, above `.app-layout`:

1. **Payment Summary** (`.kpi-summary-card`, `aria-live="polite"`): existing `#total-type`, `#gross-total` (paragraph, not a skipped heading level), `#calculation-status`, styled as semantic pills; bound to existing `ui/result-renderer.js` by ID. This is the single polite live region inside the ribbon (AUD120-03); the ribbon itself and the other three cards are not live regions. The Payment Breakdown card no longer carries a separate `aria-live` so calculation results are not announced from two summary regions; the existing `#warnings-card` live region remains unchanged.
2. **Verification Progress**: existing `#progress-label`, `#verification-progress` (`aria-labelledby="progress-label"`), `#progress-text`; bound to existing `ui/verification.js`.
3. **MPF W005 Notice** (info container): existing `scope.informational` (`Info`) + `W005` tag and `notice.mpfScope` text.
4. **Gross Reference Notice** (warning container): existing `summary.grossFinalPayment` tag and `warnings.disclaimer` text, explicitly distinguishing reference-only gross amounts from net payment.

No totals/statuses are hard-coded: every value is written by the existing result renderer/verification modules. Section `aria-label` uses existing key `summary.heading` via `data-i18n-aria-label`.

### 3.3 Three-Column Workbench (`.app-layout`)

- **Left `.sidebar`**: existing 7 navigation links (`a[href="#employment"]` … `a[href="#final-summary"]`) with `data-section-status` badges (`✓` / `!` / `×`), plus an official-reference anchor to `#official-references`. The progress block moved to the KPI ribbon; sidebar keeps all navigation/verification selectors required by `app.js` and existing tests. The shortcut is a native keyboard-focusable anchor. Non-section hash fragments are handled separately in `app.js` so clicking the shortcut reveals `#official-references` without changing the active workspace section, calculation state, input values or `inputRevision` (AUD120-02).
- **Centre `.workspace`**: `#final-payment-form` with all seven `.form-section` sections and existing fields, conditional disabled state, help text, five `<details class="hr-guidance">` disclosures, and `#final-summary` worksheet/table/copy controls unchanged in behaviour; only shell relocation (actions/banner) and presentation classes changed. `#error-summary` sits outside the form immediately before `#final-summary` inside `.workspace`, retaining `role="alert"`, `aria-labelledby="error-summary-heading"`, `tabindex="-1"`, hidden state and existing field associations, so it remains visible and focusable when Calculate is used while the form is hidden on Final Worksheet (AUD120-01).
- **Right `.summary-panel`**: sticky desktop panel with cards in preserved order:
  0. Payment Breakdown (`worksheet.paymentBreakdown`) with `.payment-breakdown`, all `result-*` IDs, and visually distinguished roll-up rows (`breakdown-rollup-label` / `breakdown-rollup-value`).
  1. `#warnings-card` Review & Warnings (preserves required order, `review-warnings`, and existing `aria-live="polite"`).
  2. Calculation Details (`details.heading`) with seven expandable `<details>` blocks.
  3. `#official-references` Official Reference Links with all nine static HTTPS links, `data-official-link`, `target="_blank"`, `rel="noopener noreferrer"` preserved.
- **Banner**: `#sample-data-banner` moved directly below the KPI ribbon (still `role="status" aria-live="polite" hidden` and driven by `app.js`).
- **Footer**: `.app-footer` preserved with existing version/brand and educational disclaimer text.

### 3.4 Responsive Behaviour

| Viewport class | Layout |
|---|---|
| Desktop ≥1440px | 3-column grid (`220px` sidebar / fluid workspace / `360px` summary), 4-card KPI ribbon, 2-column form grids |
| Laptop 1280px | Narrower columns (`200px` / `320px`), tighter padding, single-column form grid |
| Tablet ≤1080px | 2-column grid (sidebar + workspace, summary panel below in column 2), sidebar sticky disabled in summary flow |
| Tablet/small ≤820px | KPI ribbon 2×2 grid, tighter page padding |
| Mobile ≤760px | Single-column workbench; sidebar becomes 2-column nav; summary panel/workspace flow naturally; command actions become 2-column grid with primary full-width; footer wraps |
| Compact mobile ≤480px | Compact 2×2 KPI ribbon (reduced card padding/gaps, `18px` KPI value, `1.3` notice line-height, `6px` progress bar), tighter panels, worksheet retains horizontal scroll inside `.table-container` with existing scroll hint |

Breakpoints are implemented at `1280`, `1080`, `820`, `760` and `480px`. Physical handheld testing and screen-reader testing remain pending (see Section 8).

## 4. State Presentation & Data Integrity

| State | KPI Ribbon / Summary Presentation | Protection Verified |
|---|---|---|
| Blank | `Not Calculated` / `—` / `Awaiting Calculation`; progress `0 of 6 sections confirmed`; breakdown `Pending`; Copy disabled | `PRUI-01`, existing initial/render tests |
| Sample loaded (UAT001) | Banner visible; progress `6 of 6 sections confirmed`; total still `—` until Calculate; Copy disabled | `PRUI-02`, `SD01–SD10` |
| Completed (gross) | `Gross Final Payment` (completed pill) + `HK$37,600.00` + `Completed`; right breakdown / worksheet totals match; Copy enabled | `PRUI-03`, `PRUI-12`, `AT17`, existing calculate/copy tests |
| Review Required | `Calculated Subtotal` (warning pill) + verified subtotal amount + `Review Required`; held items remain withheld | `PRUI-05`, existing review tests |
| Recalculation Required (stale) | `Recalculation Required` + `—` in KPI/worksheet; Copy disabled; stale amounts never displayed as current | `PRUI-06`, `PRUI-16`, reset/invalidation tests |
| Error / blocked | `Calculation Blocked (Error)` (error pill) + `—` + `Error`; error summary shown/focused even when initiated from Final Worksheet; no misleading total; Copy disabled | `PRUI-07`, `PRUI-13`, `PRUI-16`, `AT17`, UX89 error tests |
| Reset | Returns to blank ribbon, `0 of 6`, banner hidden, Copy disabled | `PRUI-08`, reset tests |

**Annual-leave roll-up**: Statutory and contractual components keep `.breakdown-component-label`; `Annual Leave (Roll-up)` and `Other Payments (Roll-up)` use `.breakdown-rollup-label` / `.breakdown-rollup-value` with secondary surface fill and a 2px top divider. The displayed numeric values are unchanged (`HK$4,100.00` and `HK$3,500.00` for UAT001) and the roll-up is not added again to the worksheet total (`PRUI-04`, `PRUI-12`). No data or calculation logic changes.

## 5. UX120-01–UX120-10 Disposition

| ID | Requirement | Disposition | Evidence |
|---|---|---|---|
| UX120-01 | No external CDN, fonts, icons or runtime dependencies; native HTML/CSS/ES Modules | **Implemented** | System font stacks, one inline SVG, no external URL in `index.html`/`styles.css`; `PR120-01`, `PRUI-11`, `AT16` |
| UX120-02 | Preserve conditional fields, verification states and section controls | **Implemented** | All section/field/verification IDs, disabled attributes, help text and i18n keys preserved; `PR120-09`, existing input/verification/acceptance suites; `PRUI-10` checks section visibility all seven pages |
| UX120-03 | Preserve Copy Summary eligibility incl. blank/stale disabled | **Implemented** | `copy-summary` disabled in blank/sample/stale/error; enabled after Completed/Review consent rules unchanged; `PRUI-01–08`, `PRUI-14`, `copy-summary.test.html`, `CL87*` |
| UX120-04 | Correct blank/sample/completed/review/stale/error states and distinguish Gross vs Subtotal vs Blocked | **Implemented** | KPI ribbon driven solely by existing renderer; semantic pill classes; `PRUI-01–08`, `PRUI-13`, `PRUI-16`, `AT17`, `calculate-rendering` tests |
| UX120-05 | Preserve all nine official reference links | **Implemented** | `#official-references .official-links-list` contains 9 HTTPS links with `target="_blank"` + `rel="noopener noreferrer"`; `PR120-08`, `PRUI-14`, `i18n-static-ui` |
| UX120-06 | Preserve dynamic calculation details and expandable HR guidance | **Implemented** | Seven `<details>` detail blocks and five `<details class="hr-guidance">` blocks unchanged; `PR120-10`, `PRUI-11`, existing i18n tests |
| UX120-07 | Full bilingual UI including dynamic values, notices and layout; en/zh parity | **Implemented** | Reused existing keys only; all ribbon/actions/banner/labels update on live switch; dictionaries remain 474 keys per locale; `PRUI-09`, `PRUI-10` EN/zh section matrix, `PR120-12`, `KI88-01–09` |
| UX120-08 | Accessibility (labels/ARIA/focus/duplicate IDs/contrast) | **Implemented (automated/DOM); screen-reader pending** | No duplicate IDs, labelled controls, `aria-describedby`, `aria-labelledby`, `:focus-visible`, contrast checks, KPI live-region contract and error-summary visibility/focus; `PR120-10`, `PR120-13`, `PR120-14`, `PRUI-11`, `PRUI-13`, `PRUI-15`, `UX89-05–08`; screen-reader testing not claimed |
| UX120-09 | Compact KPI Ribbon on smaller viewports (≤320–390px) | **Implemented (headless verified); physical devices pending** | 2×2 compact ribbon ≤820px with ≤480px density reductions; `PRUI-10` checks all seven sections in EN/zh at 1920/1440/1280/768/390/320, overflow, visible controls, KPI readability and worksheet scroll; headless screenshots inspected at 390/320; physical testing pending |
| UX120-10 | Visually distinguish annual-leave roll-up without double-count implication or data change | **Implemented** | Roll-up classes/styles on label/value rows; values and total unchanged; `PR120-07`, `PRUI-04`, `PRUI-12` |

## 6. Stage 9.8.1.1 Independent Review Corrections (AUD120-01–AUD120-07)

| ID | Reproduction / Finding | Root Cause | Actual Fix | Regression Evidence | Status |
|---|---|---|---|---|---|
| AUD120-01 | On Final Worksheet (`#final-summary`) with blank/incomplete inputs, clicking the global `#calculate-payment` produced a blocking result but `#error-summary` was hidden and could not receive focus because it sat inside hidden `#final-payment-form`. | `#error-summary` was a child of the form that `showSection()` sets `hidden` on Final Worksheet. | Relocated `#error-summary` minimally outside `</form>` and before `#final-summary` within `<main class="workspace">`; preserved ID, `role="alert"`, `aria-labelledby`, `tabindex="-1"`, hidden state and renderer field associations. | `PRUI-13` (Chrome, blank inputs on Final Worksheet: visible, non-zero rect, outside form, focused, blocking items present, KPI blocked/Copy disabled); `PR120-13` static DOM placement. | **Resolved** |
| AUD120-02 | Clicking sidebar `href="#official-references"` triggered `hashchange`, and `showSection(getCurrentSection())` mapped the non-section hash to `employment`, switching the active workspace section away from the user's current page while also calling `window.scrollTo(0, 0)`. | `hashchange` treated every hash as a workspace section ID and reset to default for unknown hashes. | Added `getHashTargetId()` and guarded `hashchange`: valid section IDs still call `showSection()` + `scrollTo(0, 0)`; non-section fragments (e.g. `#official-references`) call `target.scrollIntoView({ block: "nearest" })` without `showSection()` or navigation-state changes. `getCurrentSection()` only returns valid workspace sections. | `PRUI-14` (focusable shortcut, hash target visible in viewport/panel, active `#salary` nav/section preserved, completed total/status/worksheet/revision/input value preserved, also verified from Final Worksheet, 9 links present); `PR120-16` static guard; full navigation/acceptance suites pass. | **Resolved** |
| AUD120-03 | Relocating `#total-type`, `#gross-total` and `#calculation-status` into the KPI ribbon removed their association with the baseline `aria-live="polite"` Payment Summary container. | Live-region attribute stayed only on the split-out Payment Breakdown card; new `.kpi-summary-card` had no live semantics. | Added `aria-live="polite"` to `.kpi-summary-card` only; removed the separate `aria-live` from the Payment Breakdown card to avoid duplicate summary announcements; ribbon and other cards remain non-live; `#warnings-card` live region retained. | `PRUI-15` (sole `[aria-live]` in ribbon, all three dynamic elements have exactly one live ancestor = summary card, breakdown card non-live, warnings card polite); `PR120-14`. | **Resolved (DOM contract only; screen-reader testing not claimed)** |
| AUD120-04 | `#worksheet-status` base ID rule `color: var(--color-text-secondary)` overrode `.status-completed` / `.status-review` / `.status-error` class rules due to ID specificity, so worksheet status always rendered neutral. | ID selector specificity exceeded single-class semantic colour rules. | Added minimal ID+class rules `#worksheet-status.status-completed`, `#worksheet-status.status-review` and `#worksheet-status.status-error` mapping to success/warning/error tokens. | `PRUI-16` verifies actual computed `rgb()` colours for completed, review-required, stale (review warning) and error states; `PR120-15` static CSS specificity check. | **Resolved** |
| AUD120-05 | `PRUI-10` sampled six widths only on the current (Employment) section and English/Chinese state without systematically visiting all seven workspace sections in both locales. | Responsive test coverage was narrow in navigation/locale dimensions. | Extended `PRUI-10` to loop both locales (`en-HK`, `zh-Hant-HK`), all seven workspace sections and all six widths (1920/1440/1280/768/390/320). Checks visible/active section, form visibility, root overflow, ribbon card bounds/height, KPI amount/font-size/text fit, visible control bounds, and worksheet container overflow/scroll hint/horizontal scrollability (mobile requires overflow + visible hint). | `PRUI-10` passes 84 locale × width × section combinations; retains six-width coverage. | **Resolved** |
| AUD120-06 | Acceptance matrix in this document had replaced the original Stage 9.5 AC120-01–14 criteria with different wording and marked AC120-14 as met. | Documentation drift during Stage 9.7 reporting. | Restored the exact Stage 9.5 AC120-01–14 wording in Section 7 below; AC120-14 is **Pending** until explicit Product Owner Manual UAT confirmation; updated related review/test/UAT docs. | Section 7 traceability; `MANUAL_UAT.md` UAT120-01–16 all Pending. | **Resolved** |
| AUD120-07 | `PR120-05` locks the application version to `v1.1.0`. | Intentional Stage 9.7 deferred-release control while version bump is not authorised. | Retained `v1.1.0` label and test assertions unchanged; documented in the test comment and Section 7/8 that the assertion must be updated together with `index.html`, i18n `app.version`, `app.js` `versionLabel` and release docs during a separately authorised v1.2.0 version bump. No bump performed. | `PR120-05` still passes with `v1.1.0`; documented deferred action. | **Retained / Deferred by design** |

## 7. AC120-01–AC120-14 Acceptance Status (Restored Stage 9.5 Criteria)

| ID | Acceptance Criterion | Status | Evidence / Notes |
|---|---|---|---|
| AC120-01 | All seven pages follow Concept 3. | **Met (implementation; headless verified)** | Command bar, Top-KPI ribbon and three-column workbench applied across all seven `.form-section` pages; `PRUI-10` verifies all seven sections in EN/zh at six widths; Stage 9.7 headless screenshot inspection. Product Owner visual acceptance remains part of Manual UAT. |
| AC120-02 | Consistent design tokens and components. | **Met** | Central tokens in `styles.css`; `PR120-02`, `PR120-03`, `PR120-04`, `PR120-11`; shared card/button/pill/table/roll-up styles. |
| AC120-03 | Preserve all existing input fields, options and verification controls. | **Met** | `PR120-09` static DOM contract; full input-reader/validation/verification/acceptance regression suites pass; no field IDs/options removed. |
| AC120-04 | Preserve conditional visibility and enabled/disabled rules. | **Met** | `PR120-09` disabled attributes; `PRUI-10` section/form visibility across all sections; existing form-controls, input-reader and acceptance suites pass; no conditional-logic changes. |
| AC120-05 | UAT001 gross final payment remains HK$37,600.00. | **Met** | `PRUI-03` KPI breakdown/worksheet `HK$37,600.00`; `PRUI-12` leaf reconciliation and roll-up non-double-count; all calculation regression suites pass. |
| AC120-06 | Correct calculation states and stale-result protection. | **Met** | `PRUI-01–08`, `PRUI-13`, `PRUI-16`; reset/invalidation and calculate-rendering suites pass; stale state clears amounts and Copy eligibility. |
| AC120-07 | Clear distinction between annual-leave roll-up and components. | **Met** | `PR120-07`, `PRUI-04`, `PRUI-12`; roll-up rows use secondary surface fill + 2px divider; values unchanged and not double counted. |
| AC120-08 | Preserve calculation details, warnings and official links. | **Met** | `PR120-08`, `PR120-10`, `PRUI-11`, `PRUI-14`; seven details blocks, five HR guidance disclosures, warnings and all nine static official links preserved; `PRUI-14` confirms shortcut reveals references without state/data loss. |
| AC120-09 | Bilingual functionality. | **Met** | `PRUI-09` live bilingual switch; `PRUI-10` all seven sections checked in EN and zh-Hant-HK; `PR120-12` existing-key binding; dictionaries remain 474 keys/locale with key/placeholder parity (`KI88-01–09`). |
| AC120-10 | Responsive design. | **Met (automated/headless); physical device testing pending** | Extended `PRUI-10` covers 1920/1440/1280/768/390/320 for all seven sections and both locales, including compact mobile ribbon bounds/height, KPI readability and worksheet horizontal scroll; physical handheld testing not performed. |
| AC120-11 | Accessibility. | **Met (automated/DOM only); screen-reader testing pending** | `PR120-10`, `PR120-13`, `PR120-14`, `PRUI-11`, `PRUI-13`, `PRUI-15`, `UX89-01–11`; no duplicate IDs/broken ARIA, focusable visible error summary, polite live region on KPI summary only, computed semantic colours. Actual VoiceOver/NVDA compatibility is **not claimed** without assistive-technology testing. |
| AC120-12 | No new external dependencies, data transmission or storage. | **Met** | `PR120-01`, `PRUI-11` zero external elements/requests; system fonts and inline SVG only; static external official links only, no new storage/transmission. |
| AC120-13 | All existing regression tests pass. | **Met** | Final local execution: Node `488/488` (19 suites), Chrome Headless `687/687` (33 suites), Runner Protocol `9/9`, `git diff --check` exit 0; dictionary parity 474 keys/locale. |
| AC120-14 | Product Owner Manual UAT. | **Pending** | **Not executed/accepted by Product Owner.** Proposed UAT120-01–16 checklist remains Pending in [MANUAL_UAT.md](MANUAL_UAT.md); automated/headless results are not substituted for manual acceptance. |

## 8. Test & Evidence Summary

| Check | Baseline (before edits) | Stage 9.7 snapshot | Final after Stage 9.8.1.1 corrections |
|---|---|---|---|
| `node tests/run-node-tests.mjs` | 472/472 (18 suites) | 484/484 (19 suites) | **488/488 passed across 19 suites**, exit 0 (`PR120-01–16`; +4 static correction tests) |
| `node tests/run-chrome-tests.mjs` | 671/671 (32 suites) | 683/683 (33 suites) | **687/687 passed across 33 suites**, exit 0 (`PRUI-01–16`; +4 browser correction tests, `PRUI-10` extended) |
| `node --test tests/runner-protocol.test.mjs` | 9/9 | 9/9 | **9/9 passed**, exit 0 |
| `git diff --check` | clean | exit 0 | exit 0, no whitespace errors |
| Dictionary keys | 474/locale | 474/locale | **474/locale** unchanged, full key/placeholder parity |
| UAT001 fixture values | 1,000 / 8,000 / 21,000 / 3,450 / 650 / 4,100 / 3,500 / **HK$37,600.00** | Unchanged | Unchanged; verified in EN and zh-Hant-HK via UI |

### Pre-fix Reproduction (Browser)

Before implementation of the AUD120 fixes, the new targeted browser tests were run against the unchanged Stage 9.7 UI: `tests/presentation-v1_2_ui.test.html` reported `12/16` (suite total `671/687` with `PRUI-13`, `PRUI-14`, `PRUI-15`, `PRUI-16` failing). This reproduced the hidden error summary on Final Worksheet, the official-reference shortcut section switch, the missing KPI live-region association and the neutral worksheet status computed colour. After the fixes, all `16/16` pass and all `687/687` Chrome tests pass.

### Test Changes & Justification

- **New Node suite** `tests/presentation-v1_2.test.js` (`PR120-01–16`): static/design-system, DOM contract, no-external-resource, official-link, roll-up, dictionary-key and Stage 9.8.1.1 correction checks (`PR120-13–16`).
- **New browser suite** `tests/presentation-v1_2_ui.test.html` (`PRUI-01–16`): real live-app iframe tests across states, copy eligibility, bilingual switching, official-reference shortcut, KPI live-region contract, computed worksheet status colours, responsive matrix and reconciliation.
- **Manifest** `tests/test-manifest.mjs`: registers both new suites with independent expected IDs (`PR120-` 16, `PRUI-` 16).
- **AUD120-05**: `PRUI-10` extended to all seven sections × two locales × six widths while retaining existing six-width checks.
- **Modified** `tests/ux89-regressions.test.js`: presentation colour assertions `UX89-05–08` updated from legacy `#475569`/`#1d4ed8` to the approved palette (`#414751` / `#005396`) plus WCAG AA contrast computation. `UX89-01–04` (language button attributes) and `UX89-09–11` (`getBlockingIssues`) are preserved unchanged. This is a legitimate presentation update for the authorised redesign, not weakening of acceptance criteria.
- **AUD120-07**: `PR120-05` retains the `v1.1.0` lock; comment and documentation record that the assertion must be updated during a separately authorised v1.2.0 version bump (not performed).

### Screenshots & Responsive Inspection (Not Committed)

Stage 9.7 headless Chrome screenshots were captured locally in `/tmp/fp-shots/` from a temporary harness (removed after inspection) for: blank EN/ZH at 1440×900, UAT001 calculated EN/ZH at 1440×900 and 1280×900, review-required, worksheet tall view 1440×2400, tablet 768×1024, and mobile 390×844 / 320×568 inside a fixed-width iframe. Inspected results: clean command-bar/KPI-ribbon hierarchy, readable contrast, aligned numeric columns, horizontal status cell text in worksheet (including zh-Hant-HK), compact 2×2 mobile ribbon with no clipped controls, and preserved sticky summary panel. Stage 9.8.1.1 corrections were verified through automated browser tests (DOM geometry, focus, computed styles, navigation state and responsive matrix) rather than new screenshots. **These are local headless checks only; manual UAT and physical-device testing remain pending.**

## 9. Known Limitations & Not Claimed

- **AC120-14 / Product Owner Manual UAT**: **Pending** — not performed or accepted. `docs/MANUAL_UAT.md` contains the pending checklist (including correction checks UAT120-13–16).
- Physical mobile/tablet handheld testing is **pending** (headless viewport emulation/iframe checks only).
- Screen-reader assistive-technology testing is **pending**; no VoiceOver/NVDA compatibility is claimed for the KPI live region, ribbon, error summary, worksheet colours, or the mobile card-style worksheet (`MAUD120-04`).
- Independent Hong Kong legal professional review remains outstanding; no legal/business rule was changed.
- Native `<input type="date">` rendering remains browser/OS-locale dependent (existing documented limitation UX89-05).
- Application version label remains `v1.1.0 Portfolio Release`; not Production Ready and not a production payroll system.
- `v1.3.0` intelligent payroll features remain out of scope and deferred.

---

## 10. Stage 9.8.2.4.3 & Stage 9.8.5 — Mobile Concept A (Enterprise Drawer) & Design Freeze

- **Scope & Status**: Approved Mobile **Concept A — Enterprise Drawer** (`≤768px` inclusive) paired with Desktop **Concept 3 — Enterprise Workbench** (`≥769px`). Product Owner has accepted both desktop and mobile UI/UX appearance; the design scope is now **frozen** on branch `feature/ui-ux-redesign` (base `dee963bade2f80b22bbc63ac72c7b5dd0bf76774`, version label remains `v1.1.0 Portfolio Release`).
- **Implementation**: [ui/mobile-navigation.js](../ui/mobile-navigation.js), [index.html](../index.html), [styles.css](../styles.css), [app.js](../app.js), [ui/result-renderer.js](../ui/result-renderer.js), [i18n/en-hk.js](../i18n/en-hk.js), [i18n/zh-hant-hk.js](../i18n/zh-hant-hk.js).
- **Translation Dictionaries**: **479 keys per locale** (`474` baseline + `5` mobile keys: `mobile.menu.open`, `mobile.menu.close`, `mobile.quickActions`, `mobile.actionsHeading`, `mobile.languageHeading`), subject to verification (`KI88-02` & `PR120-12` pass at `479` keys/locale in Node tests).
- **Deferred Scope**: `v1.3.0` intelligent payroll features remain deferred and are not implemented.

### 10.1 MOB120-01–MOB120-09 Implementation Status

| ID | Mobile Requirement | Status | Verification Evidence |
|---|---|---|---|
| **MOB120-01** | Sticky mobile app bar (`#mobile-menu-toggle`, brand + `#mobile-section-context`, primary `#calculate-payment`) & quick actions bar | **Implemented** | `MOBUI-01` (`tests/mobile-concept-a-ui.test.html`) |
| **MOB120-02** | Accessible navigation drawer (`role="dialog"`, `aria-modal`, `inert` background lock, scroll lock, Tab trap, Escape/backdrop/close dismissal, focus restore) | **Implemented** | `MOBUI-02` (`tests/mobile-concept-a-ui.test.html`) |
| **MOB120-03** | All seven workspace sections in drawer with active highlight, real verification indicators, auto-close, section context & history | **Implemented** | `MOBUI-03` (`tests/mobile-concept-a-ui.test.html`) |
| **MOB120-04** | Drawer actions (`Load Sample Data`, `Reset Form`) with disabled mirroring & confirmations, plus bilingual drawer language switcher | **Implemented** | `MOBUI-04` (`tests/mobile-concept-a-ui.test.html`) |
| **MOB120-05** | Mobile quick actions (`#payment-breakdown`, `#warnings-card`, `#official-references`) & drawer reference link revealing targets (including collapsed `<details>` & repeated activation) without section/state loss | **Implemented (incl. MAUD120-02/03)** | `MOBUI-05` (`tests/mobile-concept-a-ui.test.html`) |
| **MOB120-06** | Compact mobile payment summary & calculation states (blank, sample, completed UAT001 `HK$37,600.00` with `6 of 6`, review subtotal, stale, error) | **Implemented** | `MOBUI-06` (`tests/mobile-concept-a-ui.test.html`) |
| **MOB120-07** | Single-column mobile forms (`16px` inputs, `44px` touch targets) & card-style `.payment-worksheet` without horizontal overflow at `320`/`390`/`768` | **Implemented (see MAUD120-04)** | `MOBUI-07` (`tests/mobile-concept-a-ui.test.html`) |
| **MOB120-08** | Complete EN / zh-Hant-HK mobile localization & visible-button focus on error locale switch | **Implemented** | `MOBUI-08` (`tests/mobile-concept-a-ui.test.html`) |
| **MOB120-09** | Breakpoint boundaries (`320`/`390`/`768` mobile vs `769`/`1440` desktop) & open-drawer cleanup on resize | **Implemented (incl. MAUD120-01)** | `MOBUI-09` (`tests/mobile-concept-a-ui.test.html`) |

### 10.2 MAC120-01–MAC120-10 Acceptance Status

| ID | Mobile Acceptance Criterion | Status | Evidence / Notes |
|---|---|---|---|
| **MAC120-01** | Sticky mobile app bar & drawer navigation for all 7 sections | **Met (automated/headless); visual appearance accepted** | `MOBUI-01`, `MOBUI-02`, `MOBUI-03` pass |
| **MAC120-02** | Sample load, Reset, language switch & official reference shortcut in drawer | **Met (automated/headless); visual appearance accepted** | `MOBUI-04`, `MOBUI-05` pass |
| **MAC120-03** | Compact summary, quick actions & all 9 official links preserved | **Met (automated/headless); visual appearance accepted** | `MOBUI-05`, `MOBUI-06`, `MOBUI-07` pass |
| **MAC120-04** | Single-column forms, `16px` inputs & `44px` touch-friendly controls | **Met (automated/headless); visual appearance accepted** | `MOBUI-07` passes at `320`/`390`/`768` |
| **MAC120-05** | Responsive operation at `320`/`390`/`768` & clean desktop restore at `769`/`1440` | **Met (automated/headless); physical device pending** | `MOBUI-07`, `MOBUI-09` pass |
| **MAC120-06** | Complete EN / zh-Hant-HK parity (479 keys/locale) | **Met (automated/headless)** | `MOBUI-08`, `KI88-02`, `PR120-12` pass |
| **MAC120-07** | Shared DOM/state & calculation integrity (`HK$37,600.00` UAT001, `6/6` confirmed, blank/review/stale/error) | **Met (automated/headless)** | `MOBUI-06`, `AT01–18` pass |
| **MAC120-08** | Drawer accessibility (`inert`, dialog/modal, Escape/backdrop/Tab trap, focus restore) | **Met (automated/DOM only); screen-reader pending** | `MOBUI-02`, `MOBUI-08`; `MAUD120-04` worksheet semantics risk documented |
| **MAC120-09** | AUD120-02 / MAUD120-02 / MAUD120-03 shortcut reveal & mixed history preservation | **Met (automated/headless)** | `MOBUI-05`, `PRUI-14` pass |
| **MAC120-10** | Product Owner functional Manual UAT & physical/AT verification | **Pending** | Visual desktop & mobile UI/UX appearance accepted; functional Manual UAT, physical handheld testing, and screen-reader testing remain **Pending** |

### 10.3 Stage 9.8.5 Final Corrections (`MAUD120-01`–`MAUD120-04`)

| ID | Finding | Fix & Verification | Disposition |
|---|---|---|---|
| **MAUD120-01** | `MOBUI-09` `at768` assertion ended with `\|\| true`, making the check unconditionally true. | Updated `MOBUI-09` to await drawer motion, finish drawer animations after resize to `768`, and assert actual open-drawer state (`mobile-drawer-open`, visible backdrop, `aria-expanded="true"`, non-inert sidebar, `left`/`right` bounds). Verified in `MOBUI-09` (`tests/mobile-concept-a-ui.test.html`). | **Resolved** |
| **MAUD120-02** | `#official-references` `<details>` remained collapsed on shortcut activation; repeated clicks on same-hash shortcuts did not re-reveal/re-scroll; mobile sticky header clearance needed explicit safeguard. | Added `revealShortcutTarget()` and non-section click listener in `app.js` (opens `<details>`, defers scroll until drawer closes, ensures sticky header clearance `headerRect.bottom + 8` and desktop bottom visibility); bumped mobile `scroll-padding-top`/`scroll-margin-top` to `calc(68px + env(safe-area-inset-top, 0px))` in `styles.css`. Verified in `MOBUI-05` & `PRUI-14`. | **Resolved** |
| **MAUD120-03** | Mixed navigation history (`#salary` → `#official-references` → `#annual-leave` → Back → Forward) left `#annual-leave` active on Back to `#official-references`. | Added `replaceHistorySection()` in `app.js` scoped strictly to non-section fragment entries (avoiding Chromium `replaceState` rate-limiting during multi-width section loops) and restored `history.state?.sectionId` in `hashchange`. Verified in `MOBUI-05` (mobile) & `PRUI-14` (desktop). | **Resolved** |
| **MAUD120-04** | Mobile card-style `.payment-worksheet` applies `display: block`/`display: grid` on `<table>`/`<tr>`/`<td>`, hides `<thead>`, and injects `td::before` `data-label` text. On some screen readers, overriding native table CSS `display` values can remove or degrade table/row/column-header announcements and `::before` pseudo-element labels. | Documented as an open accessibility limitation without altering layout or claiming screen-reader compatibility. No broad accessibility refactor undertaken without Product Owner approval. | **Documented / Open Limitation** |

### 10.4 Stage 9.8.5 Targeted Automated Test Results

- `node tests/run-node-tests.mjs`: **488/488 passed** across 19 suites (exit 0; includes `KI88-02` & `PR120-12` at 479 keys/locale).
- `node --test tests/runner-protocol.test.mjs`: **9/9 passed** (exit 0).
- Targeted headless Chrome runs (timeout-safe `spawn` with `detached: true` and `server.closeAllConnections()`):
  - `tests/mobile-concept-a-ui.test.html`: **9/9 passed** (`MOBUI-01–09`, `0` runtime errors).
  - `tests/presentation-v1_2_ui.test.html`: **16/16 passed** (`PRUI-01–16`, `0` runtime errors).
  - `tests/acceptance-e2e.test.html`: **18/18 passed** (`AT01–18`, `0` runtime errors).
- `git diff --check`: exit 0.
- **Not run in Stage 9.8.5**: Full Chrome suite (`node tests/run-chrome-tests.mjs`) was not re-executed here (reserved for Release Readiness Review). Functional Manual UAT, physical-device testing, and screen-reader testing remain **Pending**.
