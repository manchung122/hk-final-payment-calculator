# i18n Item-Level Translation Inventory — Stage 8.2.2

> **Branch**: `feature/i18n` (baseline `v1.0.0` at `96b6b45`)
> **Audit Method**: Programmatic line-numbered extraction and verification across all **29** application source files (`index.html`, `app.js`, `ui/*.js` [7], `application/*.js` [12], `modules/*.js` [8]). Zero application source files modified in Stage 8.2.2.
> **Sample Data Rule**: Synthetic user-entered payment descriptions (`"Commission"`, `"Bonus"` in `application/sample-data.js`) are intentionally **excluded** from translation and kept unchanged as synthetic user-entered values.
> **Historical Inventory Notice**: Sections 1–6 preserve the Stage 8.2.2 audit record (472 string occurrences, 409 proposed keys) as historical evidence. The proposed key names in the item-level table are historical proposals, not the implemented key schema. The authoritative implemented dictionaries are `i18n/en-hk.js` and `i18n/zh-hant-hk.js`, which currently contain **474 keys per locale** with full key and `{placeholder}` parity (see Sections 7 and 8).

## 1. Reconciled Headline Statistics

| Metric | Verified Count |
|---|---:|
| Total application source files audited | **29** |
| Source files containing translatable strings | **24** |
| Source files containing no translatable strings | **5** |
| Total user-facing string occurrences (item-level rows below) | **472** |
| Reused / consolidated duplicate occurrences (equivalent meaning, context & params) | **63** |
| Unique proposed translation keys | **409** |
| Distinct shared keys used in ≥ 2 locations | **30** |

## 2. Reconciled Inventory Counts by File (All 29 Source Files)

| Source File | Total Occurrences | First-Defined Unique Keys | Reused / Shared Occurrences | Non-Translatable Strings Excluded |
|---|---:|---:|---:|---|
| `index.html` | 237 | 190 | 47 | DOM `id`/`value` enums, CSS classes, brand name `FinalPay HK`, `—` placeholders, static `href` URLs (evaluated separately under `I18N-AC15`). |
| `app.js` | 7 | 6 | 1 | `console.log(...)` startup diagnostic, section IDs. |
| `ui/copy-summary.js` | 8 | 7 | 1 | Internal reason codes (`copyInFlight`, `staleRevision`), `ClipboardTimeoutError` name. |
| `ui/form-controls.js` | 0 | 0 | 0 | `console.log(...)`, developer guards (`Field not found`, `Container not found`). |
| `ui/input-reader.js` | 0 | 0 | 0 | Developer guard (`Field not found`). |
| `ui/other-payments.js` | 2 | 2 | 0 | `console.log(...)`, CSS selectors. |
| `ui/result-renderer.js` | 58 | 49 | 9 | CSS status classes, canonical line IDs, currency code `HKD`, `—`. |
| `ui/sample-loader.js` | 0 | 0 | 0 | DOM field IDs only. |
| `ui/verification.js` | 4 | 4 | 0 | `console.log(...)`, `data-section-status` enum values. |
| `application/annual-leave-validation.js` | 3 | 3 | 0 | Canonical codes (`W003`, `W004`, `ERR003`), field IDs. |
| `application/cross-module-validation.js` | 3 | 3 | 0 | Codes (`W015–W017`), `reason` keys. |
| `application/data-dependencies.js` | 0 | 0 | 0 | Developer guard (`Initial revision must be...`), field ID arrays. |
| `application/input-validation.js` | 19 | 19 | 0 | Codes (`ERR001`, `ERR004`, `W009`, `W011`, `W012`, `W018`), `reason` keys. |
| `application/notice-validation.js` | 11 | 11 | 0 | Codes (`ERR001`, `ERR003`, `W003`, `W006`), `reason` keys. |
| `application/other-payments-validation.js` | 9 | 9 | 0 | Codes (`W013`, `W014`, `ERR003`), `reason` keys. |
| `application/result-builder.js` | 38 | 38 | 0 | Canonical `itemId`/`group`/`status`/`scope`/`errorCategory`, codes (`W005`, `ERR003`, `ERR_STALE_REVISION`, `ERR_TECHNICAL`). |
| `application/review-validation.js` | 9 | 9 | 0 | Codes (`W001`, `W002`, `W007`, `W008`, `W010`, `W011`), scope keys. |
| `application/sample-data.js` | 1 | 1 | 0 | `caseId: "UAT001"`; synthetic user-entered values `"Commission"` and `"Bonus"` kept unchanged. |
| `application/summary-formatter.js` | 17 | 17 | 0 | Formatting dividers (`====`), reuses status/label keys from `ui/result-renderer.js`. |
| `application/validation-coordinator.js` | 0 | 0 | 0 | Canonical item ID map only. |
| `application/validation-helpers.js` | 8 | 8 | 0 | Developer guard (`Unsupported validation mode.`), codes (`ERR001–ERR004`). |
| `modules/annual-leave.js` | 1 | 1 | 0 | Internal field-name labels passed to `validateNonNegativeNumber`. |
| `modules/date-utils.js` | 24 | 22 | 2 | ISO date regexes, enum `status`/`reason` keys. |
| `modules/final-payment.js` | 1 | 1 | 0 | Internal `TypeError` guards. |
| `modules/money.js` | 3 | 3 | 0 | Internal `Invalid cents amount.` and `Multipliers must be...` guards. |
| `modules/notice.js` | 3 | 2 | 1 | Internal field-name labels. |
| `modules/other-payments.js` | 1 | 1 | 0 | Internal `TypeError` guards. |
| `modules/salary.js` | 3 | 1 | 2 | Internal `Payroll period must be specified.` `TypeError` guard. |
| `modules/validation.js` | 2 | 2 | 0 | Defensive helper guards mapped only if ever surfaced. |
| **Total (29 files)** | **472** | **409** | **63** | **100% reconciled with Section 5 item table** |

## 3. Reconciled Inventory Counts by Category

| Category | Total Occurrences | First-Defined Unique Keys | Reused / Shared Occurrences | Files |
|---|---:|---:|---:|---|
| Accessibility & Attributes | 8 | 8 | 0 | `index.html`, `ui/verification.js` |
| Static HTML UI | 163 | 122 | 41 | `index.html`, `app.js`, `ui/copy-summary.js` |
| HR Guidance & Inline Help | 31 | 31 | 0 | `index.html` |
| Verification & Review Controls | 17 | 17 | 0 | `index.html`, `ui/verification.js` |
| Average Wages & Service Guidance | 27 | 25 | 2 | `index.html`, `application/summary-formatter.js`, `modules/date-utils.js` |
| Result Status, Formulas & Worksheet | 105 | 89 | 16 | `index.html`, `ui/result-renderer.js`, `application/result-builder.js`, `application/summary-formatter.js` |
| Disclaimers & Scope Notices | 18 | 17 | 1 | `index.html`, `app.js`, `ui/result-renderer.js`, `application/result-builder.js`, `application/summary-formatter.js` |
| Official Reference Links | 10 | 10 | 0 | `index.html` |
| Dialogs, Sample Data & Clipboard | 16 | 16 | 0 | `app.js`, `ui/copy-summary.js`, `ui/other-payments.js`, `application/summary-formatter.js`, `application/sample-data.js` |
| Validation Errors & Reviews | 62 | 62 | 0 | `application/validation-helpers.js`, `application/input-validation.js`, `application/notice-validation.js`, `application/annual-leave-validation.js`, `application/other-payments-validation.js`, `application/review-validation.js`, `application/cross-module-validation.js` |
| Domain Errors (modules/ & aggregation) | 15 | 12 | 3 | `application/result-builder.js`, `modules/salary.js`, `modules/money.js`, `modules/other-payments.js`, `modules/notice.js`, `modules/annual-leave.js`, `modules/final-payment.js`, `modules/validation.js` |
| **Total** | **472** | **409** | **63** | **24 files with strings** |

## 4. Shared Translation Keys (Consolidated Duplicates)

Only messages with **equivalent meaning, context, and interpolation parameters** are consolidated (30 shared keys accounting for 63 reused occurrences):

| Shared Key | Occurrences | Locations (`file:line`) |
|---|---:|---|
| `app.version` | 3 | `index.html:19`, `app.js:54`, `ui/copy-summary.js:151` |
| `employment.startDate` | 2 | `index.html:67`, `index.html:726` |
| `employment.terminationDate` | 2 | `index.html:72`, `index.html:729` |
| `employment.terminationReason` | 2 | `index.html:77`, `index.html:735` |
| `option.resignation` | 2 | `index.html:80`, `ui/result-renderer.js:13` |
| `option.termination_by_employer` | 2 | `index.html:81`, `ui/result-renderer.js:14` |
| `option.contract_expiry` | 2 | `index.html:82`, `ui/result-renderer.js:15` |
| `option.probation_termination` | 2 | `index.html:83`, `ui/result-renderer.js:16` |
| `option.other_special_circumstances` | 2 | `index.html:86`, `ui/result-renderer.js:17` |
| `employment.probationStatus` | 2 | `index.html:91`, `index.html:738` |
| `common.choice.selectStatus` | 3 | `index.html:93`, `index.html:108`, `index.html:293` |
| `option.under_probation` | 2 | `index.html:94`, `ui/result-renderer.js:21` |
| `option.not_under_probation` | 2 | `index.html:95`, `ui/result-renderer.js:22` |
| `common.choice.unsure` | 12 | `index.html:96`, `index.html:111`, `index.html:286`, `index.html:296`, `index.html:604`, `index.html:618`, `index.html:632`, `index.html:646`, `index.html:657`, `index.html:671`, `index.html:685`, `ui/result-renderer.js:23` |
| `common.choice.yes` | 10 | `index.html:109`, `index.html:294`, `index.html:605`, `index.html:619`, `index.html:633`, `index.html:647`, `index.html:658`, `index.html:672`, `index.html:686`, `ui/result-renderer.js:87` |
| `common.choice.no` | 9 | `index.html:110`, `index.html:295`, `index.html:606`, `index.html:620`, `index.html:634`, `index.html:648`, `index.html:659`, `index.html:673`, `index.html:687` |
| `salary.finalPayrollMonth` | 2 | `index.html:153`, `index.html:744` |
| `reference.pilon.confirmPayingParty` | 2 | `index.html:270`, `modules/date-utils.js:215` |
| `field.average_daily_wages_hkd` | 2 | `index.html:356`, `index.html:436` |
| `reference.leave.invalidTerminationDate` | 2 | `index.html:399`, `modules/date-utils.js:339` |
| `payment.statutoryLeave` | 3 | `index.html:408`, `index.html:858`, `index.html:905` |
| `payment.otherPayments` | 2 | `index.html:512`, `index.html:920` |
| `status.awaitingCalculation` | 2 | `index.html:749`, `index.html:846` |
| `disclaimer.reference_only_gross_amounts_before_applic` | 2 | `index.html:818`, `index.html:879` |
| `status.pending` | 7 | `index.html:850`, `index.html:853`, `index.html:856`, `index.html:859`, `index.html:862`, `index.html:865`, `index.html:868` |
| `payment.contractualLeave` | 2 | `index.html:861`, `index.html:910` |
| `payment.annualLeaveRollup` | 2 | `index.html:864`, `index.html:915` |
| `validation.salary.divisorZero` | 2 | `application/input-validation.js:284`, `modules/salary.js:49` |
| `validation.salary.payableDaysExceedDivisor` | 2 | `application/input-validation.js:296`, `modules/salary.js:53` |
| `validation.notice.monthsZero` | 2 | `application/notice-validation.js:86`, `modules/notice.js:30` |

## 5. Complete Item-Level Translation Inventory

All **472** verified user-facing string occurrences across the **24** files containing translatable text:

| # | Source (`file:line`) | Original English Text | Proposed Key | Category | Static/Dynamic | Params | Sensitivity | Risk |
|---:|---|---|---|---|---|---|---|---|
| 1 | `index.html:6` | FinalPay HK \| Final Payment Calculator | `app.finalpay_hk_final_payment_calculator` | Accessibility & Attributes | Static | `none` | Low | Low (textContent) |
| 2 | `index.html:19` | v1.0.0 Portfolio Release | `app.version` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 3 | `index.html:24` | Workspace 01. Employment | `html.a.workspace_01_employment` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 4 | `index.html:25` | Workspace | `html.h2.workspace` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 5 | `index.html:27` | Workspace navigation | `a11y.workspace_navigation` | Accessibility & Attributes | Static | `none` | Low | Low (attribute setter) |
| 6 | `index.html:29` | 02. Salary | `html.a.02_salary` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 7 | `index.html:30` | 03. PILON | `html.a.03_pilon` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 8 | `index.html:31` | 04. Annual Leave | `html.a.04_annual_leave` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 9 | `index.html:32` | 05. Other Payments | `html.a.05_other_payments` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 10 | `index.html:33` | 06. Review Checks | `html.a.06_review_checks` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 11 | `index.html:34` | 07. Final Summary | `html.a.07_final_summary` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 12 | `index.html:62` | Employment Information | `html.h2.employment_information` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 13 | `index.html:63` | Enter the employee's employment details. | `html.text.enter_the_employee_s_employment_details` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 14 | `index.html:67` | Employment Start Date | `employment.startDate` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 15 | `index.html:72` | Termination Date | `employment.terminationDate` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 16 | `index.html:77` | Termination Reason | `employment.terminationReason` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 17 | `index.html:79` | Select reason | `option.select_reason` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 18 | `index.html:80` | Resignation | `option.resignation` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 19 | `index.html:81` | Termination by Employer | `option.termination_by_employer` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 20 | `index.html:82` | Contract Expiry | `option.contract_expiry` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 21 | `index.html:83` | Probation Termination | `option.probation_termination` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 22 | `index.html:86` | Other / Special Circumstances | `option.other_special_circumstances` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 23 | `index.html:91` | Probation Status | `employment.probationStatus` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 24 | `index.html:93` | Select status | `common.choice.selectStatus` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 25 | `index.html:94` | Under Probation | `option.under_probation` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 26 | `index.html:95` | Not Under Probation | `option.not_under_probation` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 27 | `index.html:96` | Unsure | `common.choice.unsure` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 28 | `index.html:98` | Verify probation terms and statutory/contractual notice rules (e.g. first month vs subsequent months of pro... | `help.verify_probation_terms_and_statutory_contr` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 29 | `index.html:104` | Continuous Contract Status | `field.continuous_contract_status` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 30 | `index.html:108` | Select status | `common.choice.selectStatus` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 31 | `index.html:109` | Yes | `common.choice.yes` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 32 | `index.html:110` | No | `common.choice.no` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 33 | `index.html:111` | Unsure | `common.choice.unsure` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 34 | `index.html:113` | From 18 Jan 2026: revised "468" threshold (17 hrs/week or 68 hrs across 4 consecutive weeks). Pre-18 Jan 20... | `help.from_18_jan_2026_revised_468_threshold_17_` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 35 | `index.html:120` | HR Guidance: Continuous Contract & Probation Rules (Informational Only) | `guidance.summary.hr_guidance_continuous_contract_probation_` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 36 | `index.html:123` | Probation & Notice Period Conditions: Under Cap. 57, termination within the first month of probation genera... | `guidance.item.probation_notice_period_conditions_under_c` | HR Guidance & Inline Help | Static | `none` | High | Medium (preserve statutory accuracy without innerHTML) |
| 37 | `index.html:124` | This app does not automatically determine statutory eligibility. If Probation or Continuous Contract status... | `html.li.this_app_does_not_automatically_determine_` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 38 | `index.html:128` | Employment information verified | `verify.employment_information_verified` | Verification & Review Controls | Static | `none` | High | Medium (preserve checkbox input node when updating text) |
| 39 | `index.html:136` | Salary Information | `html.h2.salary_information` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 40 | `index.html:137` | Enter the verified payroll information. | `html.text.enter_the_verified_payroll_information` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 41 | `index.html:141` | Monthly Basic Salary (HKD) | `field.monthly_basic_salary_hkd` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 42 | `index.html:153` | Final Payroll Month | `salary.finalPayrollMonth` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 43 | `index.html:157` | YYYY-MM | `salary.finalPayrollMonth.placeholder` | Accessibility & Attributes | Static | `none` | Low | Low (attribute setter) |
| 44 | `index.html:161` | Format: YYYY-MM (e.g. 2026-12) for browsers without a native month picker. | `help.format_yyyy_mm_e_g_2026_12_for_browsers_wi` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 45 | `index.html:167` | Payroll Period | `field.payroll_period` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 46 | `index.html:169` | Select period | `option.select_period` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 47 | `index.html:170` | Full Month | `option.full_month` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 48 | `index.html:171` | Partial Month | `option.partial_month` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 49 | `index.html:176` | Salary Proration Method | `field.salary_proration_method` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 50 | `index.html:178` | Select method | `option.select_method` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 51 | `index.html:179` | Calendar Days | `option.calendar_days` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 52 | `index.html:180` | Fixed 30 Days | `option.fixed_30_days` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 53 | `index.html:181` | Working Days | `option.working_days` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 54 | `index.html:182` | Custom Method | `option.custom_method` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 55 | `index.html:187` | Payable Days | `field.payable_days` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 56 | `index.html:192` | Proration Divisor | `field.proration_divisor` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 57 | `index.html:200` | Calendar Days uses the selected payroll month when left blank. | `help.calendar_days_uses_the_selected_payroll_mo` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 58 | `index.html:206` | Custom Calculation Basis | `field.custom_calculation_basis` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 59 | `index.html:211` | Salary Already Paid for This Period (HKD) | `field.salary_already_paid_for_this_period_hkd` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 60 | `index.html:223` | Previous Outstanding Wages (HKD) | `field.previous_outstanding_wages_hkd` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 61 | `index.html:233` | Prior wage periods only (exclude final-period salary). Verify any statutory interest on overdue wages separ... | `help.prior_wage_periods_only_exclude_final_peri` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 62 | `index.html:240` | HR Guidance: Salary Proration, Minimum Wage, Paid Leave & Overdue Wage Interest | `guidance.summary.hr_guidance_salary_proration_minimum_wage_` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 63 | `index.html:242` | Salary Proration Policy & Paid Leave: Hong Kong Cap. 57 does not mandate a single proration divisor. Confir... | `guidance.item.salary_proration_policy_paid_leave_hong_ko` | HR Guidance & Inline Help | Static | `none` | High | Medium (preserve statutory accuracy without innerHTML) |
| 64 | `index.html:243` | Overdue Wages Interest: If prior wages were paid past the statutory due date (generally within 7 days after... | `guidance.item.overdue_wages_interest_if_prior_wages_were` | HR Guidance & Inline Help | Static | `none` | High | Medium (preserve statutory accuracy without innerHTML) |
| 65 | `index.html:247` | Proration basis verified, including company policy for Fixed 30 or applicable counts for Working Days | `verify.proration_basis_verified_including_company` | Verification & Review Controls | Static | `none` | High | Medium (preserve checkbox input node when updating text) |
| 66 | `index.html:253` | Salary amounts and payment records verified | `verify.salary_amounts_and_payment_records_verifie` | Verification & Review Controls | Static | `none` | High | Medium (preserve checkbox input node when updating text) |
| 67 | `index.html:258` | Confirmed previous outstanding wages (F001) do not include final-period basic salary (F002) | `verify.confirmed_previous_outstanding_wages_f001_` | Verification & Review Controls | Static | `none` | High | Medium (preserve checkbox input node when updating text) |
| 68 | `index.html:267` | Payment in Lieu of Notice | `html.h2.payment_in_lieu_of_notice` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 69 | `index.html:268` | Enter the applicable notice information. | `html.text.enter_the_applicable_notice_information` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 70 | `index.html:270` | Confirm paying party before determining the PILON average wages reference period. | `reference.pilon.confirmPayingParty` | Average Wages & Service Guidance | Static | `none` | High | Low (textContent) |
| 71 | `index.html:280` | Paying Party | `field.paying_party` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 72 | `index.html:282` | Select paying party | `option.select_paying_party` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 73 | `index.html:283` | Not Applicable | `option.not_applicable` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 74 | `index.html:284` | Employer | `option.employer` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 75 | `index.html:285` | Employee | `option.employee` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 76 | `index.html:286` | Unsure | `common.choice.unsure` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 77 | `index.html:291` | Notice Given | `field.notice_given` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 78 | `index.html:293` | Select status | `common.choice.selectStatus` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 79 | `index.html:294` | Yes | `common.choice.yes` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 80 | `index.html:295` | No | `common.choice.no` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 81 | `index.html:296` | Unsure | `common.choice.unsure` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 82 | `index.html:301` | Notice Date | `field.notice_date` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 83 | `index.html:306` | Notice Period Unit | `field.notice_period_unit` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 84 | `index.html:308` | Select unit | `option.select_unit` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 85 | `index.html:309` | Months | `option.months` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 86 | `index.html:310` | Days | `option.days` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 87 | `index.html:311` | Weeks | `option.weeks` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 88 | `index.html:316` | Outstanding Notice Months | `field.outstanding_notice_months` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 89 | `index.html:328` | Normally Payable Days | `field.normally_payable_days` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 90 | `index.html:338` | Normally payable days are not necessarily equal to working days (check whether rest days or statutory holid... | `help.normally_payable_days_are_not_necessarily_` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 91 | `index.html:344` | Average Monthly Wages (HKD) | `field.average_monthly_wages_hkd` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 92 | `index.html:356` | Average Daily Wages (HKD) | `field.average_daily_wages_hkd` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 93 | `index.html:369` | HR Guidance: Statutory Wages Definition, Disregarding Provisions & Reference Period | `guidance.summary.hr_guidance_statutory_wages_definition_dis` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 94 | `index.html:371` | Statutory Wages & Disregarding Provisions (Cap. 57): Statutory wages for 12-month average wages (AMW/ADW) c... | `guidance.item.statutory_wages_disregarding_provisions_ca` | HR Guidance & Inline Help | Static | `none` | High | Medium (preserve statutory accuracy without innerHTML) |
| 95 | `index.html:372` | Reference Date & Period: Use Notice Given Date when notice was given, or Termination Date when no notice wa... | `guidance.item.reference_date_period_use_notice_given_dat` | HR Guidance & Inline Help | Static | `none` | High | Medium (preserve statutory accuracy without innerHTML) |
| 96 | `index.html:373` | Normally Payable Days vs Working Days: For day/week notice units, count days on which wages would normally ... | `guidance.item.normally_payable_days_vs_working_days_for_` | HR Guidance & Inline Help | Static | `none` | High | Medium (preserve statutory accuracy without innerHTML) |
| 97 | `index.html:374` | This app never automatically computes AMW/ADW from payroll history; HR must enter independently verified fi... | `html.li.this_app_never_automatically_computes_amw_` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 98 | `index.html:378` | Notice entitlement and paying party verified | `verify.notice_entitlement_and_paying_party_verifi` | Verification & Review Controls | Static | `none` | High | Medium (preserve checkbox input node when updating text) |
| 99 | `index.html:383` | HR verified the applicable calculation basis when no notice was given | `verify.hr_verified_the_applicable_calculation_bas` | Verification & Review Controls | Static | `none` | High | Medium (preserve checkbox input node when updating text) |
| 100 | `index.html:388` | Applicable average wages verified | `verify.applicable_average_wages_verified` | Verification & Review Controls | Static | `none` | High | Medium (preserve checkbox input node when updating text) |
| 101 | `index.html:396` | Annual Leave Payment | `html.h2.annual_leave_payment` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 102 | `index.html:397` | Enter verified unused annual leave entitlements. | `html.text.enter_verified_unused_annual_leave_entitle` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 103 | `index.html:399` | Enter a valid Termination Date to display the Statutory Annual Leave reference period (BR021). Verify manua... | `reference.leave.invalidTerminationDate` | Average Wages & Service Guidance | Static | `none` | High | Low (textContent) |
| 104 | `index.html:408` | Statutory Annual Leave | `payment.statutoryLeave` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 105 | `index.html:412` | Accrued Untaken Days | `field.accrued_untaken_days` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 106 | `index.html:424` | Pro-rata Days Payable | `field.pro_rata_days_payable` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 107 | `index.html:436` | Average Daily Wages (HKD) | `field.average_daily_wages_hkd` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 108 | `index.html:447` | Statutory annual leave entitlement and days verified | `verify.statutory_annual_leave_entitlement_and_day` | Verification & Review Controls | Static | `none` | High | Medium (preserve checkbox input node when updating text) |
| 109 | `index.html:451` | Applicable average daily wages verified | `verify.applicable_average_daily_wages_verified` | Verification & Review Controls | Static | `none` | High | Medium (preserve checkbox input node when updating text) |
| 110 | `index.html:455` | Confirmed accrued and pro-rata statutory annual leave days do not overlap | `verify.confirmed_accrued_and_pro_rata_statutory_a` | Verification & Review Controls | Static | `none` | High | Medium (preserve checkbox input node when updating text) |
| 111 | `index.html:463` | Additional Contractual Annual Leave | `html.legend.additional_contractual_annual_leave` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 112 | `index.html:467` | Additional Leave Days Payable | `field.additional_leave_days_payable` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 113 | `index.html:479` | Contractual Daily Rate (HKD) | `field.contractual_daily_rate_hkd` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 114 | `index.html:490` | Additional contractual annual leave entitlement and days verified | `verify.additional_contractual_annual_leave_entitl` | Verification & Review Controls | Static | `none` | High | Medium (preserve checkbox input node when updating text) |
| 115 | `index.html:494` | Applicable contractual daily rate verified | `verify.applicable_contractual_daily_rate_verified` | Verification & Review Controls | Static | `none` | High | Medium (preserve checkbox input node when updating text) |
| 116 | `index.html:501` | HR Guidance: Statutory Annual Leave, Pro-rata Rules, Common Leave Year & Days Handling | `guidance.summary.hr_guidance_statutory_annual_leave_pro_rat` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 117 | `index.html:503` | Statutory Annual Leave & Pro-rata Entitlement: Verify continuous contract status and service length. Pro-ra... | `guidance.item.statutory_annual_leave_pro_rata_entitlemen` | HR Guidance & Inline Help | Static | `none` | High | Medium (preserve statutory accuracy without innerHTML) |
| 118 | `index.html:504` | Common Leave Year & Fractional Days: If the employer elects a Common Leave Year, verify the transitional pr... | `guidance.item.common_leave_year_fractional_days_if_the_e` | HR Guidance & Inline Help | Static | `none` | High | Medium (preserve statutory accuracy without innerHTML) |
| 119 | `index.html:505` | Average Daily Wages (ADW): Statutory annual leave uses the Employment Termination Date as the reference dat... | `guidance.item.average_daily_wages_adw_statutory_annual_l` | HR Guidance & Inline Help | Static | `none` | High | Medium (preserve statutory accuracy without innerHTML) |
| 120 | `index.html:512` | Other Payments | `payment.otherPayments` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 121 | `index.html:513` | Add other verified gross payments within supported scope without duplication (e.g. verified commission, all... | `html.text.add_other_verified_gross_payments_within_s` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 122 | `index.html:518` | Out-of-Scope Prohibition: Do not enter Severance Payment (SP), Long Service Payment (LSP), MPF offsetting a... | `otherPayments.scopeWarning.out_of_scope_prohibition_do_not_enter_seve` | HR Guidance & Inline Help | Static | `none` | High | Medium (preserve Out-of-Scope prohibition meaning) |
| 123 | `index.html:531` | Payment Description | `field.payment_description` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 124 | `index.html:536` | Amount (HKD) | `field.amount_hkd` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 125 | `index.html:546` | Remove | `action.remove` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 126 | `index.html:548` | This payment is within supported gross scope and independently verified (not SP/LSP, MPF offsetting, a dedu... | `verify.this_payment_is_within_supported_gross_sco` | Verification & Review Controls | Static | `none` | High | Medium (preserve checkbox input node when updating text) |
| 127 | `index.html:557` | + Add Payment | `action.add_payment` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 128 | `index.html:561` | All applicable supported gross other payments have been declared (excluding SP/LSP, MPF offsetting, deducti... | `verify.all_applicable_supported_gross_other_payme` | Verification & Review Controls | Static | `none` | High | Medium (preserve checkbox input node when updating text) |
| 129 | `index.html:568` | Confirmed other payments do not duplicate amounts calculated in core payment modules | `verify.confirmed_other_payments_do_not_duplicate_` | Verification & Review Controls | Static | `none` | High | Medium (preserve checkbox input node when updating text) |
| 130 | `index.html:583` | HR checked the matching rows and confirmed they are separate payments | `verify.hr_checked_the_matching_rows_and_confirmed` | Verification & Review Controls | Static | `none` | High | Medium (preserve checkbox input node when updating text) |
| 131 | `index.html:591` | Review Checklist | `html.h2.review_checklist` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 132 | `index.html:593` | Review additional entitlements and obligations before completing the calculation. | `html.text.review_additional_entitlements_and_obligat` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 133 | `index.html:600` | Severance Payment (SP) requires review | `field.severance_payment_sp_requires_review` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 134 | `index.html:604` | Unsure | `common.choice.unsure` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 135 | `index.html:605` | Yes | `common.choice.yes` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 136 | `index.html:606` | No | `common.choice.no` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 137 | `index.html:608` | Out of calculation scope (W001). Do not enter SP under Other Payments. | `help.out_of_calculation_scope_w001_do_not_enter` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 138 | `index.html:614` | Long Service Payment (LSP) requires review | `field.long_service_payment_lsp_requires_review` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 139 | `index.html:618` | Unsure | `common.choice.unsure` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 140 | `index.html:619` | Yes | `common.choice.yes` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 141 | `index.html:620` | No | `common.choice.no` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 142 | `index.html:622` | Out of calculation scope (W002). Do not enter LSP under Other Payments. | `help.out_of_calculation_scope_w002_do_not_enter` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 143 | `index.html:628` | Any unincluded End-of-Year Payment entitlement still requires review? | `field.any_unincluded_end_of_year_payment_entitle` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 144 | `index.html:632` | Unsure | `common.choice.unsure` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 145 | `index.html:633` | Yes | `common.choice.yes` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 146 | `index.html:634` | No | `common.choice.no` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 147 | `index.html:636` | Select No if none is due, or if the verified End-of-Year Payment has already been included in Other Payment... | `help.select_no_if_none_is_due_or_if_the_verifie` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 148 | `index.html:642` | Any other unincluded entitlements still require review? | `field.any_other_unincluded_entitlements_still_re` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 149 | `index.html:646` | Unsure | `common.choice.unsure` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 150 | `index.html:647` | Yes | `common.choice.yes` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 151 | `index.html:648` | No | `common.choice.no` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 152 | `index.html:653` | Deductions / MPF / Recoveries require review | `field.deductions_mpf_recoveries_require_review` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 153 | `index.html:657` | Unsure | `common.choice.unsure` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 154 | `index.html:658` | Yes | `common.choice.yes` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 155 | `index.html:659` | No | `common.choice.no` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 156 | `index.html:661` | Gross amounts only (W008). Do not enter deductions or employee-payable PILON under Other Payments. | `help.gross_amounts_only_w008_do_not_enter_deduc` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 157 | `index.html:667` | Tax Clearance / IR56G Required | `field.tax_clearance_ir56g_required` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 158 | `index.html:671` | Unsure | `common.choice.unsure` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 159 | `index.html:672` | Yes | `common.choice.yes` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 160 | `index.html:673` | No | `common.choice.no` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 161 | `index.html:675` | Payment Release Review (W010): applies when an employee leaves Hong Kong permanently or for a substantial p... | `help.payment_release_review_w010_applies_when_a` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 162 | `index.html:681` | Special Termination Circumstances | `field.special_termination_circumstances` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 163 | `index.html:685` | Unsure | `common.choice.unsure` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 164 | `index.html:686` | Yes | `common.choice.yes` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 165 | `index.html:687` | No | `common.choice.no` | Static HTML UI | Static | `none` | Medium | Low (keep value attr invariant) |
| 166 | `index.html:689` | E.g. summary dismissal, maternity/sick-leave/work-injury protection, or disputed terms. Conservatively hold... | `help.e_g_summary_dismissal_maternity_sick_leave` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 167 | `index.html:696` | HR Guidance: SP/LSP (2025-05-01 Transition), MPF Relevant Income, 7-Day Deadline & IRD Tax Obligations | `guidance.summary.hr_guidance_sp_lsp_2025_05_01_transition_m` | HR Guidance & Inline Help | Static | `none` | Medium | Low (textContent) |
| 168 | `index.html:698` | SP/LSP Eligibility & 1 May 2025 Abolition of MPF Offsetting: SP generally applies on redundancy/lay-off wit... | `guidance.item.sp_lsp_eligibility_1_may_2025_abolition_of` | HR Guidance & Inline Help | Static | `none` | High | Medium (preserve statutory accuracy without innerHTML) |
| 169 | `index.html:699` | MPF Relevant Income vs Gross Final Payment (W005): MPF "Relevant Income" (Cap. 485) is not identical to Gro... | `guidance.item.mpf_relevant_income_vs_gross_final_payment` | HR Guidance & Inline Help | Static | `none` | High | Medium (preserve statutory accuracy without innerHTML) |
| 170 | `index.html:700` | 7-Day Payment Deadline & Exceptions: Under Cap. 57, termination payments are generally due as soon as pract... | `guidance.item.7_day_payment_deadline_exceptions_under_ca` | HR Guidance & Inline Help | Static | `none` | High | Medium (preserve statutory accuracy without innerHTML) |
| 171 | `index.html:701` | IRD Tax Obligations (IR56F, IR56G, Withholding & Letter of Release): File IR56F at least 1 month before ces... | `guidance.item.ird_tax_obligations_ir56f_ir56g_withholdin` | HR Guidance & Inline Help | Static | `none` | High | Medium (preserve statutory accuracy without innerHTML) |
| 172 | `index.html:707` | Calculate Final Payment | `action.calculate_final_payment` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 173 | `index.html:711` | Load Sample Data (UAT001) | `action.load_sample_data_uat001` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 174 | `index.html:715` | Reset Form | `action.reset_form` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 175 | `index.html:721` | Final Payment Worksheet | `html.h2.final_payment_worksheet` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 176 | `index.html:723` | Employment Summary | `html.h3.employment_summary` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 177 | `index.html:726` | Employment Start Date | `employment.startDate` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 178 | `index.html:729` | Termination Date | `employment.terminationDate` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 179 | `index.html:732` | Length of Service | `summary.lengthOfService` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 180 | `index.html:735` | Termination Reason | `employment.terminationReason` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 181 | `index.html:738` | Probation Status | `employment.probationStatus` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 182 | `index.html:741` | Monthly Basic Salary | `salary.monthlyBasicSalaryShort` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 183 | `index.html:744` | Final Payroll Month | `salary.finalPayrollMonth` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 184 | `index.html:748` | Payment Breakdown | `html.h3.payment_breakdown` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 185 | `index.html:749` | Awaiting Calculation | `status.awaitingCalculation` | Result Status, Formulas & Worksheet | Static | `none` | Low | Low (textContent) |
| 186 | `index.html:750` | Scroll horizontally to view all worksheet columns → | `worksheet.scrollHint.scroll_horizontally_to_view_all_worksheet_` | Accessibility & Attributes | Static | `none` | Low | Low (textContent) |
| 187 | `index.html:758` | Final payment breakdown table | `a11y.final_payment_breakdown_table` | Accessibility & Attributes | Static | `none` | Low | Low (attribute setter) |
| 188 | `index.html:761` | Payment Item | `html.th.payment_item` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 189 | `index.html:764` | Status | `html.th.status` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 190 | `index.html:765` | Calculation / Formula | `html.th.calculation_formula` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 191 | `index.html:766` | Amount (HKD) | `html.th.amount_hkd` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 192 | `index.html:811` | Total | `worksheet.total` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 193 | `index.html:818` | Reference only — gross amounts before applicable deductions. Verify statutory entitlements, MPF obligations... | `disclaimer.reference_only_gross_amounts_before_applic` | Disclaimers & Scope Notices | Static | `none` | High | Medium (preserve legal disclaimer meaning) |
| 194 | `index.html:824` | Copy Payment Summary | `action.copy_payment_summary` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 195 | `index.html:831` | Manual copy fallback (bound to current calculation revision): | `field.manual_copy_fallback_bound_to_current_calc` | Static HTML UI | Static | `none` | Medium | Low (preserve nested input if present) |
| 196 | `index.html:840` | Payment Summary Not Calculated — Awaiting Calculation Outstanding Salary Pending Salary Proration Pending P... | `html.a.payment_summary_not_calculated_awaiting_ca` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 197 | `index.html:842` | Payment Summary | `html.h2.payment_summary` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 198 | `index.html:844` | Not Calculated | `html.text.not_calculated` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 199 | `index.html:846` | Awaiting Calculation | `status.awaitingCalculation` | Result Status, Formulas & Worksheet | Static | `none` | Low | Low (textContent) |
| 200 | `index.html:849` | Outstanding Salary | `html.dt.outstanding_salary` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 201 | `index.html:850` | Pending | `status.pending` | Result Status, Formulas & Worksheet | Static | `none` | Low | Low (textContent) |
| 202 | `index.html:852` | Salary Proration | `html.dt.salary_proration` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 203 | `index.html:853` | Pending | `status.pending` | Result Status, Formulas & Worksheet | Static | `none` | Low | Low (textContent) |
| 204 | `index.html:855` | Payment in Lieu of Notice | `html.dt.payment_in_lieu_of_notice` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 205 | `index.html:856` | Pending | `status.pending` | Result Status, Formulas & Worksheet | Static | `none` | Low | Low (textContent) |
| 206 | `index.html:858` | Statutory Annual Leave | `payment.statutoryLeave` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 207 | `index.html:859` | Pending | `status.pending` | Result Status, Formulas & Worksheet | Static | `none` | Low | Low (textContent) |
| 208 | `index.html:861` | Contractual Annual Leave | `payment.contractualLeave` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 209 | `index.html:862` | Pending | `status.pending` | Result Status, Formulas & Worksheet | Static | `none` | Low | Low (textContent) |
| 210 | `index.html:864` | Annual Leave (Roll-up) | `payment.annualLeaveRollup` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 211 | `index.html:865` | Pending | `status.pending` | Result Status, Formulas & Worksheet | Static | `none` | Low | Low (textContent) |
| 212 | `index.html:867` | Other Payments (Roll-up) | `payment.otherPaymentsRollup` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 213 | `index.html:868` | Pending | `status.pending` | Result Status, Formulas & Worksheet | Static | `none` | Low | Low (textContent) |
| 214 | `index.html:873` | Review & Warnings | `html.h2.review_warnings` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 215 | `index.html:876` | Calculation has not been completed. | `warnings.notCompleted` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 216 | `index.html:879` | Reference only — gross amounts before applicable deductions. Net final payment is not calculated; verify pa... | `disclaimer.reference_only_gross_amounts_before_applic` | Disclaimers & Scope Notices | Static | `none` | High | Medium (preserve legal disclaimer meaning) |
| 217 | `index.html:887` | Calculation Details | `html.h2.calculation_details` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 218 | `index.html:890` | Prior Wages | `payment.priorWages` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 219 | `index.html:895` | Final Salary | `payment.finalSalary` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 220 | `index.html:900` | Employer PILON | `payment.employerPilon` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 221 | `index.html:905` | Statutory Annual Leave | `payment.statutoryLeave` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 222 | `index.html:910` | Contractual Annual Leave | `payment.contractualLeave` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 223 | `index.html:915` | Annual Leave (Roll-up) | `payment.annualLeaveRollup` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 224 | `index.html:920` | Other Payments | `payment.otherPayments` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 225 | `index.html:926` | Official Reference Links | `html.h2.official_reference_links` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 226 | `index.html:927` | Static external links only — no data is transmitted, no external scripts or tracking are loaded, and all ca... | `links.note.static_external_links_only_no_data_is_tran` | Official Reference Links | Static | `none` | Medium | Low (textContent) |
| 227 | `index.html:933` | Hong Kong Official Guidance (Labour Dept, MPFA, IRD) | `links.summary.hong_kong_official_guidance_labour_dept_mp` | Official Reference Links | Static | `none` | Low | Low (textContent) |
| 228 | `index.html:945` | Labour Department — Wages & Payment of Wages (Cap. 57 FAQ) | `links.official.labour_department_wages_payment_of_wages_c` | Official Reference Links | Static | `none` | Medium | Medium (verify official TC URLs before changing href) |
| 229 | `index.html:954` | Labour Department — Rest Days, Holidays & Annual Leave (Cap. 57 FAQ) | `links.official.labour_department_rest_days_holidays_annua` | Official Reference Links | Static | `none` | Medium | Medium (verify official TC URLs before changing href) |
| 230 | `index.html:963` | Labour Department — 12-Month Average Wages Reference Calculator | `links.official.labour_department_12_month_average_wages_r` | Official Reference Links | Static | `none` | Medium | Medium (verify official TC URLs before changing href) |
| 231 | `index.html:972` | Labour Department — Termination of Employment & PILON (Cap. 57 FAQ) | `links.official.labour_department_termination_of_employmen` | Official Reference Links | Static | `none` | Medium | Medium (verify official TC URLs before changing href) |
| 232 | `index.html:981` | Labour Department — Statutory Employment Entitlements Reference Calculator | `links.official.labour_department_statutory_employment_ent` | Official Reference Links | Static | `none` | Medium | Medium (verify official TC URLs before changing href) |
| 233 | `index.html:990` | Labour Department — Abolition of MPF Offsetting Arrangement (SP/LSP Transition) | `links.official.labour_department_abolition_of_mpf_offsett` | Official Reference Links | Static | `none` | Medium | Medium (verify official TC URLs before changing href) |
| 234 | `index.html:999` | MPFA — Mandatory Contributions & Relevant Income for Employees | `links.official.mpfa_mandatory_contributions_relevant_inco` | Official Reference Links | Static | `none` | Medium | Medium (verify official TC URLs before changing href) |
| 235 | `index.html:1008` | IRD — Employer's Tax Obligations (IR56F / IR56G / Letter of Release) | `links.official.ird_employer_s_tax_obligations_ir56f_ir56g` | Official Reference Links | Static | `none` | Medium | Medium (verify official TC URLs before changing href) |
| 236 | `index.html:1024` | FinalPay HK — v1.0.0 Portfolio Release | `html.text.finalpay_hk_v1_0_0_portfolio_release` | Static HTML UI | Static | `none` | Low | Low (textContent) |
| 237 | `index.html:1025` | Educational and portfolio demonstration only. Not a production payroll system. | `disclaimer.educational_and_portfolio_demonstration_on` | Disclaimers & Scope Notices | Static | `none` | High | Medium (preserve legal disclaimer meaning) |
| 238 | `app.js:54` | v1.0.0 Portfolio Release | `app.version` | Static HTML UI | Dynamic | `none` | Low | Low (fallback label) |
| 239 | `app.js:129` | Synthetic Sample Data ({caseId} — modified): Fictional employee data for demonstration and testing only. Us... | `sample.banner.modified` | Dialogs, Sample Data & Clipboard | Dynamic | `{caseId}` | Medium | Low (re-render on locale switch) |
| 240 | `app.js:130` | Synthetic Sample Data ({caseId}): Fictional employee data for demonstration and testing only. Use Reset For... | `sample.banner.loaded` | Dialogs, Sample Data & Clipboard | Dynamic | `{caseId}` | Medium | Low (re-render on locale switch) |
| 241 | `app.js:226` | Calculation failed unexpectedly. No payment total is shown. | `error.technical.calculationFailed` | Disclaimers & Scope Notices | Dynamic | `none` | High | Medium (fallback when non-Error thrown) |
| 242 | `app.js:239` | Load synthetic sample data (UAT001) and overwrite existing form inputs, verifications and calculation results? | `dialog.confirmLoadSample` | Dialogs, Sample Data & Clipboard | Dynamic | `none` | Medium | Low (window.confirm) |
| 243 | `app.js:265` | Reset the form and clear all entered data, verifications and calculation results? | `dialog.confirmReset` | Dialogs, Sample Data & Clipboard | Dynamic | `none` | Medium | Low (window.confirm) |
| 244 | `app.js:334` | Synthetic Sample Data ({caseId} — modified) — fictional employee data for demonstration and testing only; n... | `sample.notice.modified` | Dialogs, Sample Data & Clipboard | Dynamic | `{caseId}` | Medium | Low (used in Copy Summary & warnings) |
| 245 | `ui/copy-summary.js:151` | v1.0.0 Portfolio Release | `app.version` | Static HTML UI | Dynamic | `none` | Low | Low (default param) |
| 246 | `ui/copy-summary.js:173` | Cannot copy summary: no current eligible calculation result. | `copy.status.ineligible` | Dialogs, Sample Data & Clipboard | Dynamic | `none` | Medium | Low (textContent) |
| 247 | `ui/copy-summary.js:192` | Copying payment summary… Form actions are temporarily paused. | `copy.status.inFlight` | Dialogs, Sample Data & Clipboard | Dynamic | `none` | Medium | Low (copyInFlight feedback) |
| 248 | `ui/copy-summary.js:207` | Payment summary copied to clipboard. | `copy.status.copied` | Dialogs, Sample Data & Clipboard | Dynamic | `none` | Low | Low (textContent) |
| 249 | `ui/copy-summary.js:220` | Clipboard request timed out. Form actions have been restored. Copy manually below (an in-flight browser cli... | `copy.status.timeout` | Dialogs, Sample Data & Clipboard | Dynamic | `none` | High | Medium (S6-M04 Residual Risk wording) |
| 250 | `ui/copy-summary.js:244` | Clipboard permission denied. Copy the summary manually from the box below. | `copy.status.denied` | Dialogs, Sample Data & Clipboard | Dynamic | `none` | Low | Low (textContent) |
| 251 | `ui/copy-summary.js:245` | Clipboard copy failed. Copy the summary manually from the box below. | `copy.status.failed` | Dialogs, Sample Data & Clipboard | Dynamic | `none` | Low | Low (textContent) |
| 252 | `ui/copy-summary.js:277` | Clipboard API is unavailable. Select and copy the summary manually from the box below. | `copy.status.unavailable` | Dialogs, Sample Data & Clipboard | Dynamic | `none` | Low | Low (textContent) |
| 253 | `ui/other-payments.js:19` | HR confirmed separate payments for matching rows {rows}. | `otherPayments.duplicate.confirmed` | Dialogs, Sample Data & Clipboard | Dynamic | `{rows}` | High | Low (textContent) |
| 254 | `ui/other-payments.js:20` | Possible duplicate payments in rows {rows}. HR confirmation required. | `otherPayments.duplicate.pending` | Dialogs, Sample Data & Clipboard | Dynamic | `{rows}` | High | Low (textContent) |
| 255 | `ui/verification.js:114` | Section confirmed | `nav.tooltip.confirmed` | Accessibility & Attributes | Dynamic | `none` | Low | Low (title attr) |
| 256 | `ui/verification.js:116` | Section has validation errors | `nav.tooltip.error` | Accessibility & Attributes | Dynamic | `none` | Medium | Low (title attr) |
| 257 | `ui/verification.js:117` | Section requires input or verification | `nav.tooltip.review` | Accessibility & Attributes | Dynamic | `none` | Medium | Low (title attr) |
| 258 | `ui/verification.js:135` | {confirmed} of {total} sections confirmed | `progress.sectionsConfirmed` | Verification & Review Controls | Dynamic | `{confirmed}, {total}` | Medium | Low (re-render on locale switch) |
| 259 | `ui/result-renderer.js:13` | Resignation | `option.resignation` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (shared map) |
| 260 | `ui/result-renderer.js:14` | Termination by Employer | `option.termination_by_employer` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (shared map) |
| 261 | `ui/result-renderer.js:15` | Contract Expiry | `option.contract_expiry` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (shared map) |
| 262 | `ui/result-renderer.js:16` | Probation Termination | `option.probation_termination` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (shared map) |
| 263 | `ui/result-renderer.js:17` | Other / Special Circumstances | `option.other_special_circumstances` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (shared map) |
| 264 | `ui/result-renderer.js:21` | Under Probation | `option.under_probation` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (shared map) |
| 265 | `ui/result-renderer.js:22` | Not Under Probation | `option.not_under_probation` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (shared map) |
| 266 | `ui/result-renderer.js:23` | Unsure | `common.choice.unsure` | Result Status, Formulas & Worksheet | Dynamic | `none` | Low | Low (shared key) |
| 267 | `ui/result-renderer.js:27` | Calculated | `status.calculated` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (shared key) |
| 268 | `ui/result-renderer.js:28` | Not Applicable | `status.notApplicable` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (distinct from zero) |
| 269 | `ui/result-renderer.js:29` | Review Required | `status.reviewRequired` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (shared key) |
| 270 | `ui/result-renderer.js:30` | Error | `status.error` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (shared key) |
| 271 | `ui/result-renderer.js:34` | Completed | `status.completed` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (shared key) |
| 272 | `ui/result-renderer.js:48` | Previous outstanding wages | `inputLabel.previousOutstandingWages` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (detail/worksheet) |
| 273 | `ui/result-renderer.js:49` | Monthly basic salary | `inputLabel.monthlyBasicSalary` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (detail/worksheet) |
| 274 | `ui/result-renderer.js:50` | Full month | `inputLabel.isFullMonth` | Result Status, Formulas & Worksheet | Dynamic | `none` | Low | Low (detail/worksheet) |
| 275 | `ui/result-renderer.js:51` | Proration method | `inputLabel.prorationMethod` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (detail/worksheet) |
| 276 | `ui/result-renderer.js:52` | Custom calculation basis | `inputLabel.prorationBasis` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (user text stays verbatim) |
| 277 | `ui/result-renderer.js:53` | Payable days | `inputLabel.payableDays` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (detail/worksheet) |
| 278 | `ui/result-renderer.js:54` | Proration divisor | `inputLabel.prorationDivisor` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (detail/worksheet) |
| 279 | `ui/result-renderer.js:55` | Salary already paid | `inputLabel.salaryAlreadyPaid` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (detail/worksheet) |
| 280 | `ui/result-renderer.js:56` | Notice period unit | `inputLabel.noticePeriodUnit` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (detail/worksheet) |
| 281 | `ui/result-renderer.js:57` | Outstanding notice period | `inputLabel.outstandingNoticePeriod` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (detail/worksheet) |
| 282 | `ui/result-renderer.js:58` | Average wages | `inputLabel.averageWages` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (detail/worksheet) |
| 283 | `ui/result-renderer.js:59` | Accrued statutory days | `inputLabel.accruedStatutoryDays` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (detail/worksheet) |
| 284 | `ui/result-renderer.js:60` | Pro-rata statutory days | `inputLabel.proRataStatutoryDays` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (detail/worksheet) |
| 285 | `ui/result-renderer.js:61` | Statutory daily rate | `inputLabel.statutoryDailyRate` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (detail/worksheet) |
| 286 | `ui/result-renderer.js:62` | Contractual leave days | `inputLabel.contractualLeaveDays` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (detail/worksheet) |
| 287 | `ui/result-renderer.js:63` | Contractual daily rate | `inputLabel.contractualDailyRate` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (detail/worksheet) |
| 288 | `ui/result-renderer.js:64` | Description | `inputLabel.description` | Result Status, Formulas & Worksheet | Dynamic | `none` | Low | Low (detail/worksheet) |
| 289 | `ui/result-renderer.js:65` | Amount | `inputLabel.amount` | Result Status, Formulas & Worksheet | Dynamic | `none` | Low | Low (detail/worksheet) |
| 290 | `ui/result-renderer.js:84` | Not required / blank | `detail.notRequiredBlank` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (blank vs zero distinction) |
| 291 | `ui/result-renderer.js:87` | Yes / No (boolean input display) | `common.choice.yes` | Result Status, Formulas & Worksheet | Dynamic | `none` | Low | Low (shared key) |
| 292 | `ui/result-renderer.js:130` | Error (—) | `summary.lineError` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (suppresses amount) |
| 293 | `ui/result-renderer.js:132` | Review Required (—) | `summary.lineReview` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (suppresses amount) |
| 294 | `ui/result-renderer.js:158` | Formula: {formula} | `detail.formulaPrefix` | Result Status, Formulas & Worksheet | Dynamic | `{formula}` | Medium | Low (textContent) |
| 295 | `ui/result-renderer.js:165` | Inputs: {inputs} | `detail.inputsPrefix` | Result Status, Formulas & Worksheet | Dynamic | `{inputs}` | Medium | Low (textContent) |
| 296 | `ui/result-renderer.js:170` | Steps: {steps} | `detail.stepsPrefix` | Result Status, Formulas & Worksheet | Dynamic | `{steps}` | Medium | Low (textContent) |
| 297 | `ui/result-renderer.js:175` | Confirmed not applicable. | `detail.confirmedNotApplicable` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (fallback reason) |
| 298 | `ui/result-renderer.js:240` | Pending review or correction. | `detail.pendingReviewOrCorrection` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (fallback cell) |
| 299 | `ui/result-renderer.js:263` | Deduction Review | `scope.deduction` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (scope badge) |
| 300 | `ui/result-renderer.js:265` | Payment Release Review | `scope.paymentRelease` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (scope badge) |
| 301 | `ui/result-renderer.js:267` | Info | `scope.informational` | Result Status, Formulas & Worksheet | Dynamic | `none` | Low | Low (scope badge) |
| 302 | `ui/result-renderer.js:268` | Entitlement Review | `scope.entitlement` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (scope badge) |
| 303 | `ui/result-renderer.js:334` | Not Calculated | `status.notCalculated` | Result Status, Formulas & Worksheet | Dynamic | `none` | Low | Low (initial state) |
| 304 | `ui/result-renderer.js:420` | Inputs changed since last calculation. Click Calculate Final Payment to recalculate. | `stale.inputsChanged` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (stale-result protection) |
| 305 | `ui/result-renderer.js:429` | Recalculation Required | `status.recalculationRequired` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (stale-result protection) |
| 306 | `ui/result-renderer.js:488` | Reference only. Verify statutory entitlements, MPF obligations and payment deadlines independently. | `disclaimer.staleReferenceOnly` | Disclaimers & Scope Notices | Dynamic | `none` | High | Low (disclaimer) |
| 307 | `ui/result-renderer.js:499` | An unexpected error occurred during calculation. No payment total is shown. | `error.technical.unexpected` | Disclaimers & Scope Notices | Dynamic | `none` | High | Low (suppresses total) |
| 308 | `ui/result-renderer.js:505` | Calculation Blocked (Error) | `status.calculationBlocked` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (suppresses total) |
| 309 | `ui/result-renderer.js:547` | Total Suppressed (Error) | `worksheet.totalSuppressed` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (suppresses total) |
| 310 | `ui/result-renderer.js:574` | Result rejected because inputs changed. Click Calculate Final Payment to recalculate. | `stale.resultRejected` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (revision guard) |
| 311 | `ui/result-renderer.js:599` | No Calculable Amount | `status.noCalculableAmount` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (distinct from zero) |
| 312 | `ui/result-renderer.js:629` | — (Suppressed) | `summary.rollupSuppressed` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (error state) |
| 313 | `ui/result-renderer.js:632` |  (Display roll-up) | `summary.displayRollupSuffix` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (anti-double-count cue) |
| 314 | `ui/result-renderer.js:633` |  (Partial roll-up) | `summary.partialRollupSuffix` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (anti-double-count cue) |
| 315 | `ui/result-renderer.js:686` | Display roll-up (not counted again in total): {amount} | `detail.displayRollupNote` | Result Status, Formulas & Worksheet | Dynamic | `{amount}` | Medium | Low (anti-double-count cue) |
| 316 | `ui/result-renderer.js:664` | Not available. | `detail.notAvailable` | Result Status, Formulas & Worksheet | Dynamic | `none` | Low | Low (fallback) |
| 317 | `application/validation-helpers.js:60` | Date has not been provided. | `validation.dateRequired` | Validation Errors & Reviews | Dynamic | `none` | Medium | Low (ERR002) |
| 318 | `application/validation-helpers.js:62` | Invalid date. | `validation.invalidDate` | Validation Errors & Reviews | Dynamic | `none` | Medium | Low (ERR001) |
| 319 | `application/validation-helpers.js:71` | Selection is required. | `validation.selectionRequired` | Validation Errors & Reviews | Dynamic | `none` | Medium | Low (ERR002) |
| 320 | `application/validation-helpers.js:73` | Unsupported selection. | `validation.unsupportedSelection` | Validation Errors & Reviews | Dynamic | `none` | Medium | Low (error) |
| 321 | `application/validation-helpers.js:82` | Value has not been provided. | `validation.valueRequired` | Validation Errors & Reviews | Dynamic | `none` | Medium | Low (ERR002) |
| 322 | `application/validation-helpers.js:84` | Value must be a non-negative number. | `validation.nonNegativeNumber` | Validation Errors & Reviews | Dynamic | `none` | Medium | Low (ERR003/ERR004) |
| 323 | `application/validation-helpers.js:92` | Entered value exceeds the exact numeric precision supported by the calculator. | `validation.exactPrecisionExceeded` | Validation Errors & Reviews | Dynamic | `none` | High | Low (S6-M01) |
| 324 | `application/validation-helpers.js:121` | Enter an amount within the supported range with at most two decimal places. | `validation.currencyTwoDecimals` | Validation Errors & Reviews | Dynamic | `none` | High | Low (ERR003) |
| 325 | `application/input-validation.js:79` | Termination date cannot precede employment start date. | `validation.employment.terminationBeforeStart` | Validation Errors & Reviews | Dynamic | `none` | High | Low (ERR001) |
| 326 | `application/input-validation.js:102` | Special termination circumstances require manual review. | `validation.employment.specialCircumstances` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W011) |
| 327 | `application/input-validation.js:125` | Probation status requires verification. | `validation.employment.probationUnsure` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W012) |
| 328 | `application/input-validation.js:135` | Continuous contract status requires verification. | `validation.employment.continuousContractUnsure` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W012) |
| 329 | `application/input-validation.js:145` | Employment information has not been verified. | `validation.employment.unverified` | Validation Errors & Reviews | Dynamic | `none` | High | Low (review) |
| 330 | `application/input-validation.js:184` | Final payroll month is required. | `validation.salary.payrollMonthRequired` | Validation Errors & Reviews | Dynamic | `none` | Medium | Low (ERR002) |
| 331 | `application/input-validation.js:191` | Invalid payroll month. Use YYYY-MM format (e.g. 2026-12). | `validation.salary.invalidPayrollMonth` | Validation Errors & Reviews | Dynamic | `none` | Medium | Low (S6-L03) |
| 332 | `application/input-validation.js:201` | Payroll month differs from termination month. | `validation.salary.payrollMonthMismatch` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W018) |
| 333 | `application/input-validation.js:224` | Employment dates do not cover the selected full payroll month. Manual review required. | `validation.salary.fullMonthDateMismatch` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W018) |
| 334 | `application/input-validation.js:235` | Salary information has not been verified. | `validation.salary.unverified` | Validation Errors & Reviews | Dynamic | `none` | High | Low (review) |
| 335 | `application/input-validation.js:284` | Proration divisor must be greater than zero. | `validation.salary.divisorZero` | Validation Errors & Reviews | Dynamic | `none` | High | Low (shared with modules/salary.js) |
| 336 | `application/input-validation.js:296` | Payable days cannot exceed the divisor. | `validation.salary.payableDaysExceedDivisor` | Validation Errors & Reviews | Dynamic | `none` | High | Low (shared with modules/salary.js) |
| 337 | `application/input-validation.js:310` | Fixed 30 Days requires a divisor of 30. | `validation.salary.fixed30Divisor` | Validation Errors & Reviews | Dynamic | `none` | High | Low (ERR004) |
| 338 | `application/input-validation.js:325` | Calendar Days requires a divisor of {calendarDays} for the selected payroll month. | `validation.salary.calendarDivisor` | Validation Errors & Reviews | Dynamic | `{calendarDays}` | High | Low (ERR004) |
| 339 | `application/input-validation.js:352` | Payable days cannot exceed the {employedDays} employed calendar day(s) in {payrollMonth}. | `validation.salary.employedDaysCap` | Validation Errors & Reviews | Dynamic | `{employedDays}, {payrollMonth}` | High | Low (S6-H02 ERR004) |
| 340 | `application/input-validation.js:361` | Custom calculation basis is required. | `validation.salary.customBasisRequired` | Validation Errors & Reviews | Dynamic | `none` | Medium | Low (ERR002) |
| 341 | `application/input-validation.js:363` | Invalid custom calculation basis. | `validation.salary.invalidCustomBasis` | Validation Errors & Reviews | Dynamic | `none` | Medium | Low (error) |
| 342 | `application/input-validation.js:372` | Verify the proration method and its basis, including company policy for Fixed 30 or HR-confirmed counts for... | `validation.salary.prorationUnverified` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W009) |
| 343 | `application/input-validation.js:409` | Combined salary amounts exceed the supported calculation range. | `validation.salary.combinedOverflow` | Validation Errors & Reviews | Dynamic | `none` | High | Low (S6-M03 ERR003) |
| 344 | `application/notice-validation.js:17` | Confirm whether payment in lieu of notice applies. | `validation.notice.confirmApplies` | Validation Errors & Reviews | Dynamic | `none` | High | Low (review) |
| 345 | `application/notice-validation.js:26` | Verify the notice entitlement and paying party. | `validation.notice.unverified` | Validation Errors & Reviews | Dynamic | `none` | High | Low (review) |
| 346 | `application/notice-validation.js:31` | Employee-payable notice requires deduction review. No automatic deduction is made. | `validation.notice.employeePayable` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W006) |
| 347 | `application/notice-validation.js:45` | Notice date cannot be after the termination date. | `validation.notice.dateAfterTermination` | Validation Errors & Reviews | Dynamic | `none` | High | Low (ERR001) |
| 348 | `application/notice-validation.js:50` | Notice date is before employment start date. Manual entitlement review required. | `validation.notice.dateBeforeStart` | Validation Errors & Reviews | Dynamic | `none` | High | Low (S6-M02) |
| 349 | `application/notice-validation.js:55` | HR must verify the applicable calculation basis when no notice was given. | `validation.notice.noNoticeBasisUnverified` | Validation Errors & Reviews | Dynamic | `none` | High | Low (BR014 gate) |
| 350 | `application/notice-validation.js:57` | Confirm whether notice was given. | `validation.notice.confirmNoticeGiven` | Validation Errors & Reviews | Dynamic | `none` | High | Low (review) |
| 351 | `application/notice-validation.js:86` | Outstanding notice months must be greater than zero. | `validation.notice.monthsZero` | Validation Errors & Reviews | Dynamic | `none` | High | Low (shared with modules/notice.js) |
| 352 | `application/notice-validation.js:89` | Fractional or unsupported notice quantities require manual review. | `validation.notice.unsupportedQuantity` | Validation Errors & Reviews | Dynamic | `none` | High | Low (BR017) |
| 353 | `application/notice-validation.js:110` | Verify the applicable average wages for the positive notice quantity. | `validation.notice.zeroWagesForPositiveQty` | Validation Errors & Reviews | Dynamic | `none` | High | Low (review) |
| 354 | `application/notice-validation.js:113` | Verify the applicable average wages. | `validation.notice.wagesUnverified` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W003) |
| 355 | `application/annual-leave-validation.js:28` | Verify the annual leave entitlement and days. | `validation.leave.entitlementUnverified` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W004) |
| 356 | `application/annual-leave-validation.js:35` | Verify the applicable rate for the positive leave days. | `validation.leave.zeroRateForPositiveDays` | Validation Errors & Reviews | Dynamic | `none` | High | Low (review) |
| 357 | `application/annual-leave-validation.js:39` | Verify the applicable daily rate. | `validation.leave.rateUnverified` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W003) |
| 358 | `application/other-payments-validation.js:12` | Invalid payment row. | `validation.other.invalidRow` | Validation Errors & Reviews | Dynamic | `none` | Medium | Low (error) |
| 359 | `application/other-payments-validation.js:18` | Payment description is required. | `validation.other.descriptionRequired` | Validation Errors & Reviews | Dynamic | `none` | Medium | Low (ERR002) |
| 360 | `application/other-payments-validation.js:20` | Invalid payment description. | `validation.other.invalidDescription` | Validation Errors & Reviews | Dynamic | `none` | Medium | Low (error) |
| 361 | `application/other-payments-validation.js:49` | Invalid other payments list. | `validation.other.invalidList` | Validation Errors & Reviews | Dynamic | `none` | Medium | Low (error) |
| 362 | `application/other-payments-validation.js:65` | Confirm that no other supported gross payments are due (excluding SP/LSP, MPF offsetting, deductions and em... | `validation.other.confirmNoneDue` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W013) |
| 363 | `application/other-payments-validation.js:88` | HR must verify this matching payment as a separate entitlement. | `validation.other.duplicateCandidate` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W014) |
| 364 | `application/other-payments-validation.js:95` | Verify that this payment is within supported gross scope (not SP/LSP, MPF offsetting, a deduction, or emplo... | `validation.other.rowUnverified` | Validation Errors & Reviews | Dynamic | `none` | High | Low (S6-H01) |
| 365 | `application/other-payments-validation.js:120` | Total other payments exceed the supported calculation range. | `validation.other.totalOverflow` | Validation Errors & Reviews | Dynamic | `none` | High | Low (S6-M03 ERR003) |
| 366 | `application/other-payments-validation.js:135` | Confirm that all applicable supported gross other payments have been declared (excluding SP/LSP, MPF offset... | `validation.other.completenessUnverified` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W013) |
| 367 | `application/review-validation.js:4` | severance payment (out of calculation scope) | `review.label.severance` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W001) |
| 368 | `application/review-validation.js:5` | long service payment (out of calculation scope) | `review.label.longService` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W002) |
| 369 | `application/review-validation.js:6` | any unincluded end-of-year payment entitlement | `review.label.endOfYear` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W007) |
| 370 | `application/review-validation.js:7` | other unincluded entitlements | `review.label.otherEntitlements` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W007) |
| 371 | `application/review-validation.js:8` | special termination circumstances | `review.label.specialCircumstances` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W011) |
| 372 | `application/review-validation.js:9` | outstanding deductions | `review.label.deductions` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W008) |
| 373 | `application/review-validation.js:10` | tax clearance (IR56G / withholding / Letter of Release) | `review.label.taxClearance` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W010) |
| 374 | `application/review-validation.js:24` | Review {item}. | `review.prompt.yes` | Validation Errors & Reviews | Dynamic | `{item}` | High | Low (interpolates review label) |
| 375 | `application/review-validation.js:24` | Confirm whether {item} requires review. | `review.prompt.unsure` | Validation Errors & Reviews | Dynamic | `{item}` | High | Low (interpolates review label) |
| 376 | `application/cross-module-validation.js:28` | Confirm that previous outstanding wages (F001) do not include final-period basic salary (F002). | `validation.overlap.salary` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W015) |
| 377 | `application/cross-module-validation.js:60` | Confirm that accrued statutory annual leave and pro-rata statutory annual leave days do not overlap. | `validation.overlap.statutoryLeave` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W016) |
| 378 | `application/cross-module-validation.js:89` | Confirm that other payments do not duplicate amounts already calculated in core payment modules. | `validation.overlap.otherPayments` | Validation Errors & Reviews | Dynamic | `none` | High | Low (W017) |
| 379 | `application/result-builder.js:37` | MPF contributions are not calculated automatically. Verify applicable MPF obligations separately before net... | `notice.mpfScope` | Disclaimers & Scope Notices | Dynamic | `none` | High | Low (W005 info) |
| 380 | `application/result-builder.js:47` | Gross amounts only (before deductions). Verify applicable statutory payment deadlines and legal eligibility... | `notice.paymentDeadline` | Disclaimers & Scope Notices | Dynamic | `none` | High | Low (info) |
| 381 | `application/result-builder.js:180` | Final salary overpayment requires manual review; no automatic recovery. | `result.reason.salaryOverpayment` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (W018) |
| 382 | `application/result-builder.js:221` | Unexpected technical error while calculating {label}. | `error.technical.lineCalculation` | Disclaimers & Scope Notices | Dynamic | `{label}` | High | Medium (ERR_TECHNICAL) |
| 383 | `application/result-builder.js:266` | Held for manual review while special termination circumstances (W011) remain unresolved. | `result.reason.w011GlobalHold` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (consolidates 6 occurrences in result-builder.js) |
| 384 | `application/result-builder.js:282` | Verified prior-period outstanding wages | `formula.priorWages` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (formula) |
| 385 | `application/result-builder.js:335` | Monthly basic salary − Salary already paid | `formula.finalSalaryFull` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (formula) |
| 386 | `application/result-builder.js:361` | RoundHalfUp(Monthly basic salary × Payable days ÷ Proration divisor) − Salary already paid | `formula.finalSalaryPartial` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (preserve RoundHalfUp notation) |
| 387 | `application/result-builder.js:404` | Employment qualification or verification must be resolved before PILON can be finalized. | `result.reason.employmentGatePilon` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (W012/employment gate) |
| 388 | `application/result-builder.js:414` | Employee-payable PILON is flagged for deduction review and is not automatically deducted. | `result.reason.employeePilon` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (W006) |
| 389 | `application/result-builder.js:415` | No employer-payable PILON confirmed. | `result.reason.noEmployerPilon` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (notApplicable) |
| 390 | `application/result-builder.js:445` | Average monthly wages × Outstanding notice months | `formula.pilonMonthly` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (formula) |
| 391 | `application/result-builder.js:446` | Average daily wages × Normally payable days | `formula.pilonDaily` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (formula) |
| 392 | `application/result-builder.js:485` | Employment qualification or verification must be resolved before statutory annual leave can be finalized. | `result.reason.employmentGateStatLeave` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (W012/employment gate) |
| 393 | `application/result-builder.js:514` | (Accrued statutory days + Pro-rata statutory days) × Average daily wages | `formula.statutoryLeave` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (formula) |
| 394 | `application/result-builder.js:517` | (0 + 0) days = 0.00 (daily rate not required for verified zero days) | `steps.statutoryLeaveZero` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (zero-day step) |
| 395 | `application/result-builder.js:555` | Employment qualification or verification must be resolved before contractual annual leave can be finalized. | `result.reason.employmentGateContLeave` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (W012/employment gate) |
| 396 | `application/result-builder.js:583` | Additional contractual leave days × Contractual daily rate | `formula.contractualLeave` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (formula) |
| 397 | `application/result-builder.js:586` | 0 days = 0.00 (daily rate not required for verified zero days) | `steps.contractualLeaveZero` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (zero-day step) |
| 398 | `application/result-builder.js:623` | No other payments confirmed. | `result.reason.noOtherPayments` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (notApplicable) |
| 399 | `application/result-builder.js:668` | Other Payment #{index} | `payment.otherPaymentFallback` | Result Status, Formulas & Worksheet | Dynamic | `{index}` | Low | Low (blank description fallback) |
| 400 | `application/result-builder.js:688` | Employment verification or scope must be resolved before including other payments. | `result.reason.employmentGateOther` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (employment gate) |
| 401 | `application/result-builder.js:710` | Verified individual other payment amount | `formula.otherPayment` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (formula) |
| 402 | `application/result-builder.js:734` | Total payment exceeds the supported range. | `error.domain.totalOverflow` | Domain Errors (modules/ & aggregation) | Dynamic | `none` | High | Medium (ERR003) |
| 403 | `application/result-builder.js:843` | Resolve validation or calculation errors before a payment total can be shown. | `result.message.error` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (status message) |
| 404 | `application/result-builder.js:847` | All payment items are Not Applicable. Re-verify applicability before completing. | `result.message.allNotApplicable` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (status message) |
| 405 | `application/result-builder.js:851` | No amount can be calculated yet. | `result.message.noCalculableAmount` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (status message) |
| 406 | `application/result-builder.js:856` | Calculated Subtotal | `total.calculatedSubtotal` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (shared key) |
| 407 | `application/result-builder.js:860` | Calculated Subtotal includes independently verified items only. Resolve remaining entitlement reviews for a... | `result.message.subtotal` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (Gross vs Subtotal distinction) |
| 408 | `application/result-builder.js:865` | Gross Final Payment | `total.grossFinalPayment` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (shared key) |
| 409 | `application/result-builder.js:869` | Gross Final Payment before deductions. Complete deduction or payment release reviews before releasing funds. | `result.message.grossWithReview` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (status message) |
| 410 | `application/result-builder.js:878` | Gross Final Payment before applicable deductions. Verify statutory rules and payment deadlines independently. | `result.message.completed` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (status message) |
| 411 | `application/result-builder.js:933` | Invalid input revision. | `error.technical.invalidRevision` | Disclaimers & Scope Notices | Dynamic | `none` | Medium | Low (ERR_TECHNICAL) |
| 412 | `application/result-builder.js:948` | Input revision must be a non-negative safe integer. | `error.technical.invalidRevisionDetail` | Disclaimers & Scope Notices | Dynamic | `none` | Medium | Low (ERR_TECHNICAL) |
| 413 | `application/result-builder.js:962` | Input snapshot is stale. Recalculate from the latest inputs. | `error.revision.staleSnapshot` | Result Status, Formulas & Worksheet | Dynamic | `none` | High | Low (ERR_STALE_REVISION) |
| 414 | `application/result-builder.js:977` | Submitted inputRevision does not match the current revision. | `error.revision.mismatchDetail` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (ERR_STALE_REVISION) |
| 415 | `application/result-builder.js:998` | Unexpected technical error while validating inputs. | `error.technical.validationFailed` | Disclaimers & Scope Notices | Dynamic | `none` | High | Medium (ERR_TECHNICAL) |
| 416 | `application/result-builder.js:1013` | Unexpected validation error. | `error.technical.validationFallback` | Disclaimers & Scope Notices | Dynamic | `none` | High | Medium (ERR_TECHNICAL) |
| 417 | `application/summary-formatter.js:138` | FinalPay HK — Final Payment Summary ({version}) | `copyText.title` | Result Status, Formulas & Worksheet | Dynamic | `{version}` | Low | Low (plain text) |
| 418 | `application/summary-formatter.js:140` | Data Source: {notice} | `copyText.dataSource` | Dialogs, Sample Data & Clipboard | Dynamic | `{notice}` | Medium | Low (Sample Data marker) |
| 419 | `application/summary-formatter.js:151` | Calculation Summary | `copyText.section.calculationSummary` | Result Status, Formulas & Worksheet | Dynamic | `none` | Low | Low (plain text) |
| 420 | `application/summary-formatter.js:152` | Calculation Status: {status} | `copyText.calculationStatus` | Result Status, Formulas & Worksheet | Dynamic | `{status}` | Medium | Low (plain text) |
| 421 | `application/summary-formatter.js:154` | Calculated Subtotal: {amount} (incomplete — unresolved entitlements remain) | `copyText.subtotalLine` | Result Status, Formulas & Worksheet | Dynamic | `{amount}` | High | Low (Subtotal distinction) |
| 422 | `application/summary-formatter.js:155` | Gross Final Payment: {amount} (before applicable deductions) | `copyText.grossLine` | Result Status, Formulas & Worksheet | Dynamic | `{amount}` | High | Low (Gross distinction) |
| 423 | `application/summary-formatter.js:157` | Note: Entitlements are not fully confirmed. This Calculated Subtotal includes independently verified items ... | `copyText.noteSubtotal` | Disclaimers & Scope Notices | Dynamic | `none` | High | Medium (preserve legal/payroll meaning) |
| 424 | `application/summary-formatter.js:158` | Note: Gross Final Payment is before applicable deductions. It is not Net Payment and does not constitute pa... | `copyText.noteGross` | Disclaimers & Scope Notices | Dynamic | `none` | High | Medium (preserve legal/payroll meaning) |
| 425 | `application/summary-formatter.js:160` | Payment Breakdown (leaf items contributing to total) | `copyText.section.breakdown` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (plain text) |
| 426 | `application/summary-formatter.js:185` | Group Display Roll-ups (for reference only — already included in leaf items above) | `copyText.section.rollups` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (anti-double-count) |
| 427 | `application/summary-formatter.js:169` | {group} ({tag}, not added again to total): {amount} | `copyText.rollupLine` | Result Status, Formulas & Worksheet | Dynamic | `{group}, {tag}, {amount}` | Medium | Low (anti-double-count) |
| 428 | `application/summary-formatter.js:201` | Average Wages Reference Guidance (Informational Only) | `copyText.section.avgWagesRef` | Average Wages & Service Guidance | Dynamic | `none` | High | Low (informational only) |
| 429 | `application/summary-formatter.js:205` | Review Issues & Warnings | `copyText.section.issues` | Result Status, Formulas & Worksheet | Dynamic | `none` | Medium | Low (plain text) |
| 430 | `application/summary-formatter.js:211` | None | `copyText.none` | Result Status, Formulas & Worksheet | Dynamic | `none` | Low | Low (plain text) |
| 431 | `application/summary-formatter.js:219` | Notices & Disclaimers | `copyText.section.notices` | Disclaimers & Scope Notices | Dynamic | `none` | Medium | Low (plain text) |
| 432 | `application/summary-formatter.js:227` | Payment Deadline Reminder: Verify applicable statutory termination-payment deadlines (commonly 7 days with ... | `disclaimer.paymentDeadlineReminder` | Disclaimers & Scope Notices | Dynamic | `none` | High | Medium (preserve statutory deadline meaning) |
| 433 | `application/summary-formatter.js:228` | Reference Only Disclaimer: Educational and demonstration prototype only. Not legal advice, net pay, or payr... | `disclaimer.referenceOnlyFull` | Disclaimers & Scope Notices | Dynamic | `none` | High | Medium (preserve legal disclaimer meaning) |
| 434 | `application/sample-data.js:7` | Synthetic Sample Data (UAT001) — fictional employee data for demonstration and testing only; not a real pay... | `sample.notice.default` | Dialogs, Sample Data & Clipboard | Dynamic | `none` | Medium | Low (Commission & Bonus kept as synthetic user-entered text) |
| 435 | `modules/date-utils.js:65` | {days} calendar day(s) (informational only; not a statutory service determination) | `service.lengthOfService` | Average Wages & Service Guidance | Dynamic | `{days}` | High | Medium (pluralization in en-HK; informational disclaimer) |
| 436 | `modules/date-utils.js:80` | Valid reference date required to determine the 12-month average wages reference period. Verify manually. | `reference.invalidReferenceDate` | Average Wages & Service Guidance | Dynamic | `none` | High | Low (manual review) |
| 437 | `modules/date-utils.js:93` | Employment start date is required to determine the average wages reference period. Verify manually. | `reference.missingStartDate` | Average Wages & Service Guidance | Dynamic | `none` | High | Low (manual review) |
| 438 | `modules/date-utils.js:106` | Valid employment start date is required to determine the average wages reference period. Verify manually. | `reference.invalidStartDate` | Average Wages & Service Guidance | Dynamic | `none` | High | Low (manual review) |
| 439 | `modules/date-utils.js:119` | Reference date precedes employment start date. Resolve date discrepancy and verify manually. | `reference.beforeStartDate` | Average Wages & Service Guidance | Dynamic | `none` | High | Low (manual review) |
| 440 | `modules/date-utils.js:134` | Reference period falls outside supported calendar years. Verify manually. | `reference.unsupportedYearRange` | Average Wages & Service Guidance | Dynamic | `none` | Medium | Low (manual review) |
| 441 | `modules/date-utils.js:153` | No preceding full calendar-month period exists (employment started in the same month as the reference date)... | `reference.noPrecedingMonth` | Average Wages & Service Guidance | Dynamic | `none` | High | Medium (never fabricate dates) |
| 442 | `modules/date-utils.js:165` | Shorter employment period ({periodStart} to {periodEnd}, under 12 full calendar months before the reference... | `reference.shorterPeriod` | Average Wages & Service Guidance | Dynamic | `{periodStart}, {periodEnd}` | High | Medium (informational guide only) |
| 443 | `modules/date-utils.js:176` | 12 full calendar months preceding the reference month ({periodStart} to {periodEnd}). Informational guide o... | `reference.full12Months` | Average Wages & Service Guidance | Dynamic | `{periodStart}, {periodEnd}` | High | Medium (informational guide only) |
| 444 | `modules/date-utils.js:199` | Not applicable to employer-payable PILON (employee-payable notice is flagged for deduction review). | `reference.pilon.employeePays` | Average Wages & Service Guidance | Dynamic | `none` | Medium | Low (notApplicable) |
| 445 | `modules/date-utils.js:200` | Not applicable (no employer-payable PILON). | `reference.pilon.none` | Average Wages & Service Guidance | Dynamic | `none` | Medium | Low (notApplicable) |
| 446 | `modules/date-utils.js:215` | Confirm paying party before determining the PILON average wages reference period. | `reference.pilon.confirmPayingParty` | Average Wages & Service Guidance | Dynamic | `none` | Medium | Low (shared with index.html) |
| 447 | `modules/date-utils.js:220` | Notice Given Date | `reference.label.noticeDate` | Average Wages & Service Guidance | Dynamic | `none` | High | Low (BR013) |
| 448 | `modules/date-utils.js:232` | Enter a valid Notice Date to display the PILON reference period. Verify manually. | `reference.pilon.invalidNoticeDate` | Average Wages & Service Guidance | Dynamic | `none` | High | Low (manual review) |
| 449 | `modules/date-utils.js:247` | Notice Date cannot be after Termination Date. Resolve the date error and verify manually. | `reference.pilon.noticeAfterTermination` | Average Wages & Service Guidance | Dynamic | `none` | High | Low (manual review) |
| 450 | `modules/date-utils.js:260` | Employment Termination Date (BR014) | `reference.label.terminationDateBr014` | Average Wages & Service Guidance | Dynamic | `none` | High | Low (BR014) |
| 451 | `modules/date-utils.js:272` | Enter a valid Termination Date to display the no-notice PILON reference period (BR014). Verify manually. | `reference.pilon.invalidTerminationBr014` | Average Wages & Service Guidance | Dynamic | `none` | High | Low (BR014) |
| 452 | `modules/date-utils.js:283` | No-notice reference date uses Termination Date (BR014 — supported by official guidance; HR basis confirmati... | `reference.pilon.br014Reminder` | Average Wages & Service Guidance | Dynamic | `none` | High | Medium (preserve legal-review caveat) |
| 453 | `modules/date-utils.js:298` | Confirm whether notice was given to determine the PILON reference date and period. | `reference.pilon.confirmNoticeGiven` | Average Wages & Service Guidance | Dynamic | `none` | Medium | Low (manual review) |
| 454 | `modules/date-utils.js:309` | Employment Termination Date (BR021) | `reference.label.terminationDateBr021` | Average Wages & Service Guidance | Dynamic | `none` | High | Low (BR021) |
| 455 | `modules/date-utils.js:324` | Not required for verified zero statutory annual leave days. | `reference.leave.zeroDays` | Average Wages & Service Guidance | Dynamic | `none` | Medium | Low (notApplicable) |
| 456 | `modules/date-utils.js:339` | Enter a valid Termination Date to display the Statutory Annual Leave reference period (BR021). Verify manua... | `reference.leave.invalidTerminationDate` | Average Wages & Service Guidance | Dynamic | `none` | High | Low (shared with index.html) |
| 457 | `modules/date-utils.js:359` | Reference Date ({label}): {referenceDate} · Reference Period: {periodStart} to {periodEnd} ({scopeLabel}). ... | `reference.formatted.available` | Average Wages & Service Guidance | Dynamic | `{label}, {referenceDate}, {periodStart}, {periodEnd}, {scopeLabel}` | High | Medium (informational only; not sole statutory period) |
| 458 | `modules/date-utils.js:368` | Average wages reference (Manual Review): {datePart}{message} | `reference.formatted.manualReview` | Average Wages & Service Guidance | Dynamic | `{datePart}, {message}` | High | Low (manual review) |
| 459 | `modules/salary.js:12` | Salary already paid exceeds entitlement. Manual review required. | `error.domain.salaryOverpayment` | Domain Errors (modules/ & aggregation) | Dynamic | `none` | High | High (propagated via SalaryOverpaymentError.message in input-validation & result-builder) |
| 460 | `modules/salary.js:49` | Proration divisor must be greater than zero. | `validation.salary.divisorZero` | Domain Errors (modules/ & aggregation) | Dynamic | `none` | High | Medium (shared key with input-validation.js; propagated via RangeError.message) |
| 461 | `modules/salary.js:53` | Payable days cannot exceed the divisor. | `validation.salary.payableDaysExceedDivisor` | Domain Errors (modules/ & aggregation) | Dynamic | `none` | High | Medium (shared key with input-validation.js; propagated via RangeError.message) |
| 462 | `modules/money.js:109` | Amount exceeds the supported precision. | `error.domain.amountPrecisionExceeded` | Domain Errors (modules/ & aggregation) | Dynamic | `none` | High | High (propagated via RangeError.message in validators & result-builder) |
| 463 | `modules/money.js:129` | Amount cannot be represented at cent precision. | `error.domain.amountCentPrecision` | Domain Errors (modules/ & aggregation) | Dynamic | `none` | High | High (propagated via RangeError.message in validators & result-builder) |
| 464 | `modules/money.js:145` | Divisor must be greater than zero. | `error.domain.divisorZero` | Domain Errors (modules/ & aggregation) | Dynamic | `none` | High | Medium (propagated via RangeError.message) |
| 465 | `modules/other-payments.js:34` | Total payments exceed the supported range. | `error.domain.otherPaymentsOverflow` | Domain Errors (modules/ & aggregation) | Dynamic | `none` | High | High (propagated via RangeError.message in result-builder) |
| 466 | `modules/notice.js:24` | Fractional or unsupported notice period requires manual review. | `error.domain.noticeUnsupportedPeriod` | Domain Errors (modules/ & aggregation) | Dynamic | `none` | High | Medium (propagated via RangeError.message if reached) |
| 467 | `modules/notice.js:30` | Outstanding notice months must be greater than zero. | `validation.notice.monthsZero` | Domain Errors (modules/ & aggregation) | Dynamic | `none` | High | Medium (shared key with notice-validation.js) |
| 468 | `modules/notice.js:41` | Unsupported notice period unit. | `error.domain.noticeUnsupportedUnit` | Domain Errors (modules/ & aggregation) | Dynamic | `none` | Medium | Medium (propagated via RangeError.message if reached) |
| 469 | `modules/annual-leave.js:14` | Positive {leaveType} leave days require a verified positive daily rate. Manual review required. | `error.domain.leavePositiveDaysZeroRate` | Domain Errors (modules/ & aggregation) | Dynamic | `{leaveType}` | High | Medium (propagated via RangeError.message if reached) |
| 470 | `modules/final-payment.js:59` | Final payment exceeds the supported range. | `error.domain.finalPaymentOverflow` | Domain Errors (modules/ & aggregation) | Dynamic | `none` | High | Low (legacy module; keep mapped if ever called) |
| 471 | `modules/validation.js:3` | {fieldName} must be a valid number. | `error.domain.invalidNumber` | Domain Errors (modules/ & aggregation) | Dynamic | `{fieldName}` | Medium | Medium (defensive module guard; map if propagated) |
| 472 | `modules/validation.js:7` | {fieldName} cannot be negative. | `error.domain.negativeNumber` | Domain Errors (modules/ & aggregation) | Dynamic | `{fieldName}` | Medium | Medium (defensive module guard; map if propagated) |

## 6. Non-Translatable Content Boundary

1. **Internal Identifiers & Canonical Codes (NEVER translate)**: DOM `id`/`name`/`value` enums, CSS classes, `data-section-status`, Result Object keys (`itemId`, `group`, `status`, `scope`, `reason`, `errorCategory`, `currency: "HKD"`), and codes (`W001–W018`, `ERR001–ERR004`, `ERR_STALE_REVISION`, `ERR_TECHNICAL`).
2. **Developer-Only Diagnostics (NEVER translate)**: `console.log(...)` initialization logs and programmer-only defensive guards (`Field not found`, `Container not found`, `Unsupported validation mode.`, `Initial revision must be a non-negative safe integer.`, internal `TypeError`s).
3. **User-Entered & Synthetic User-Entered Text (NEVER translate; render via `textContent` only)**: Custom calculation basis (`#proration-basis`), Other Payments descriptions (`.payment-name`) including Sample Data `"Commission"` and `"Bonus"`, numeric inputs, and date inputs.

## 7. Stage 8.7 Reconciliation Note

- **Implemented Dictionary Count**: **473** keys per locale at Stage 8.7 completion; **474** keys per locale after Stage 8.7.1 (`i18n/en-hk.js` and `i18n/zh-hant-hk.js`; 100% key and `{placeholder}` parity).
- **Stage 8.7 Additions (+46 keys)**:
  - `copySummary.*` (37 keys): document title, data source / sample data loaded & modified markers, 7 section headings, 8 employment & calculation summary fields, gross & subtotal lines/notes, 4 payment line formats, 3 display-only roll-up labels, 2 average wages labels, empty warnings placeholder, payment deadline reminder, and reference-only disclaimer.
  - `clipboard.*` (8 keys): in-progress, copied, no eligible result, stale/invalidated, timeout (with `S6-M04` non-cancellation notice), permission denied, copy failed, and Clipboard API unavailable.
  - `links.englishOnlyNote` (1 key): localized availability note for safe English fallback in `i18n/official-links.js`.
- **Stage 8.7.1 Addition (+1 key)**: `copySummary.rollup.annualLeave` (`"Annual Leave"` / `"年假薪酬"`) provides a non-navigation Annual Leave display roll-up label for both summary locales (`Q87-02`).
- **Stage 8.7 Label Corrections**: Aligned `links.cap57d` (Termination of Contract of Employment & PILON) and `links.cap57i` (Annual Leave) with verified Labour Department destinations.
- **Stage 8.7.2 Manual UAT Acceptance**: `UAT87-01–UAT87-10` all **PASS** (cumulative bilingual manual UAT **40/40**), no dictionary changes; final dictionaries remain **474** keys per locale with full key and `{placeholder}` parity. Accepted by Product Owner and independent reviewer.
- **Deferred at Stage 8.7**: Comprehensive whole-application coverage audit against the original 472-occurrence inventory was deferred to **Stage 8.8**. This was subsequently performed read-only in Stage 8.8.1 (see Section 8).

## 8. Stage 8.8.1 Audit Findings & Stage 8.8.2 Resolutions

### 8.1 Stage 8.8.1 Read-Only Audit Findings

- **Dictionary baseline**: `i18n/en-hk.js` and `i18n/zh-hant-hk.js` each contain **474** implemented keys with full key and `{placeholder}` parity; these dictionaries are the authoritative implemented set. Historical Stage 8.2.2 proposed key names in Section 5 were not renamed or rewritten during reconciliation.
- **AUD-01 (Confirmed defect)**: `application/summary-formatter.js` mapped probation status `unsure` to the non-existent key `common.unsure`, causing Copy Summary to render `—` instead of the localized `Unsure` / `未能確定` value. The UI renderer already used the correct key `common.choice.unsure`.
- **AUD-02 (Intentional defensive boundary)**: `formatSampleNotice()` and the UI sample-notice fallback preserve a caller-provided non-blank `notice` verbatim when `caseId` is absent, use localized defaults for missing/blank notices, and localize system-generated sample notices when `caseId` is present. This is intentional defensive behaviour, not a functional defect. Normal UI-generated sample descriptors always include `caseId: "UAT001"`.
- **AUD-03 (Documentation drift)**: The translation inventory, requirements status and test records needed reconciliation with the committed Stage 8.7.x checkpoint (`e3bbb1e`) and the authoritative 474-key dictionaries.
- **AUD-04 (Guardrail test gaps)**: Automated production key-integrity checks were missing for mapping objects, structured metadata and dynamic review-validation key patterns.

### 8.2 Stage 8.8.2 Resolutions

- **AUD-01**: Changed `PROBATION_STATUS_KEYS.unsure` in `application/summary-formatter.js` from `common.unsure` to the existing localized key `common.choice.unsure`; no dictionary key added. Node.js and Chrome Headless regression coverage `CL87-20–CL87-22` verifies probation `yes`/`no`/`unsure` in both locales, W012 Review Required status, Copy Summary eligibility, and unchanged payment amounts / Calculated Subtotal semantics.
- **AUD-02**: Preserved `CL87-18` behaviour and added `CL87-23` (modified sample descriptors without `caseId` in both locales: caller-provided notice preserved verbatim, missing/blank notice localized) and `CL87-24` (normal UI-generated loaded/modified sample notices remain localized). No sample-data or `app.js` redesign.
- **AUD-03**: Reconciled this inventory, `docs/I18N_REQUIREMENTS.md`, `docs/TEST_CASES.md`, and `CHANGELOG.md`. No new manual UAT was performed or recorded.
- **AUD-04**: Added dependency-free Node.js translation key integrity scanner (`tests/translation-key-scanner.mjs`) and suite (`tests/i18n-key-integrity.test.js`, `KI88-01–KI88-09`, Node-only). It scans production HTML/JavaScript excluding dictionary definitions and non-production files, checks all recognized references against both dictionaries, validates the documented `validation.review.<prefix>.yes/.confirm` dynamic pattern, and reports missing keys with source file/line/column. Potentially unused keys remain diagnostic; the regex scanner is not a full parser and does not prove 100% dynamic-key coverage.
- **Dictionary outcome**: Dictionaries remain **474 keys per locale** with full parity; no business logic, validation rule or legal content changed. Stage 8.8.2 initial local results: Node.js `461/461` (17 suites), Chrome Headless `659/659` (30 suites), Runner Protocol `8/8`, `git diff --check` exit `0`.

### 8.3 Stage 8.8.2.1 Guardrail Quality Improvements

- **`Q882-01`**: Production scanner errors are now published through the structured `report.errors` channel so the parent Node runner displays file, line/column, invalid key, affected locale (`en-HK` / `zh-Hant-HK`) and dynamic pattern details where applicable. An isolated temporary-copy mutation test in `tests/runner-protocol.test.mjs` restores `common.unsure` only in the temporary copy and verifies the real runner output; the working tree retains no invalid key.
- **`Q882-02`**: Production orphan count is no longer a hard failure in `KI88-09`; potentially unused keys remain diagnostic while synthetic orphan detection, dynamic-key coverage, defensive-key coverage, missing-reference failures and 474-key/placeholder parity checks remain enforced.
- **Fixture discrepancy**: The Stage 8.8.1 audit's HK$10,500.00 subtotal used a separate fixture whose exact definition was not available for verification; this is described as a fixture difference. The independently established expected subtotal for `makeUat001()` remains **HK$12,500.00**.
- **Deferred to Stage 8.8.3**: Full UI copy-button workflow integration coverage for `probationStatus: "unsure"`, language switching, `W012` and clipboard output (`CL87-20–CL87-24` currently exercise the summary formatter in Node and Chrome only).
- **Latest local results**: Node.js `461/461` (17 suites), Chrome Headless `659/659` (30 suites, local only, Clipboard API simulated), Runner Protocol `9/9`, `git diff --check` exit `0`. Dictionaries remain **474** keys per locale. Scanner remains a regex-based extractor with the documented limitations and does not claim complete runtime translation coverage.

### 8.4 Stage 8.8.3 Cross-feature Regression Testing

- **Added browser suite**: `tests/i18n-cross-feature-ui.test.html` (`X88-01–X88-05`) covers actual UI `UAT001` Completed `HK$37,600.00`, probation `unsure`/`W012` Calculated Subtotal `HK$12,500.00`, bilingual Copy Summary with live switching, invalidation/recovery, `W011`/`ERR001` blocking-state distinction, and material-gap preservation/privacy checks. Existing coverage is mapped in `docs/TEST_CASES.md`.
- **Deferred UI integration note resolved**: Actual copy-button workflow coverage for probation `unsure`, language switching, `W012` and clipboard output is now included.
- **Local results**: Node.js `461/461` (17 suites), Chrome Headless `664/664` (31 suites, local only, Clipboard API simulated), Runner Protocol `9/9`, `git diff --check` exit `0`; dictionaries unchanged at **474 keys per locale** with full parity. No production application, calculation, validation, legal, dictionary or scanner changes; no new manual UAT, commit, push, merge, rebase, tag, deployment or version bump.

### 8.5 Stage 8.8.4 Acceptance & Git Checkpoint Preparation

- **Accepted**: AUD-01–AUD-04, Q882-01–Q882-02 and X88-01–X88-05 accepted by the Product Owner (X88 source review accepted; local browser tests passed); Stage 8.8.4 acceptance and checkpoint preparation complete pending checkpoint approval.
- **Accepted verification**: Node.js `461/461` (17 suites, independently verified); Chrome Headless `664/664` (31 suites, locally verified only; simulated Clipboard API; independent Chrome execution not completed); Runner Protocol `9/9` (independently verified); dictionaries remain **474 keys per locale** with full parity; bilingual Manual UAT `40/40` historical cumulative (no new manual UAT).
- **Documentation-only checkpoint**: Reconciled `README.md`, `CHANGELOG.md`, `docs/RELEASE_READINESS.md`, `docs/TEST_CASES.md`, `docs/I18N_REQUIREMENTS.md` and this inventory; historical `v1.0.0` records preserved. No source code, test source, dictionary, scanner, dependency, feature, version bump, commit, push, merge, rebase, tag, deployment or Stage 8.9 work. Current version remains `v1.0.0 Portfolio Release`; target `v1.1.0` not applied.
- **Retained limitations**: regex scanner extraction limitations; simulated Clipboard API; independent Chrome execution not completed; physical mobile/tablet testing, screen-reader testing and independent Hong Kong legal professional review outstanding.
