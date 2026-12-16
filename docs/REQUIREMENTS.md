# Requirements — baseline v1.0

Confirmed in Stage 1 on 2026-12-10. Target software release v1.0.0. This baseline is approved as a development scope, not a legal certification. See Business Rules for open legal/implementation questions.

## Scope
Hong Kong full-time monthly-paid employees (permanent, fixed-term, probationary); resignation, normal termination, contract expiry, probation termination. Exclude part-time, hourly/daily-paid, domestic helpers, ORSO, redundancy, summary dismissal, retirement and death in service from automatic full calculation. Normal termination or expiry may still attract SP/LSP; eligibility must be reviewed. No automatic MPF, deductions, net pay, SP/LSP, offsetting, end-of-year pay, IR56F/G or average wage/leave entitlement calculation. Verified other payments may be manually entered. No personal identifiers, storage or data transmission. English interface, HKD, local browser, HTML/CSS/JS. Desktop two columns; mobile stacked.

## Inputs
Date fields use date-only values; amounts HKD; all required fields conditional on applicability. Unanswered checks must not default to No.

| ID | Field | Type / requirement |
|---|---|---|
| E001 | Employment Start Date | Date, required |
| E002 | Employment End Date | Date, required; not necessarily last working day |
| E003 | Termination Reason | Four supported reasons, required |
| E004 | Probation Status | Dropdown, required |
| S001 | Monthly Basic Salary | Nonnegative amount, required |
| S002 | Final Payroll Month | Month, required |
| S003 | Salary Proration Method | Actual calendar days / fixed 30 / working days / custom; partial month only |
| S004 | Payable Days | Nonnegative number, partial month only |
| S005 | Proration Divisor | Positive number, partial month only |
| S006 | Salary Already Paid | Same-period basic salary already paid, gross basis |
| S007 | Previous Outstanding Wages | Verified prior-period unpaid gross wages |
| N001 | PILON Status | Not applicable / employer pays / employee pays; unknown requires review |
| N002 | Notice Given Date | Date, when notice given |
| N003 | Notice Period Unit | Months / days or weeks |
| N004 | Outstanding Notice Period | Verified whole months or normally payable days |
| N005 | Average Monthly Wages for PILON | Required when monthly calculation applicable |
| N006 | Average Daily Wages for PILON | Required when daily calculation applicable |
| A001 | Accrued Untaken Statutory AL | Verified nonnegative days |
| A002 | Pro-rata Statutory AL Payable | Verified nonnegative days |
| A003 | Average Daily Wages for AL | Required when statutory days payable |
| A004 | Additional Contractual AL Days | Verified nonnegative days |
| A005 | Contractual AL Daily Rate | Required when extra days payable |
| Other | Other Payments | Repeatable description and nonnegative verified amount |
| Check | SP / LSP / outstanding end-of-year pay / other uncalculated entitlements / deductions | Each Yes / No / Unsure |

Step 5.2.1 refines S001–S007 in the [validation contract](VALIDATION_CONTRACT.md). Calendar Days derives S005 from S002 when the divisor is left blank and checks any entered divisor. Other methods require the applicable divisor, and Custom also requires a basis and HR verification. Actual salary currency inputs accept at most two decimal places.

Step 5.2.2 refines N001–N006 and A001–A005. An employer-payable notice with no notice given requires HR confirmation of the calculation basis. Days and Weeks both take normally payable days and ADW. Statutory and contractual leave have separate entitlement and rate verification, and verified zero days do not require an unused daily rate.

Step 5.2.3 validates each Other Payments row and requires actual amounts with at most two decimal places. Matching descriptions and amounts require separate HR confirmation before the affected rows can qualify. Review Checklist answers are evaluated as entitlement, deduction or payment-release issues. Unanswered checks remain open.

Step 5.2.4 connects all six sections of Verification Progress to application validation, separates Other Payments individual-row accuracy from section completeness confirmation, adds explicit HR cross-module overlap confirmations (F001/F002, accrued/pro-rata statutory leave, Other Payments vs core modules), centralizes cross-section invalidation rules, and establishes the `inputRevision` foundation for future result invalidation. Calculate, Reset and Copy Summary remain disabled.

Step 5.3 introduces the pure application-layer Final Payment Result Builder (`application/result-builder.js`) with Calculate-mode validation, per-line calculation breakdown, H04 gross/subtotal/error aggregation controls, informational `W005` MPF notice separation, Global Employment Gate, and `inputRevision` stale-result protection. UI result rendering, Calculate, Reset and Copy Summary remain disabled until the next UI integration step.

Step 5.4.1 enables `#calculate-payment`, renders the unified Result Object across Payment Summary, Calculation Details, Final Payment Worksheet, Calculation Status and Review & Warnings via `ui/result-renderer.js` using safe DOM APIs, and clears stale rendered results immediately upon input changes while preserving results across navigation. Reset and Copy Summary remain disabled for Step 5.4.2.

Step 5.4.2 enables `#reset-form` with confirmation when data exists, restores all inputs, conditional fields, dynamic rows, verification checkboxes, Review Checks (`unsure`) and initial result display (retaining `W005` and reference-only disclaimer), monotonically increments `inputRevision` to reject pre-reset results, and returns to Employment. Copy Summary remains disabled for Step 5.4.3.

Step 5.4.3 enables `#copy-summary` for current eligible `completed` or `reviewRequired` results with a valid non-negative Gross or Subtotal amount via DOM-decoupled `application/summary-formatter.js` and `ui/copy-summary.js` (including manual copy fallback and async stale-revision protection, without external transmission or `localStorage` storage).

Step 6.1.2 tightens four payment-eligibility and date controls: every Other Payments row requires individual verification independent of section completeness (`S6-H01`, superseding Step 5.2.3 group-only row qualification), Calendar Days partial-month `payableDays` cannot exceed inclusive employed calendar days when payroll month matches termination month (`ERR004`, `S6-H02`), a notice date earlier than employment start date holds PILON in Entitlement Review (`S6-M02`), and unresolved Special Termination Circumstances (`W011`) conservatively hold all payment items with no Gross, Subtotal or Copy eligibility (`S6-M07`).

Step 6.1.3 adds exact decimal precision & underflow rejection (`S6-M01`), shared Entry & Calculate cent-overflow checks (`S6-M03`), Copy in-flight locking with timeout fallback (`S6-M04`, retaining native Clipboard non-cancellation as Residual Risk), and atomic Calculate error state integrity (`S6-M05`).

Step 6.1.4 surfaces verified Custom Proration Basis in Calculation Details and Final Payment Worksheet (`S6-L01`), standardizes informational Length of Service to inclusive calendar days via shared `modules/date-utils.js` (`S6-L02`), adds `YYYY-MM` format guidance for browsers without a native month picker (`S6-L03`), and reconciles all project documentation (`S6-L04`).

Stage 6.2.7 (Legal Review Remediation) refines the Global Employment Gate so that when only probation or continuous-contract status is `Unsure` (`W012`), independently verified `F001` and `F002` may form a `Calculated Subtotal` while `F003`/`F004` remain held and `Completed` is blocked (retaining full-hold behaviour for unverified employment and `W011`); adds pure date-only 12-month average wages reference period guidance (`modules/date-utils.js`) across input banners, Result Object, Calculation Details, Worksheet and Summary without fabricating missing/invalid periods or auto-computing AMW/ADW; delivers `F018` inline and expandable HR Guidance and `F019` static, offline-safe Official Reference Links; clarifies Other Payments supported-gross scope prohibition (no keyword inference) and unincluded End-of-Year Payment review wording; and records legal review findings in [LEGAL_REVIEW.md](LEGAL_REVIEW.md).

Stage 6.3.1 delivers `F021` (`Load Sample Data (UAT001)`) via an independent synthetic fixture module (`application/sample-data.js`) and DOM loader (`ui/sample-loader.js`). Loading requires confirmation when existing data or results are present, clears prior results/rows/Copy eligibility, synchronizes controls, validation and `inputRevision` without bypassing validation or injecting precomputed results (requiring explicit Calculate), displays a persistent Synthetic Sample Data marker across UI and Copy Summary (retained across edits until Reset), is blocked during Clipboard in-flight operations, and never alters blank form defaults or stores/transmits data.

Approved gap-analysis additions: Continuous Contract Status; Notice Given (Yes/No); Full/Partial Payroll Month; Salary Proration Verified; Average Wages Verified; Annual Leave Entitlements Verified; Tax Clearance Required; Special Termination Circumstances. Verification fields are independent, not assumed true. Continuous contract and other eligibility checks may be uncertain. Employee-payable PILON not deducted automatically. No name/HKID/employee ID required.

## Outputs
| ID | Field |
|---|---|
| O001 | Outstanding Salary (prior periods) |
| O002 | Outstanding Final Period Salary |
| O003 | Employer-payable PILON |
| O004 | Unused Annual Leave Payment |
| O005 | Other Payments |
| O006 | Gross Final Payment / Calculated Payment Subtotal |
| O007 | Calculation Status |
| O008–O014 | Start date, end date, length of service, reason, probation status, monthly salary, final payroll month |

Length of service display is informational, not a statutory eligibility determination. Every calculation displays input values, formula, substituted steps, result. Status: Completed (supported and verified inputs, no known missing gross entitlement), Review Required (unverified/unsupported or deduction issue), Error (invalid required inputs, no misleading total). Gross is before applicable deductions. Subtotal if gross entitlements incomplete or uncertain. Copy summary must include status, warnings and disclaimer.

## Features and priorities
Must: F001 Outstanding Salary; F002 Salary Proration; F003 PILON; F004 AL Pay; F005 Other Payments; F006 Gross/Subtotal; F007 Employment Information; F008 Conditional Inputs; F009 Validation; F010 Calculation Breakdown; F011 Eligibility Warnings; F012 Status; F013 Calculate/Recalculate; F014 Reset; F015 Copy Summary.

Should: F016 Responsive Design; F017 Expand/Collapse Details; F018 Tooltips; F019 Official Links; F020 Version Display.

Could: F021 Sample Data; F022 Dark Mode; F023 Copy Detailed Calculation; F024 Print-friendly Layout. No PDF/Excel export, batch processing or history in v1.

### Implementation & verification status (v1.0.0 Portfolio Release)

| Feature | Priority | Implementation | Automated tests | Stage 6 manual UAT / legal gate |
|---|---|---|---|---|
| F001–F014 | Must | Implemented | Passed (Node.js 361/361 & Chrome 508/508) | Stage 6.5 PO manual UAT passed (`UAT001`, `ERR001`, `W001` subtotal, Reset); legal review pending |
| F015 Copy Summary | Must | Implemented (with manual fallback) | Passed (simulated Clipboard API) | Real OS clipboard paste verified in Stage 6.5 PO UAT (`S6-M04` Residual Risk retained) |
| F016 Responsive Design | Should | Implemented (`styles.css` breakpoints + Stage 6.4 fixes) | Chrome 6-viewport audit (`90.0/100`) & `AT17–AT18` | Safari & narrowed window PO UAT done; physical handheld & screen-reader QA pending |
| F017 Expand/Collapse Details | Should | Implemented (`<details>` breakdown) | Verified in `calculate-rendering` | Verified in Stage 6.4 & Stage 6.5 PO UAT |
| F018 Tooltips / HR Guidance | Should | Implemented (Stage 6.2.7 inline help & expandable HR guidance across Sections 01–06) | Verified in `CR30` (non-interfering with amounts/revision) | PO UAT reported working; legal review pending |
| F019 Official Links | Should | Implemented (Stage 6.2.7 static, offline-safe 9 official Hong Kong links card) | Verified in `CR30` (static hrefs, `noopener noreferrer`, zero external auto-load) | PO UAT reported working |
| F020 Version Display | Should | Implemented (`v1.0.0 Portfolio Release` in header, footer & Copy Summary) | Verified in `summary-formatter` & `copy-summary` | Verified consistent across UI & docs |
| F021 Sample Data | Could | Implemented (Stage 6.3.1 reusable synthetic `UAT001` fixture, overwrite confirmation, persistent banner & Copy marker) | Verified in `SF22–SF23` & `SD01–SD10` | Stage 6.5 PO UAT passed |
| F022–F024 Dark Mode / Copy Detailed / Print Layout | Could | **Deferred** (formally deferred beyond v1.0.0 portfolio release) | Not applicable | See [RELEASE_READINESS.md](RELEASE_READINESS.md) |

## Acceptance criteria
| ID | Expected behaviour |
|---|---|
| AC001 | Four supported termination reasons |
| AC002 | Correct full/partial-month salary under verified policy |
| AC003 | Paid amounts handled without double counting |
| AC004 | Month and day/week PILON per verified inputs; partial-month notice manual review |
| AC005 | Statutory and additional contractual AL separated |
| AC006 | Add/remove other payment rows |
| AC007 | Total equals sum of displayed rounded items |
| AC008 | Formula and substituted values displayed |
| AC009 | Invalid inputs do not generate misleading total |
| AC010 | Unverified/unsupported entitlement triggers warning |
| AC011 | No automatic employee-payable PILON deduction |
| AC012 | Correct gross/subtotal label |
| AC013 | Monetary rounding policy applied |
| AC014 | Reset all inputs and results |
| AC015 | Copy result with relevant warnings |
| AC016 | Edited input invalidates old result until recalculated |
| AC017 | No employee-data transmission to external servers |
| AC018 | Unanswered eligibility checks never assumed No |

## Flow and architecture
Enter employment → salary → notice → leave → other payments → eligibility checks → validate → calculate modules → display status/results → review/copy/reset. Errors suppress totals and return to input. Layered architecture: presentation (`index.html`, `styles.css`), application entry (`app.js`), UI layer (`ui/`), DOM-decoupled validation/orchestration/formatting (`application/`), independent calculation, monetary & date-only utilities (`modules/`), and manifest-verified automated regression suites & runners (`tests/`).
