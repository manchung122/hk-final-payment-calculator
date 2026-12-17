# Changelog

All notable changes to FinalPay HK are documented in this file. Versions below `v1.0.0` are development milestones and not production payroll releases.

## [Unreleased] - 2026-12-17 (Stage 8.7.2 Accepted on `feature/i18n`)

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
