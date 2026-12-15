# Changelog

## Unreleased — Step 5.4.3

- Added DOM-decoupled plain-text summary formatter (`application/summary-formatter.js`) with `isCopyEligible()` and `formatPaymentSummary()`, reusing the Result Object without recalculating amounts and including version, Employment Summary, status, Gross/Subtotal qualification, leaf breakdown, display-only roll-ups, Warning IDs, `W005`, payment-deadline reminder and Reference Only Disclaimer.
- Added clipboard integration and revision-bound manual copy fallback (`ui/copy-summary.js`, `#copy-status`, `#manual-copy-container`), preferring `navigator.clipboard.writeText`, re-checking eligibility on every copy click, guarding against stale async clipboard completion, and writing zero data to `localStorage` or external servers.
- Wired `Copy Payment Summary` in `app.js` so input edits and Reset immediately revoke copy eligibility and clear manual copy text, while navigation preserves valid copy eligibility.

## Unreleased — Step 5.4.2

- Enabled `Reset Form` in `app.js` with confirmation when entered data or displayed results exist; cancelling Reset leaves all form data, verifications, `inputRevision` and results untouched.
- Added `renderInitialResultState()` in `ui/result-renderer.js`, `syncFormControls()` in `ui/form-controls.js`, `clearOtherPayments()` in `ui/other-payments.js` and `resetVerificationState()` in `ui/verification.js` to restore inputs, conditional fields, dynamic rows, all 15 checkboxes, all 7 Review Checks (`unsure`), Verification Progress (`0 of 6`) and clean initial results (retaining `W005` and disclaimer) without re-binding listeners.
- Guaranteed monotonic `inputRevision` progression across Reset so pre-reset results cannot be re-attached or rendered, and verified complete invalidation on verification, review and Other Payments row changes while keeping navigation non-invalidating.
- Kept `Copy Payment Summary` disabled pending Step 5.4.3.

## Unreleased — Step 5.4.1

- Enabled `Calculate Final Payment` in `app.js`, wiring `readFormData()` → `buildFinalPaymentResult()` → `ui/result-renderer.js` with the shared `inputRevision` tracker.
- Added `ui/result-renderer.js` to render one Result Object consistently across Payment Summary, Calculation Details, Final Payment Worksheet, Calculation Status and Review & Warnings using HKD two-decimal formatting and XSS-safe DOM APIs.
- Displayed independent statutory and contractual annual leave lines, individual Other Payments rows, display-only roll-ups without double counting, `W005` MPF scope notice, payment-deadline reminder and reference-only disclaimer while suppressing totals on Blocking or Technical Errors.
- Connected minimum stale-result protection so calculation-affecting edits immediately clear all rendered amounts to `Recalculation Required`, while navigation preserves valid results and stale `inputRevision` results are rejected.
- Kept `Reset Form` and `Copy Payment Summary` disabled pending Step 5.4.2.

## Unreleased — Step 5.3

- Added DOM-decoupled Final Payment Result Builder (`application/result-builder.js`) orchestrating Calculate-mode validation (`validateWorkspace`), Global Employment Gate and existing core calculation modules (`salary.js`, `notice.js`, `annual-leave.js`, `other-payments.js`, `money.js`).
- Implemented H04 aggregation controls: per-line statuses (`calculated`, `notApplicable`, `reviewRequired`, `error`), leaf-only cent summation without double-counting presentation roll-ups, Blocking Error suppression, All Not Applicable review, Gross vs Calculated Subtotal precedence, and F002 overpayment / employee PILON non-deduction safeguards.
- Separated `W005` MPF general scope notice (`notices[]`, informational) from unresolved Deduction Review (`W006`, `W008`) so `W005` never degrades `completed` results.
- Enforced `inputRevision` result binding with stale-revision rejection (`ERR_STALE_REVISION`) and explicit distinction between expected domain errors and unexpected technical errors (`ERR_TECHNICAL`).
- Kept Calculate, Reset, Copy Summary and full UI result rendering disabled pending the UI integration step.

## Unreleased — Step 5.2.4

- Connected Employment and Salary verification progress to actual application validation via `application/validation-coordinator.js`, completing H01 across all six sections.
- Enforced Product Owner Other Payments completeness policy separating individual row accuracy from section completeness (`W013`), preserving individually verified row subtotal eligibility while holding section confirmation until completeness is verified.
- Added explicit HR cross-module duplicate/overlap verification controls (`application/cross-module-validation.js`) for F001 vs F002 (`W015`), Accrued vs Pro-rata statutory annual leave (`W016`), and Other Payments vs core payment modules (`W017`).
- Centralized cross-section data dependency rules (M04) and the `inputRevision` result invalidation foundation in `application/data-dependencies.js`, ensuring navigation never triggers invalidation.
- Standardized canonical item IDs, review scopes and non-colliding warning IDs (`W009`–`W018`) for the future Result Builder while keeping Calculate, Reset and Copy Summary disabled.

## Unreleased — Step 5.2.3

- Added per-row Other Payments validation, exact input precision and separate row and list verification.
- Added a same-name and same-amount duplicate warning within Other Payments with explicit HR confirmation. Payment edits clear relevant evidence. No payment entries are modified automatically.
- Added separate entitlement, deduction and payment-release checklist validation, reusing employee-payable PILON evidence. Other Payments and checklist verification progress now follow validation results.

## Unreleased — Step 5.2.2

- Added PILON and independent statutory/contractual annual leave validation using the shared Entry and Calculate rules.
- Added HR verification for a no-notice basis and applicable notice-date, quantity and wage checks. Employee-payable PILON generates a deduction review issue.
- Accepted blank daily rates for known zero leave days, kept fractional days and high-precision rates, and connected notice and leave validation to verification progress. Result actions remain disabled.

## Unreleased — Step 5.2.1

- Added Employment and Salary entry and Calculate validation modes, Gregorian Calendar Days checks, and manual review for inconsistent payroll periods.
- Added a conditional Custom proration basis field and exact salary input precision checks. F002 retains its rounding order and now exposes a distinct overpayment review signal.
- Recorded approved result and PILON software policies for later integration. Calculate, Reset and Copy Summary remain disabled.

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

### Known Limitations
- Calculation engine integration is pending.
- Complete input validation is pending.
- Cross-module verification requires review.
- Calculate, Reset and Copy Summary are inactive.
- End-to-end testing is pending.
- Legal and professional review is incomplete.
- Not intended for production payroll processing.

## Unreleased — 2026-12-10

- Stage 1: confirmed requirement baseline v1.0 (scope, inputs, outputs, 45 business rules, MVP, 18 acceptance criteria).
- Stage 2.1: Git and VS Code CLI verified on macOS ARM64.
- Stage 2.2: project file structure verified (15 files; empty tests directory).
- Stage 2.3: local main branch, author identity and ignore rules configured; first commit `5da8dd1` (Initial project structure), clean working tree verified.
- Stage 2.4: prepared five Markdown documents; installation and documentation commit pending verification.
- Added explicit open legal review gates and clarified test fixtures and unresolved implementation details; no calculation code written.

## Project status

- Current development milestone: v0.0.10 (progress label, not a Git tag or software release).
- Target: v1.0.0.
- Completed software features: 0 / 15 Must Have.
- Pending: documentation verification, environment testing, calculation modules, UI, integration, testing and deployment.
- Known issues: legal section-level and professional review incomplete; unresolved policy/edge cases documented in Business Rules.
- Tests: development environment, folder structure and initial Git commit verified; no calculation tests run.
- Next: verify and commit documentation, then Stage 2.5 Environment Testing.

## [0.1.0] - 2026-12-10

### Added

- Basic HTML application structure.
- CSS styling with reusable colour variables.
- JavaScript environment test.
- Browser console verification.

### Development Standards

- Meaningful naming and consistent formatting.
- Separation of UI, validation and business logic.
- Independent and testable calculation modules.
- Simple and maintainable code.
- Code review before completing each feature.

### Testing

- HTML rendering: Passed.
- CSS rendering: Passed.
- JavaScript interaction: Passed.
- Browser integration: Passed.

### Known Limitations

- Payroll calculation modules are not implemented.
- Full legal and professional review remains pending.

## [0.2.0] - 2026-12-10

### Added

- Outstanding salary calculation (F001).
- Salary proration calculation (F002).
- Full-month and partial-month salary support.
- Validation for invalid salary inputs.
- Independent salary module unit tests.

### Fixed

- SAL-BUG-001: Incorrect overpayment detection
  caused by monetary precision differences.
- Duplicate salary test case SAL025.

### Testing

- Outstanding Salary: 8 tests passed.
- Salary Proration: 16 tests passed.
- Monetary Precision: 4 tests passed.
- Total: 28/28 tests passed.

### Known Limitations

- Shared monetary utility module is pending.
- Salary proration policy requires manual verification.
- Full legal and professional review is pending.
- Salary calculation is not yet integrated into the UI.

## [0.3.0] - 2026-12-10

### Added

- Payment in lieu of notice calculation (F003).
- Monthly, daily and weekly notice period support.
- Shared monetary utility module (money.js).
- Exact monetary multiplication and proration.
- Shared input validation module (validation.js).
- Shared test utility (test-utils.js).
- Duplicate test ID detection.

### Changed

- Centralised monetary calculation logic.
- Centralised input validation logic.
- Refactored salary and notice calculation modules.
- Centralised test execution and reporting.
- Adopted strict equality for numeric test results.

### Fixed

- Monetary rounding and floating-point precision issues.
- Incorrect salary overpayment detection.
- Unsafe monetary calculation results.
- Variable scope and duplicate declaration errors.

### Testing

- Salary Module: 29/29 passed.
- Notice Module: 19/19 passed.
- Money Module: 20/20 passed.
- Total: 68/68 passed.

### Known Limitations

- Outstanding salary monetary handling requires alignment.
- Fractional notice periods require manual review.
- Additional monetary utility tests are pending.
- Independent test utility testing is pending.
- Legal and professional review is incomplete.
- User interface integration is pending.

## [0.4.0] - 2026-12-11

### Added

- Unused annual leave payment calculation (F004).
- Accrued statutory annual leave support.
- Pro-rata statutory annual leave support.
- Additional contractual annual leave support.
- Fractional annual leave day support.
- Separate statutory and contractual payment breakdown.
- Exact multiplication by a sum of decimal values.

### Fixed

- Missing multiplyMoneyBySum export error.

### Testing

- Salary Module: 29/29 passed.
- Notice Module: 19/19 passed.
- Money Module: 20/20 passed.
- Annual Leave Module: 20/20 passed.
- Total: 88/88 passed.

### Known Limitations

- Annual leave entitlement must be verified manually.
- Average daily wages must be verified manually.
- Contractual leave payment rules require verification.
- Additional monetary boundary tests are pending.
- Legal and professional review is incomplete.
- User interface integration is pending.

## [0.5.0] - 2026-12-11

### Added

- Other payments calculation (F005).
- Multiple custom payment items.
- Individual payment descriptions and amounts.
- Item-level monetary rounding.
- Payment breakdown and total calculation.
- Payment input validation.

### Fixed

- Sparse array validation error.
- Missing payment items are no longer silently ignored.

### Testing

- Salary Module: 29/29 passed.
- Notice Module: 19/19 passed.
- Money Module: 20/20 passed.
- Annual Leave Module: 20/20 passed.
- Other Payments Module: 20/20 passed.
- Total: 108/108 passed across latest module tests.

### Known Limitations

- Other payment eligibility requires manual verification.
- Duplicate payments require manual verification.
- Outstanding salary monetary handling requires alignment.
- Additional monetary boundary tests are pending.
- Legal and professional review is incomplete.
- User interface integration is pending.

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
- Unified monetary handling across all six core
  calculation functions.

### Fixed

- Salary test syntax error.
- Missing monetary validation for outstanding salary.

### Testing

- Salary Module: 31/31 passed.
- Notice Module: 19/19 passed.
- Money Module: 20/20 passed.
- Annual Leave Module: 20/20 passed.
- Other Payments Module: 20/20 passed.
- Final Payment Module: 24/24 passed.
- Total: 134/134 passed across latest module tests.

### Milestone

- Completed initial development and unit testing
  of all six core business logic functions.

### Known Limitations

- User interface integration is pending.
- End-to-end integration testing is pending.
- Statutory entitlement eligibility requires verification.
- Additional utility and boundary tests are pending.
- Legal and professional review is incomplete.
- Not intended for production payroll processing.
