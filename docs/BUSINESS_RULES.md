# Business Rules Register — baseline v1.0 (draft for implementation)

Confirmed scope and rule IDs from Stage 1. Official guidance rechecked 2026-12-10, but not a completed section-by-section legal review. Contract/policy rules and software choices are not statutory requirements. Do not implement unresolved cases as confirmed law.

## Register
| ID | Type | Rule |
|---|---|---|
| BR001 | AR | F001 includes verified prior-period outstanding wages only (application module-segregation control supporting Cap. 57 wage payment; verify any overdue wage interest separately). |
| BR002 | AR | Exclude final-period salary already covered by F002. |
| BR003 | AR | Outstanding input must be nonnegative. |
| BR004 | AR | Use gross wage amounts before employee MPF. |
| BR005 | CP | HR confirms applicable lawful salary proration method. |
| BR006 | CP | Complete normal salary month uses monthly basic salary. |
| BR007 | AR | Subtract only gross basic salary already paid for the same period. |
| BR008 | AR | Negative outstanding result requires manual review; no automatic recovery. |
| BR009 | AR | Proration divisor must be positive. |
| BR010 | CP | Payable-day numerator and divisor must use a consistent basis. |
| BR011 | AR | Distinguish employer-payable and employee-payable PILON. |
| BR012 | SR | Use original notice unit: monthly wages × months, or daily wages × normally payable days. |
| BR013 | SR | Notice given date is the PILON reference date where notice is given. |
| BR014 | SR | For no notice, use termination date as reference date (supported by Labour Department official guidance; full statutory-text and professional legal review still pending; HR basis confirmation required). |
| BR015 | AR | HR supplies verified applicable average wages and outstanding notice quantity. |
| BR016 | AR | Do not automatically deduct employee-payable PILON. |
| BR017 | AR | Partial-month notice cases require manual review; no assumed 30-day conversion. |
| BR018 | AR | Separate statutory and additional contractual AL. |
| BR019 | AR | Separate accrued untaken and current leave-year pro-rata payable days. |
| BR020 | SR | Statutory AL pay uses applicable average daily wages. |
| BR021 | SR | Untaken leave on termination uses termination date as reference date. |
| BR022 | CP | Additional contractual leave uses verified applicable contract terms, without diminishing statutory rights. |
| BR023 | AR | No duplicated leave days. |
| BR024 | AR | Preserve verified fractional payable days; no automatic day rounding. |
| BR025 | SR | Statutory wages may include more than basic salary. |
| BR026 | AR | Do not substitute basic salary ÷ 30 for statutory average daily wages. |
| BR027 | AR | Separate average wages for PILON and AL. |
| BR028 | AR | Unverified required average wages trigger review. |
| BR029 | AR | Support multiple other-payment entries. |
| BR030 | AR | Each entry has description and amount. |
| BR031 | AR | Other-payment amounts must be nonnegative. |
| BR032 | AR | Do not enter deductions as other payments. |
| BR033 | AR | Do not duplicate other modules' amounts. |
| BR034 | AR | Sum valid computed payment components. |
| BR035 | AR | Gross excludes deduction processing; it is before deductions. |
| BR036 | AR | Missing/uncertain gross entitlements require subtotal and warning. |
| BR037 | AR | Major input errors suppress misleading totals. |
| BR038 | AR | Preserve intermediate calculation precision. |
| BR039 | AR | Round each final payment item to 2 decimal places (proposed software policy). |
| BR040 | AR | Total equals sum of displayed rounded items. |
| BR041 | AR | Unsupported entitlement is not automatically zero. |
| BR042 | AR | Uncertain eligibility requires Review Required. |
| BR043 | AR | Never describe gross as net receipt. |
| BR044 | AR | Remind user to verify applicable payment deadlines. |
| BR045 | AR | Out-of-scope cases cannot be labelled complete. |

SR = statutory rule; CP = contract/policy rule; AR = application rule. Some AR entries implement controls around statutory rights, but are not themselves statutory wording.

## Formulas and applicability
- F001 = S007.
- F002 partial month = S001 × S004 / S005 − S006; full normal month = S001 − S006. Actual calendar days, fixed 30, working days, custom divisor are candidate policy methods, not universally lawful formulas. Exclude mid-period salary changes, complex unpaid leave, wage-rate changes and unresolved minimum wage issues. Do not assume fixed-30 is appropriate in February or 31-day months; review incompatible day counts.
- F003 employer PILON = N005 × verified whole months OR N006 × verified normally payable days (not necessarily working days). Employee-payable PILON is flagged, not deducted. No PILON only when applicability confirmed. For continuous contracts: during first probation month statutory notice/PILON not required; thereafter contractual minimum seven days; without probation/after probation at least seven days if specified, otherwise one month. For non-continuous contracts without/after probation, use agreed notice. HR verifies applicable terms, not inferred automatically.
- F004 = (A001 + A002) × A003 + A004 × A005. Continuous-contract annual leave scale: 7,7,8,9,10,11,12,13,14 days (years 1–9+). Pro-rata statutory entitlement generally applies after 3 but before 12 months in relevant leave year on termination except summary dismissal; HR verifies days and eligibility. Do not use total service as a substitute for leave-year assessment.
- Average wages: preceding 12 calendar months (official example uses complete calendar months preceding reference-date month), shorter applicable employment period when necessary. Exclude qualifying periods not paid in full and corresponding wages under disregarding provisions. 2007 amendment effective 13 July 2007; commencement date to be cross-checked in legislation. HR supplies calculated rate; no automatic lookback in v1. For short service/no usable prior wage period or special situations require manual verification.
- F005 = sum of verified nonduplicated other payments.
- F006 = F001 + F002 + F003 + F004 + F005; gross or subtotal, based on eligibility/status. Round final components to 2 decimals then add. Exact rounding implementation and contractual/statutory adequacy pending; not a universal legal rounding rule.

## Validation and status
Required fields missing, impossible dates, negative amounts, invalid divisor or inconsistent numerator/divisor: error. Explicit zero differs from blank. Unanswered eligibility = unknown, not No. Unsupported or unverified entitlements: warning + subtotal; deduction-only warning may retain gross label if gross entitlements confirmed. Errors suppress misleading totals. Changed inputs invalidate old results. Do not copy stale result. Copy includes warnings. Display version and reference-only disclaimer.

| Code | Meaning |
|---|---|
| W001 | SP not calculated / uncertain |
| W002 | LSP not calculated / uncertain |
| W003 | Average wages not verified |
| W004 | AL entitlement not verified |
| W005 | MPF not calculated (informational scope notice; does not alter `Completed` status) |
| W006 | Employee-payable PILON requires deduction review |
| W007 | Other entitlements not calculated |
| W008 | Deductions not calculated |
| W009 | Salary proration method/basis not verified |
| W010 | Tax clearance requires Payment Release Review (no deduction amount) |
| W011 | Special termination circumstances require manual review |
| W012 | Probation or continuous contract status uncertain / unverified |
| W013 | Other Payments section completeness not confirmed |
| W014 | Duplicate payment candidate within Other Payments requires HR confirmation |
| W015 | Cross-module overlap between F001 and F002 not confirmed |
| W016 | Cross-module overlap between accrued and pro-rata statutory AL not confirmed |
| W017 | Cross-module overlap between Other Payments and core modules not confirmed |
| W018 | Final salary overpayment or payroll-period / employment-date mismatch requires manual review |
| ERR001 | Invalid employment or notice dates |
| ERR002 | Missing required field |
| ERR003 | Invalid numeric input or domain calculation overflow |
| ERR004 | Invalid salary proration |
| ERR_STALE_REVISION | Submitted input snapshot revision is stale |
| ERR_TECHNICAL | Unexpected technical calculation/validation error (totals suppressed) |

The Product Owner-approved [validation contract](VALIDATION_CONTRACT.md) defines the extended warning IDs `W009–W018` and refines the F002 software policy: round the period entitlement Half Up before subtracting the actual same-period amount paid. An overpayment puts F002 into Entitlement Review (`W018`) with a null amount. Independently verified items may still form a subtotal in the absence of blocking errors. Stage 6.1 and Stage 6.2.7 further establish active application controls (not statutory determinations): (1) every Other Payments row requires independent per-row supported-scope verification without keyword-based legal inference (`S6-H01`, Stage 6.2.7), (2) Calendar Days partial-month `payableDays` cannot exceed the inclusive employed calendar-day intersection when payroll month matches termination month (`ERR004`, `S6-H02`), (3) a notice date earlier than employment start date triggers Entitlement Review on PILON (`S6-M02`), (4) unresolved Special Termination Circumstances (`W011` from `Yes`, `Unsure`, or unanswered) hold all payment items in `Review Required` with no Gross, Subtotal or Copy eligibility (`S6-M07`), (5) when only probation or continuous-contract status is `Unsure` (`W012`), independently verified `F001`/`F002` (and `F005`) may form a `Calculated Subtotal` while `F003`/`F004` remain held and `Completed` is prohibited (Stage 6.2.7), (6) IEEE-754 precision loss, truncation, positive underflow to zero (`1e-325`), and cent overflows are rejected in both Entry and Calculate modes (`S6-M01`, `S6-M03`), and (7) shared `modules/date-utils.js` provides informational inclusive calendar-day Length of Service (`S6-L02`) and date-only 12-month average wages reference period guidance (`BR013`, `BR014`, `BR021`, Stage 6.2.7) without fabricating missing/invalid periods or auto-computing AMW/ADW. See [LEGAL_REVIEW.md](LEGAL_REVIEW.md) for the Stage 6.2 review record. These are software controls pending professional legal review.

## Official references and effective dates
- See [LEGAL_REVIEW.md](LEGAL_REVIEW.md) for the consolidated Stage 6.2 legal review record and all 9 in-app official reference links (`F019`).
- [Employment Ordinance Cap. 57, Hong Kong e-Legislation](https://www.elegislation.gov.hk/hk/cap57) — section-level review pending.
- [LD continuous contract FAQ](https://www.labour.gov.hk/eng/faq/cap57b_whole.htm), [LD wages FAQ](https://www.labour.gov.hk/eng/faq/cap57c_whole.htm), [LD rest days/holidays/annual leave FAQ](https://www.labour.gov.hk/eng/faq/cap57d_whole.htm), [LD termination & PILON FAQ](https://www.labour.gov.hk/eng/faq/cap57i_whole.htm), [LD average wages calculator](https://www.labour.gov.hk/eng/labour/avgMonthSalaryCalculator.htm), [LD statutory entitlements reference calculator](https://www.labour.gov.hk/eng/labour/Statutory_Employment_Entitlements_Reference_Calculator.htm), [LD abolition of MPF offsetting](https://www.op.labour.gov.hk/en/), [MPFA mandatory contributions](https://www.mpfa.org.hk/en/mpf-system/mandatory-contributions/employees), and [IRD employer obligations](https://www.ird.gov.hk/eng/tax/ere_obl.htm).
- Continuous contract threshold effective 18 January 2026: "468" rule (17 hours/week for 4 consecutive weeks or 68 aggregate hours across 4 consecutive weeks); earlier periods remain subject to the former "418" rule. Do not infer continuous contract solely from full-time status.
- MPF offsetting abolition effective 1 May 2025: eligible cross-transition SP/LSP cases require separate pre- and post-transition calculations outside this app.
- IRD obligations: IR56F (ordinary cessation) and IR56G (departure from Hong Kong, withholding & Letter of Release); no automatic clearance/due-date calculation.
- General termination-payment deadline commonly seven days, with exceptions and other obligations; verify applicable deadline and statutory text before implementation.

## Open issues / review gates
Automated regression tests (Node.js 361/361, Chrome 508/508, Runner Protocol 8/8) and Stage 6.5 Product Owner Manual UAT (including `UAT001` and real OS clipboard paste; see [MANUAL_UAT.md](MANUAL_UAT.md)) have been completed on `v0.8.0 Development`, while physical mobile/screen-reader testing and independent Hong Kong legal professional review remain pending (see [RELEASE_READINESS.md](RELEASE_READINESS.md)). Note that the 12 preceding full calendar months average-wages reference window displayed by the app is an informational HR guide only and must not be treated as the sole statutory calculation period. Confirm statutory section citations, BR014 (no-notice reference date), 2007 commencement date, payment deadline exceptions, permissible company proration policies, service-date display, exact monetary rounding legality, SP/LSP and MPF offsetting transitional handling, IR56F/IR56G obligations, and special termination cases before any production payroll use. In-scope employee/reason does not certify every entitlement. Never use live payroll data for tests.
