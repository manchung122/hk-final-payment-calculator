# Validation & Result Contract

**Product Owner-approved design policies — Legal review pending**

FinalPay HK · v0.8.0 Development (Steps 5.2.0–6.1.4) · 2026-12-15

This contract covers validation, payment eligibility for aggregation, and result visibility. It records the confirmed Step 5.2.0 design policies and maps Code Audit findings H01–H05 and M01–M06. The [requirements](REQUIREMENTS.md) and [business rules](BUSINESS_RULES.md) remain the baseline for comparison. §7 distinguishes unresolved legal questions and remaining Product Owner decisions from the confirmed design. All examples use synthetic data.

## 1. Validation Severity

| Outcome | During form entry | On Calculate |
|---|---|---|
| **Error** | Show contextual guidance for touched invalid fields. An untouched blank can remain visually neutral. An incomplete or invalid section cannot count as verified. | An applicable required input is missing, invalid, or contradictory under an approved rule. Show field-specific errors and suppress both gross and subtotal amounts. |
| **Review** | Explain what needs confirmation, including unverified inputs, uncertain applicability, or an unsupported case. | Hold affected entitlements out of aggregation. Independently verified amounts may form a subtotal if there is no blocking Error. Deduction and Payment Release reviews follow §3 when gross entitlements are fully resolved. |
| **Valid** | The applicable inputs pass validation and required verification is current. | The item may proceed to computation or confirmed non-applicability. A checkbox alone does not establish validity or legal eligibility. |

Keep three concerns separate: whether a field applies, whether its value is valid, and whether the evidence was verified. Determine applicability before requiring a field. For example, an employer-payable notice case with “notice given” set to Yes requires a notice date. An inactive proration divisor on a confirmed full-month case is ignored. When applicability itself is unknown, record Review and leave dependent amounts unknown. Where applicability is known and a required amount is blank, record Error even if its verification checkbox is also unchecked. An unanswered eligibility check remains unknown.

Preserve blank, invalid, and explicit zero as separate input states. A disabled inapplicable field cannot supply a value. A field in another navigation section can still apply. Issues carry a stable code, severity, field or item reference, and a plain-language message. Use baseline codes where applicable, such as ERR002 for a missing required field and ERR004 for an invalid Calendar Days divisor. Codes for new cases are subject to approval.

Calculate validates a fresh snapshot. If both Error and Review are present, Error takes precedence for result visibility. A successful input check can still lead to a domain issue during computation. Handle expected domain issues explicitly, and suppress totals if a calculation cannot safely be completed because of a technical failure.

## 2. Individual Payment Status

| Payment status | Conditions | `amount` (HKD) | Message | Aggregation |
|---|---|---|---|---|
| **Calculated** | The entitlement applies, required inputs are valid, evidence is verified, and computation succeeds. | Finite non-negative number, including verified `0`. | Show the basis, inputs, steps and result. | Included once. A calculated zero counts as a calculated item. |
| **Not Applicable** | Non-applicability has been explicitly confirmed for this item. | `0`. | Show the reason, e.g. employer-payable PILON does not apply. | Excluded. Does not count as a calculated item or as evidence that an unknown item is zero. |
| **Review Required** | Applicability, entitlement, amount, or evidence is uncertain, unverified, or unsupported. | `null`, even if the form contains a tentative number. | Identify the decision or evidence needed. | Excluded until resolved. |
| **Error** | An applicable required input is missing or invalid, inputs conflict under an approved rule, or a failure prevents a safe result. | `null`. | Show a specific error and where to correct it when known. | Excluded. The overall total is suppressed. |

Track prior-period wages, final-period salary, and employer-payable PILON separately. Annual leave can have statutory and contractual calculation lines, and other payments can have one calculation line per entry. For a mixed group, evaluate each line independently where its evidence and amount can be verified independently. If uncertainty affects the whole group, hold the group’s lines for review. Group totals are presentation roll-ups. Each contributing amount is counted once. Additional known or suspected gross entitlements outside the calculation modules remain separate review issues with no numeric amount.

## 3. Final Payment Result Contract

Evaluate the following rows in order for the current input snapshot.

| Condition | Result status | Total label and amount |
|---|---|---|
| Any blocking Error | `Error` | Label and amount are `null`. Show errors and suppress monetary totals in the summary and worksheet. |
| One or more unresolved gross entitlements, with no Calculated lines | `Review Required` | Label and amount are `null`. Display “No amount can be calculated yet”. Confirmed non-applicable lines do not make a zero subtotal. |
| One or more unresolved gross entitlements, with at least one Calculated line | `Review Required` | **Calculated Subtotal**, sum of Calculated lines. A subtotal of zero is possible when at least one line was actually calculated at zero. It remains an incomplete subtotal. |
| Gross entitlements fully resolved, with at least one Calculated line, and only Deduction Review, Payment Release Review, or both remain | `Review Required` | **Gross Final Payment**, sum of Calculated lines, with each applicable warning. The displayed gross is before deductions and conveys no release authorisation. |
| Gross entitlements fully resolved, with at least one Calculated line, and every review scope cleared | `Completed` | **Gross Final Payment**, sum of Calculated lines. If applicable items are all verified at zero, return `0`. |
| All payment lines are explicitly Not Applicable and no Error is present | `Review Required` | Label and amount are `null`. Show the Not Applicable reasons and ask HR to re-verify applicability. |

**Completed** means the calculation workflow finished with the applicable validation and review checks cleared. It is not a statement of legal compliance, a net payment figure, or approval to release funds.

| Review scope | Trigger and effect |
|---|---|
| **Entitlement Review** (`entitlement`) | The amount, applicability or completeness of gross entitlements is uncertain. Examples include unverified wages, suspected duplicates and special circumstances that may affect entitlement. Hold affected lines. Use a subtotal only when an independently verified line can contribute. |
| **Deduction Review** (`deduction`) | A potential deduction needs manual assessment. If gross entitlements are resolved, keep the gross label and show a warning. Employee-payable PILON is never deducted automatically. |
| **Payment Release Review** (`paymentRelease`) | A release condition requires manual review, including tax clearance. If gross entitlements are resolved, keep the gross label and show a release warning. Do not deduct tax clearance amounts from gross or infer that payment can be released. |

Issues can coexist. Classify each by its effect and retain all applicable warnings. The [IRD employer obligations guidance](https://www.ird.gov.hk/eng/tax/ere_obl.htm) describes IR56G and withholding in applicable departure cases, including the role of the IRD release letter. The app records a review concern only. HR must verify the case-specific filing, withholding and release obligations separately.

Represent a current result separately from the input form. Any effective change to calculation, applicability, verification or review inputs invalidates the old result immediately. Clear its amounts, breakdown, final status, and Copy Summary eligibility across all views, and ask the user to recalculate. Employment changes invalidate all related confirmations. Salary or other changes that affect average-wage inputs or their basis invalidate related PILON, annual leave and other dependent confirmations. Navigation alone does not change the snapshot. Bind rendering and copying to the current input revision so an earlier result cannot reappear. Copyable gross or subtotal amounts must travel with their status, warnings, and reference-only disclaimer.

### Proposed JavaScript data shape

The following data snapshot illustrates the contract. Field names and status strings are implementation-facing examples.

```js
const exampleResult = {
  inputRevision: 7,
  currency: "HKD",
  status: "reviewRequired", // "completed" | "reviewRequired" | "error"
  total: { type: "calculatedSubtotal", amount: 8000 },
  // type: "grossFinalPayment" | "calculatedSubtotal" | null
  payments: [
    { id: "priorWages", status: "calculated", amount: 0, issueCodes: [],
      calculation: { formula: "Verified prior-period wages", inputs: { priorWages: 0 }, steps: ["0.00"] } },
    { id: "finalSalary", status: "calculated", amount: 8000, issueCodes: [],
      calculation: { formula: "Monthly basic salary − Amount already paid",
        inputs: { monthlyBasicSalary: 20000, salaryAlreadyPaid: 12000 },
        steps: ["20000.00 − 12000.00 = 8000.00"] } },
    { id: "employerPilon", status: "notApplicable", amount: 0, issueCodes: [],
      calculation: null, reason: "No employer-payable PILON confirmed" },
    { id: "statutoryLeave", status: "reviewRequired", amount: null, issueCodes: ["W004"], calculation: null },
    { id: "contractualLeave", status: "notApplicable", amount: 0, issueCodes: [],
      calculation: null, reason: "Additional contractual leave does not apply" },
    { id: "otherPayments", status: "notApplicable", amount: 0, issueCodes: [],
      calculation: null, reason: "No other payments confirmed" },
  ],
  issues: [
    { code: "W004", severity: "review", scope: "entitlement",
      itemId: "statutoryLeave", field: "leave-entitlement-verified",
      message: "Verify statutory annual leave entitlement." },
  ],
};
// A stale or not-yet-calculated form has no current result.
const exampleAfterEdit = { inputRevision: 8, result: null };
```

Each line uses one of `calculated`, `notApplicable`, `reviewRequired`, or `error`. An issue outside a line can have a null item reference. For all gross items resolved at HK$8,000 and a deduction or tax clearance review outstanding, the total is `{ type: "grossFinalPayment", amount: 8000 }` and status is `reviewRequired`. With every possible gross amount unknown, the total is `{ type: null, amount: null }` and status is `reviewRequired`. The same null total under a blocking Error has status `error`.

### Salary proration and rounding — confirmed software policy

| Proration method | Validation and evidence |
|---|---|
| **Calendar Days** | Derive the divisor from the confirmed payroll year and month. Apply Gregorian leap-year rules, including the century exception, and reject an entered divisor that differs from the derived value (`ERR004`). When payroll month matches termination month and dates are valid, `payableDays` cannot exceed the inclusive employed calendar-day intersection (`ERR004`, Step 6.1.2 `S6-H02`). |
| **Fixed 30** | Require a divisor of 30 and confirmation that the company policy applies to the case. A divisor other than 30 is Error. An unconfirmed policy is Entitlement Review. |
| **Working Days** | HR supplies and verifies the applicable working-day basis and counts. The app does not infer them from calendar dates or a work schedule. |
| **Custom** | Require the calculation basis and manual verification. A missing required basis is Error on Calculate. A supplied but unverified basis is Entitlement Review. A verified basis is carried into Calculation Details and Final Payment Worksheet as plain text (Step 6.1.4 `S6-L01`). |

For partial periods, a divisor must be positive, and payable days must be non-negative and no greater than the divisor. If payroll and termination months differ, require manual review of final salary. If Full Month conflicts with the actual employment dates and payroll period, require manual review of final salary. Do not substitute a month or method automatically. These are application and HR policy choices. Lawful applicability depends on the case, contract and policy.

- Actual currency inputs such as monthly salary, arrears, salary already paid and other payments have at most two decimal places. Reject excess precision as a validation Error without silently truncating or rounding the entered amount. Preserve enough information at the input boundary to detect excess precision before converting formats.
- ADW, AMW, and intermediate calculations retain the needed precision. The actual-currency limit does not apply to those average rates. Round each final payable line to two decimal places using Round Half Up. Add those rounded lines in cents.
- For F002, calculate gross salary entitlement for the period and round it first. Subtract the actual same-period salary already paid, validated to two decimal places. If actual paid exceeds rounded entitlement, hold F002 for Entitlement Review with `amount: null`. Other independently verified items may form a subtotal if there is no Error. Equality yields Calculated at zero when all other requirements are satisfied. No automatic offset or recovery is applied.

### PILON and duplicate controls — confirmed software policy

| Employer-payable PILON input | Outcome |
|---|---|
| Negative or invalid notice quantity or applicable wage value | Error. |
| Zero notice months | Error. |
| Fractional notice months or a non-negative notice quantity outside the supported range | Review Required. |
| Positive notice quantity with an applicable average wage of zero | Review Required. |
| Verified zero normally payable days with all other applicable required data valid and verified | Calculated HK$0.00. |

HR must verify affected duplicate candidates and clear the warning before they can contribute to a total. A warning never automatically deletes, merges or changes payment entries.

These decisions are software controls. Step 5.2.2 implements the PILON input and review rules, and Step 5.2.3 implements matching within Other Payments. Cross-module duplicate verification remains for Step 5.2.4. Legal review and evidence details in §7 remain open.

## 4. Audit Remediation

| Finding | Proposed control |
|---|---|
| **H01 · Progress can show confirmed despite blank inputs** | Use the same applicability and validity checks for progress and Calculate. Count a section only when its applicable fields are valid, evidence is current, and checks required for confirmation are resolved. Recheck at Calculate even if all sections are confirmed. |
| **H02 · Missing required data treated as Review** | Keep gentle entry-time prompts separate from Calculate. An applicable required blank produces Error at Calculate. A genuinely uncertain entitlement or eligibility answer produces Review. |
| **H03 · Calendar Days divisor mismatch** | Derive actual days from the confirmed payroll month, validate the divisor and payable-day bounds, and apply the method-specific HR evidence in §3. A Calendar Days mismatch is ERR004. A payroll month mismatch or conflicting Full Month selection puts final salary into manual review. |
| **H04 · Eligibility and amounts are disconnected** | Produce an explicit status per payment line from the same snapshot. Aggregate only Calculated lines, deriving gross completeness and global status from line outcomes and scoped issues. Reuse the monetary utility and avoid treating null as zero. Keep totals absent if no amount is calculable and gross is unresolved. |
| **H05 · Duplicate-payment exposure** | Step 5.2.3 covers matches within Other Payments. A trimmed, English-case-insensitive name and identical valid amount in cents raise an entitlement warning and hold affected rows. HR can confirm legitimate separate payments or correct a confirmed overlap. The app retains the rows and values. Independently verified, unaffected rows retain eligibility. Explicit manual verification across F001/F002, accrued and pro-rata leave and other core payments is deferred to Step 5.2.4. Equal amounts alone are insufficient. |
| **M01 · Salary rounding boundary** | Apply the confirmed precision rules. For F002, round entitlement before comparing with and subtracting actual paid. Hold overpayment for HR review. Aggregate rounded lines in cents. |
| **M02 · PILON unit and zero ambiguity** | Step 5.2.2 maps monthly inputs to whole months and day/week notice inputs to normally payable days, and applies the confirmed zero, unsupported and invalid-quantity rules. The legal reference date remains pending under §7. Employee-payable PILON issues a deduction warning only. |
| **M03 · Zero leave with blank rates** | Require a daily rate only when the corresponding verified category has payable days. Verified zero days can produce a zero payment without fabricating an input rate. Unknown days remain subject to validation or Entitlement Review according to their applicability. |
| **M04 · Incomplete cross-section invalidation** | Clear related confirmations after employment edits. Clear dependent PILON, annual leave and other confirmations when their wage basis changes. Invalidate the entire result for every calculation-affecting change. |
| **M05 · Duplicated rules across layers** | Define shared applicability, validation and dependency rules in the application layer. Keep DOM reads, controls and rendering in the UI. Test submitted precision and applicability as well as visual field state. |
| **M06 · Missing end-to-end result workflow** | Completed across Steps 5.3–5.4.3: one versioned Result Object drives Payment Summary, Calculation Details, Final Payment Worksheet, Warnings and Copy Summary, with Calculate, Reset and Copy Summary verified in Chrome Headless (simulated clipboard). Real OS clipboard and full manual UAT remain for Stage 6. |
| **L01 · Documentation consistency** | Completed in Step 5.5: aligned `README.md`, `CHANGELOG.md`, `REQUIREMENTS.md`, `BUSINESS_RULES.md`, `VALIDATION_CONTRACT.md` and `TEST_CASES.md` to `v0.8.0 Development` while preserving all open legal gates and pending manual UAT status. |
| **L02 · Repeatable test runner** | Completed in Step 5.5: added portable, zero-dependency `tests/run-node-tests.mjs` and `tests/run-chrome-tests.mjs` with non-zero exit codes on any failure. |

## 5. Acceptance Criteria

These criteria specify future tests. Use synthetic inputs and assume all unrelated required fields are valid and independently verified. Do not encode outcomes for open cases in §7 until confirmed.

| ID | Scenario | Expected result |
|---|---|---|
| VC01 | Complete verified core inputs for the UAT001 numeric fixture using an approved fixed-30 policy, with gross and deduction checks clear. | F001–F005 yield HK$1,000, HK$8,000, HK$21,000, HK$4,100 and HK$3,500. Overall Completed, Gross Final Payment HK$37,600. Both leave lines are represented, without counting their roll-up again. |
| VC02 | Check all confirmation boxes with the employment start date or monthly salary blank. | Relevant sections are unconfirmed while editing. On Calculate, ERR002 and Error with no total or copyable payment summary. A selected Yes for employer notice given with the notice date missing behaves the same way. |
| VC03 | Compare a blank applicable amount, a malformed amount, a negative amount, and explicit verified zero. | Missing/invalid cases produce the appropriate Error. Verified zero is Calculated at 0. A verified inapplicable amount is Not Applicable at 0 and does not contribute. |
| VC04 | Confirm full-month salary with a previously entered divisor left in the disabled proration field. | The inactive divisor cannot affect calculation or block verification. Data hidden solely by navigation remains available to the relevant rules. |
| VC05 | Calendar Days with confirmed months 2026-02, 2028-02, 2026-04 and 2026-01. Include calendar-helper checks for 1900-02 and 2000-02. | Expected divisors are 28, 29, 30, 31, 28 and 29 respectively. A 31 divisor in February, a zero divisor, or payable days above the actual divisor gives ERR004 and no total. |
| VC06 | Valid final salary HK$8,000, with statutory leave unresolved and a tentative leave figure in the form. | Leave stays Review Required with `amount: null`. Subtotal is HK$8,000 and warning identifies leave. With only a verified zero line and unresolved leave, show a qualified zero subtotal. With only unresolved and inapplicable lines, show no amount. |
| VC07 | Applicable lines all verified and calculated at zero, with all three review scopes clear. Then leave one gross eligibility answer unanswered. | First result shows Completed and gross zero. In the second, the unanswered check cannot count as No and prevents Completed. A confirmed inapplicable line keeps its distinct status in both cases. |
| VC08 | Gross confirmed at HK$8,000. Test only a deduction issue, only tax clearance, and both. Then add an unresolved entitlement with HK$8,000 still independently verified. | Each of the first three cases shows gross HK$8,000 and Review Required, with the applicable warnings, no deduction, and no release approval. The last case shows Calculated Subtotal and retains all applicable warnings. |
| VC09 | Invalid date order or an invalid divisor alongside at least one verified amount and a separate Review issue. | Error takes precedence. No subtotal or gross appears in any result view and no copyable payment summary remains. |
| VC10 | After calculation, edit employment dates. Separately edit salary or another input used in the average-wage basis. Also change a verification or review answer. Compare with navigation alone. | Employment edits clear all related confirmations. Wage-basis edits clear dependent PILON, annual leave and other confirmations. All calculation-affecting edits clear the current result, detail amounts and copy eligibility. Navigation preserves the revision. An earlier result cannot reappear. |
| VC11 | Enter two other payments with the same name and amount. Separately flag F001/F002 overlap and accrued/pro-rata overlap in HR review. | Preserve the inputs and hold affected lines. Verified unaffected lines remain in the subtotal. An HR-cleared legitimate split can contribute after revalidation. A corrected confirmed overlap contributes once. No automatic row deletion. |
| VC12 | In a synthetic, HR-verified Custom proration fixture, prorate HK$20.15 by 1/2, then use HK$10.07, HK$10.08 or HK$10.09 as actual paid. Separately enter an actual currency value of HK$10.001 and a higher-precision ADW/AMW. | Entitlement is rounded Half Up to HK$10.08. F002 is HK$0.01, verified zero, or Review Required with null, respectively. Reject HK$10.001 as an actual currency input without truncating it. Preserve average-rate precision and reconcile the total to rounded lines. |
| VC13 | Select Fixed 30 with divisors 30 and 31, and repeat divisor 30 without policy confirmation. Test verified Working Days, unverified Working Days, Custom with no basis, and Custom with an unverified basis. | Fixed 30 requires divisor 30 and verified applicable policy. Wrong divisor is Error, unverified policy is Review. Verified Working Days can proceed with valid counts. Unverified Working Days or Custom evidence gives Review. Missing required Custom basis gives Error. |
| VC14 | Select a payroll month different from the termination month, or Full Month where the employment dates do not cover the asserted payroll period. | Final salary is held for manual review. No automatic date or method change. Unaffected, verified lines may contribute if there is no Error. |
| VC15 | Verified zero annual leave days and a blank rate. Repeat with positive days and a missing applicable rate. Use a weekly-notice case with 5 normally payable days at HK$700. | Zero leave days do not require a rate. A missing required rate is Error. The weekly-notice fixture uses five payable days and yields HK$3,500 when otherwise eligible and verified. |
| VC16 | Copy a current subtotal with warnings, then edit a contributing input. Reset from a separate completed fixture. | First copy includes the subtotal label, Review Required, warnings and reference-only disclaimer. After editing or Reset, no previous result remains available to copy. |

## 6. Compatibility Review

| Source | Alignment | Conflict or work required |
|---|---|---|
| [BUSINESS_RULES.md](BUSINESS_RULES.md) | BR001–002, BR023 and BR033 support verified, nonduplicated amounts. BR005–010 support method verification, same-period paid amounts, divisor controls and manual overpayment review. BR034–045 support gross/subtotal separation, blocking errors, cent-level calculation, and manual review. | BR036 does not describe the no-amount exception when there are no Calculated lines. The shorthand F002 formula and BR038–039 do not spell out rounding entitlement before subtracting actual paid. BR008 and the open negative-F002 note do not settle whether a qualified subtotal may be shown in that precise case. The baseline **Validation and status** section describes deduction-only gross, while this contract also specifies release-only review. |
| [REQUIREMENTS.md](REQUIREMENTS.md) | S001–S007 and AC002–003 support verified proration and same-period deduction from salary entitlement. AC007 and AC009–016 support rounded line reconciliation, error and review handling, gross/subtotal labels, warnings, and stale-result controls. | Requirements list tax clearance as an input but do not specify Payment Release Review in O007. They leave per-line states, no calculable amount, precision and detailed cross-field invalidation unspecified. Record these as approved design refinements, with unresolved edge cases in §7. |
| [application/input-validation.js](../application/input-validation.js) | Step 5.2.1 implements entry and Calculate modes for Employment and Salary, including applicable blanks, method-specific evidence, Calendar Days, currency precision, and F002 review. Step 5.2.4 adds consistent `scope` and warning IDs (`W009`, `W011`, `W012`, `W018`) and checks salary overpayment whenever F002 numeric inputs are usable. | Result aggregation and UI error/result rendering remain for the Result Builder step. |
| [modules/final-payment.js](../modules/final-payment.js) | Tracks explicit null items and sums rounded cents. A deduction-only review can retain the gross label. | Retained for backward caller compatibility. Step 5.3 introduces [application/result-builder.js](../application/result-builder.js) above the core calculation modules for per-line statuses, Error/no-total suppression, Payment Release Review, W005 informational separation, and `inputRevision` binding. |
| [ui/verification.js](../ui/verification.js) | Step 5.2.4 connects all six sections to [validateWorkspace](../application/validation-coordinator.js), applies centralized invalidation from [data-dependencies.js](../application/data-dependencies.js), and tracks `inputRevision`. Steps 5.4.1–5.4.3 wire `Calculate`, `Reset Form` and `Copy Payment Summary` with monotonic `inputRevision` invalidation. | End-to-end manual UAT (including real OS clipboard check) and legal review remain pending. |

## 7. Outstanding Reviews and Decisions

### Legal and professional review pending

- Confirm statutory sections, eligibility and applicable definitions for notice and leave, including the no-notice reference date (BR014), average-wage reference periods, exclusions and short-service cases, and continuous-contract and probation applicability. The app continues to depend on HR-verified rates and entitlement.
- Confirm the lawfulness of company proration and monetary policies in relevant cases. The confirmed precision and rounding rules in §3 are software policies.
- Verify case-specific termination-payment deadlines, exceptions, SP/LSP and MPF offsetting or transitional treatment where relevant. Keep unsupported entitlements in manual review.
- Verify case-specific IR56F/IR56G filing, withholding and release obligations. The confirmed software classification is Payment Release Review. Filing or clearance status is not inferred by the app.

### Product Owner decisions still open

| Topic | Decision needed and implementation boundary |
|---|---|
| Evidence wording & future matching extensions | Confirm final HR wording for clearing mismatched payroll periods, Custom bases and cross-module overlaps during Stage 6 UAT. Define any future duplicate-matching beyond the approved trimmed, English-case-insensitive name and equal-amount check. Decide whether F018 (Tooltips) and F019 (in-app Official Links) will be added before v1.0.0. Do not infer a valid company exception from a checkbox alone. |

## 8. Step 5.2.1 Implementation Plan

1. **Establish baseline and test fixtures.** Inspect Git status and rerun affected validation, money, salary, and aggregation suites. Map VC02–VC05 and VC10–VC15 to synthetic regression cases. Separate approved behaviour from §7 cases, preserving existing tests where their behaviour is still valid.
2. **Implement formal validation first.** In [application/input-validation.js](../application/input-validation.js), add explicit entry and Calculate modes on one normalized snapshot. Derive Calendar Days from the payroll year and month, check method and date consistency, and emit scoped issues. In [ui/input-reader.js](../ui/input-reader.js), preserve blank, invalid and zero plus needed precision and evidence. Verify positive, leap-year, invalid, and conflicting inputs before proceeding.
3. **Connect progress and invalidation to the validator.** In [ui/verification.js](../ui/verification.js) and affected event handlers, use the same applicability and validation rules, clear affected evidence, and expose one revision change signal. Verify blank fields cannot count as confirmed, wage and employment edits clear dependent checks, and navigation does not invalidate.
4. **Build and verify domain results without enabling Calculate in the UI.** Reuse `modules/money.js`, check [modules/salary.js](../modules/salary.js) against the confirmed F002 boundary, and preserve compatible callers of [modules/final-payment.js](../modules/final-payment.js) through an application-layer adapter. Add per-line statuses, scoped reviews, duplicate holds and result precedence. Verify null versus zero, rounded line reconciliation, and the no-amount and release-review cases.
5. **Integration and acceptance gate.** After validation and result contracts pass and relevant §7 blockers are resolved, wire [app.js](../app.js), [index.html](../index.html) and affected UI modules to the current snapshot. Exercise VC01 and VC06–VC16 in a browser, including errors, subtotal, stale results, Reset and Copy Summary. Record actual results in [TEST_CASES.md](TEST_CASES.md) and update affected baseline documents and [CHANGELOG.md](../CHANGELOG.md) only during authorised implementation. Keep unresolved branches behind manual review and submit the step for Product Owner acceptance.

### Step 5.2.1 delivery boundary

- Call `validateEmploymentAndSalary(data, { mode: "calculate" })` for the formal issues. Entry is the backward-compatible default. Both modes use the same rules. Blank required fields are entry prompts or Calculate Errors (ERR002), while invalid values remain errors. Salary input values are numeric or null/NaN, with original currency text provided separately by the browser reader for precision checks.
- In Calendar Days mode the effective divisor is derived if the field is blank. An entered divisor must match. The application exports `getCalendarDays(payrollMonth)` for reuse in future salary orchestration. Fixed 30 and Working Days reuse the proration confirmation with method-specific evidence. Custom has a dedicated input that is active only for partial months and is cleared from the input snapshot when inactive.
- A positive F002 overpayment emits an issue with `item: "proratedSalary"`, `severity: "review"`, `scope: "entitlement"` and `reason: "salaryOverpayment"`. A future result builder will use that signal to hold F002 at null. The amount is not built by this validator.
- H02 and H03 are addressed in the validator, and M01 is addressed for the salary input boundary and overpayment classification. Historical calculation helpers retain their internal rounding behaviour. Progress integration, other-payment input precision, the future PILON decisions, aggregation, and end-to-end result controls remain outside this delivery.

## 9. Step 5.2.2 Delivery Boundary

- [validateNotice](../application/notice-validation.js) accepts the existing input snapshot and the same `{ mode: "entry" | "calculate" }` option as Employment and Salary. An unanswered or uncertain paying party is Entitlement Review. An explicitly verified non-employer case gives the employer payment a `notApplicable` status. Employee Pays also emits the separate deduction issue W006. An unverified paying party keeps the entitlement under review.
- Applicable notices require the termination date and use a valid notice date when notice was given. No-notice cases require independent HR confirmation of the calculation basis before becoming valid. The validator does not derive a BR014 reference date or determine legal eligibility. Evidence content and the legal date rule still require review.
- Monthly notices map to submitted months and AMW. Daily and weekly notices map to submitted normally payable days and ADW. Fractional quantities outside the current calculator's supported integer range go to review. A confirmed zero payable day count uses the applicable, verified daily wage data and can yield zero. The original average wage precision is carried into calculation.
- [validateAnnualLeave](../application/annual-leave-validation.js) returns independent `statutoryLeave` and `contractualLeave` results. Each result carries a validation `status`, `issues` and `calculationInput`. The statutory line preserves accrued and pro-rata quantities as separate inputs. Both must be known. A rate is applicable when a line has positive days, and required verification is specific to the line. When days are known to be zero, any unused rate is omitted from calculation as `null`. The calculation functions accept that null without inventing a wage rate.
- Both validators return `valid` to mean that inputs can be handed to a calculation module. An Error or unresolved entitlement has no calculation input. They emit no payment amounts and do not calculate deductions or aggregate results. Other Payments Validation, Final Payment Aggregation, Calculate, Reset and Copy Summary remain outside this step.

## 10. Step 5.2.3 Delivery Boundary *(historical step record — see §18 for active S6-H01 policy)*

- [validateOtherPayments](../application/other-payments-validation.js) returns a section status, issues, per-row statuses and candidate groups indexed to the current snapshot. Each valid row has a `calculationInput` with its name and exact amount. Both modes distinguish null, invalid and zero. In Calculate mode a missing name or amount is ERR002. Currency keeps the original input text for validation and rejects excess precision as ERR003. A verified empty list is `notApplicable`.
- *Historical Step 5.2.3 behaviour*: Group-only verification originally qualified clean, duplicate-free rows. **Superseded by Step 6.1.2 (`S6-H01`)**: under the active policy, every individual payment row MUST have explicit per-row verification (`row.verified === true`) to qualify for calculation, and section completeness (`otherPayments.verified`) governs list completeness (`W013`) only. Group verification, duplicate confirmation (`W014`) and core-overlap confirmation (`W017`) remain invalidated on any name/amount edit, addition or removal. Confirming that matching rows are separate payments never verifies their entitlement or amount.
- [validateReviewChecklist](../application/review-validation.js) classifies Yes, Unsure or unanswered responses by scope. No closes that check and unsupported answers are Error. `issues` contains checklist-owned issues only. `employeePilonIssue` is an optional reference to the existing W006 in the supplied notice validation result and affects checklist readiness. Result composition must collect W006 from notice once. Tax clearance produces only a payment-release warning and supplies no deduction amount.
- Step 5.2.4 is the boundary for explicit HR cross-checks of prior-period wages versus final-period salary, accrued versus pro-rata leave, and Other Payments versus other core payments. Integrate cross-module dependency/invalidation and the Result Builder separately. There are no totals, legal eligibility decisions or newly enabled result actions in Step 5.2.3.

## 11. Step 5.2.4 Delivery Boundary

### Verification progress and unified contract ([validation-coordinator.js](../application/validation-coordinator.js))

- `validateWorkspace(data, { mode })` coordinates Employment & Salary, PILON, Annual Leave, Other Payments, Review Checklist and Cross-Module Overlap validation on one normalized snapshot without computing totals or payment amounts.
- All six sections in [ui/verification.js](../ui/verification.js) follow `workspace.sections.<section>.confirmed`, closing H01 for Employment and Salary. A checkbox or dropdown alone cannot confirm a section when required fields are blank, invalid, or under unresolved review.
- Legacy items map to canonical contract IDs for the future Result Builder: `outstandingSalary` → `priorWages`, `proratedSalary` → `finalSalary`, alongside `employerPilon`, `statutoryLeave`, `contractualLeave` and `otherPayments`. Every payment line exposes `{ itemId, status, calculationEligible, issues, calculationInput }`, and `W006` is collected once under `employerPilon`.

### Other Payments completeness control ([other-payments-validation.js](../application/other-payments-validation.js))

- Individual payment accuracy (`row.verified`) and section completeness (`otherPayments.verified`) are separate controls.
- Confirming every individual row does not establish that all applicable other payments have been declared. When `otherPayments.verified !== true`, `validateOtherPayments` emits `W013` (`scope: "entitlement"`), keeps the section in `reviewRequired`, and blocks section confirmation, while individually verified rows without errors, unresolved duplicates or unresolved core-overlap retain `calculationEligible: true` and `calculationInput` for a future subtotal.
- Checking section completeness never clears an unresolved duplicate warning (`W014`) or core-overlap warning (`W017`). Editing a row name/amount, adding a row, or removing a row clears list completeness, duplicate and core-overlap confirmations while preserving unaffected sibling rows' individual confirmations.

### Cross-module duplicate control — H05 ([cross-module-validation.js](../application/cross-module-validation.js))

| Control | Checkbox / Field | Applicable when | Affected items | Warning ID |
|---|---|---|---|---|
| F001 vs F002 overlap | `salary-overlap-verified` (`salary.noOverlapVerified`) | `previousOutstandingWages > 0` | `priorWages`, `finalSalary` | `W015` |
| Accrued vs Pro-rata Statutory AL overlap | `leave-overlap-verified` (`annualLeave.noOverlapVerified`) | `accruedStatutoryDays > 0` and `proRataStatutoryDays > 0` | `statutoryLeave` | `W016` |
| Other Payments vs Core Payments overlap | `other-payments-overlap-verified` (`otherPayments.noCoreOverlapVerified`) | `otherPayments.items.length > 0` | `otherPayments` (all rows) | `W017` |

- Unconfirmed applicable cross-module checks hold all affected items in Entitlement Review (`calculationEligible: false`, `calculationInput: null`). Equal amounts across modules never trigger automatic duplicate detection, merging or deletion.

### Centralized data dependency rules — M04 & Result invalidation foundation ([data-dependencies.js](../application/data-dependencies.js))

| Edited source | Cleared verification checkboxes | Row checkboxes | Reset review selects (`"unsure"`) | Rationale (conservative where uncertain) |
|---|---|---|---|---|
| `employment` | All 15 verification checkboxes | All rows | All 7 review selects | Employment dates, reason, probation and continuous contract govern every entitlement, proration, reference date and review check. |
| `salary` | `salary-verified`, `proration-verified`, `salary-overlap-verified`, `notice-wages-verified`, `leave-wages-verified`, `contractual-rate-verified`, `other-payments-overlap-verified` | None | `end-of-year-review`, `additional-entitlements-review`, `deductions-review` | Salary/paid edits may affect average-wage lookbacks, contractual daily rates, core-payment overlap and wage-related review items; independent employment, leave-day and unaffected row checks are preserved. |
| `notice` | `notice-verified`, `notice-basis-verified`, `notice-wages-verified`, `other-payments-overlap-verified` | None | `deductions-review` | Notice edits affect PILON basis, average wages, core-payment overlap and employee-payable PILON deduction review. |
| `statutoryLeave` | `leave-entitlement-verified`, `leave-wages-verified`, `leave-overlap-verified`, `other-payments-overlap-verified` | None | None | Clears statutory leave and core-overlap confirmations while preserving independent contractual leave confirmations. |
| `contractualLeave` | `contractual-leave-verified`, `contractual-rate-verified`, `other-payments-overlap-verified` | None | None | Clears contractual leave and core-overlap confirmations while preserving independent statutory leave confirmations. |
| `otherPayments` | `other-payments-verified`, `other-payments-duplicates-verified`, `other-payments-overlap-verified`, `notice-wages-verified`, `leave-wages-verified` | Edited row only (none on add/remove) | None | Clears affected row accuracy, list completeness, duplicate/core-overlap confirmations and conservatively clears statutory average-wage confirmations because eligible other wages may enter average-wage calculations. |
| Navigation (`hashchange`) | None | None | None | Navigation alone never invalidates confirmations or increments `inputRevision`. |

- `createInputRevisionTracker()` provides the revision foundation for the future Result Builder (`getRevision`, `getCurrentResult`, `isResultCurrent`, `attachResult`, `markInputChanged`, `subscribe`). Every effective edit to calculation, applicability, verification, review or payment-row list increments `#final-payment-form[data-input-revision]` and immediately clears any attached result; stale results with older revisions are rejected.

### Extended warning ID registry (non-colliding with baseline `W001–W008`)

| Code | Scope | Purpose |
|---|---|---|
| `W009` | `entitlement` | Salary proration method/basis not verified |
| `W010` | `paymentRelease` | Tax clearance requires Payment Release Review (no deduction amount) |
| `W011` | `entitlement` | Special termination circumstances require manual review |
| `W012` | `entitlement` | Probation or continuous contract status uncertain / unverified |
| `W013` | `entitlement` | Other Payments section completeness not confirmed |
| `W014` | `entitlement` | Duplicate payment candidate within Other Payments requires HR confirmation |
| `W015` | `entitlement` | F001 vs F002 salary overlap not confirmed |
| `W016` | `entitlement` | Accrued vs Pro-rata statutory annual leave overlap not confirmed |
| `W017` | `entitlement` | Other Payments vs core payment modules overlap not confirmed |
| `W018` | `entitlement` | Final salary overpayment or payroll-period / employment-date mismatch requires manual review |

- Final Payment Result Builder, full aggregation output, Calculate, Reset and Copy Summary remain disabled and out of scope for Step 5.2.4.

## 12. Step 5.3 Delivery Boundary — Final Payment Result Builder

- [application/result-builder.js](../application/result-builder.js) provides `buildFinalPaymentResult(data, { inputRevision, revisionTracker, calculators })` and `aggregatePaymentResult(...)` completely decoupled from DOM.
- Validates the latest snapshot via `validateWorkspace(data, { mode: "calculate" })` and enforces a Global Employment Gate: unverified employment, `"other"` special termination, or `W011` holds all payment lines at `amount: null`. *(Historical Step 5.3 note: uncertain probation/continuous-contract status `W012` initially held `priorWages` and `finalSalary` alongside PILON and Annual Leave; superseded in Stage 6.2.7 — see Section 21.)*
- Reuses existing core calculators (`modules/salary.js`, `modules/notice.js`, `modules/annual-leave.js`, `modules/other-payments.js`, `modules/money.js`) without rewriting formulas. Builds independent lines for `priorWages`, `finalSalary`, `employerPilon`, `statutoryLeave`, `contractualLeave` and each individual Other Payment (`otherPayment:<rowIndex>`), carrying `status`, `amount`, `formula`, `inputs`, `steps`, `issueCodes` and `issues`.
- Aggregates only leaf `calculated` lines in cents via `money.js`. `groups.annualLeave` and `groups.otherPayments` are presentation-only roll-ups (`presentationOnly: true`) that are never double-counted and are suppressed (`null`) under any blocking Error.
- Implements H04 precedence strictly: Blocking Error (`error`, `total: null`) → All Not Applicable (`reviewRequired`, `total: null`) → Unresolved Entitlements with 0 Calculated lines (`reviewRequired`, `total: null`) → Unresolved Entitlements with ≥1 Calculated line (`reviewRequired`, `Calculated Subtotal`) → Gross Resolved with Deduction and/or Payment Release Review (`reviewRequired`, `Gross Final Payment`) → Gross Resolved and cleared (`completed`, `Gross Final Payment`).
- Emits `W005` (MPF not calculated automatically) in `result.notices` with `severity: "info"` and `scope: "informational"`, distinct from actual unresolved Deduction Review (`W006`, `W008`), so `W005` never degrades a `completed` result.
- Binds every result to `inputRevision`, rejects stale revisions (`isStale: true`, `ERR_STALE_REVISION`) without overwriting `revisionTracker`, and distinguishes expected domain errors (`SalaryOverpaymentError`, `RangeError`) from unexpected technical errors (`ERR_TECHNICAL`, `hasTechnicalError: true`), suppressing all totals on any error.
- UI result rendering, Calculate, Reset and Copy Summary remain disabled and out of scope for Step 5.3.

## 13. Step 5.4.1 Delivery Boundary — Calculate & Result Rendering

- [app.js](../app.js) enables `#calculate-payment` and wires it to `readFormData()` → `buildFinalPaymentResult(snapshot, { inputRevision, revisionTracker })` → `renderCalculationResult(...)` using the shared `inputRevision` tracker from [ui/verification.js](../ui/verification.js).
- [ui/result-renderer.js](../ui/result-renderer.js) renders the single Result Object across Payment Summary, Calculation Details, Final Payment Worksheet, Calculation Status and Review & Warnings using safe DOM APIs (`createElement`, `textContent`, `replaceChildren`; never `innerHTML`) and `HK$#,##0.00` formatting.
- `null` amounts are never formatted as `HK$0.00`; `Calculated`, `Not Applicable`, `Review Required` and `Error` remain visually and textually distinct. Statutory and contractual annual leave render independently, individual Other Payments render per row, presentation roll-ups are labelled display-only and never double-counted, and all totals/roll-ups are suppressed on Blocking or Technical Errors.
- `W005` MPF informational notice, payment-deadline reminder and reference-only disclaimer render in Review & Warnings without altering `Completed` status.
- Minimum stale-result protection subscribes to `revisionTracker`: any effective calculation/verification/review/row edit immediately clears all rendered amounts and details to `Recalculation Required`, while navigation (`hashchange`) preserves valid rendered results and `renderCalculationResult` rejects stale `inputRevision` objects.
- `#reset-form` and `#copy-summary` remain disabled until Step 5.4.2.

## 14. Step 5.4.2 Delivery Boundary — Result Invalidation & Reset

- [app.js](../app.js) enables `#reset-form` while keeping `#calculate-payment` active and `#copy-summary` disabled for Step 5.4.3.
- When any form data, checkbox, non-default dropdown/review answer, dynamic Other Payments row, or displayed result is present, Reset prompts via `window.confirm`. Cancelling Reset leaves all inputs, verifications, review answers, dynamic rows, active section, `inputRevision` and rendered results untouched.
- Confirmed Reset (or Reset on a blank untouched form) executes `paymentForm.reset()`, `clearOtherPayments()`, `syncFormControls()` (without re-binding event listeners), and `resetVerificationState()` — clearing all inputs and dynamic rows, restoring all 7 Review Checks to `"unsure"` (never `"no"`), restoring all conditional fields to hidden/disabled, resetting Verification Progress to `0 of 6 sections confirmed`, clearing case-specific warnings/results via `renderInitialResultState()` while preserving `W005` and the reference-only disclaimer, and returning to `#employment`.
- `resetVerificationState()` calls `revisionTracker.markInputChanged({ source: "reset", fieldId: "reset-form" })`, clearing any attached `currentResult` and strictly incrementing `inputRevision` monotonically so pre-reset revisions can never be reused, re-attached or rendered.
- All effective input, verification, review and Other Payments list changes invalidate rendered results to `Recalculation Required`, while navigation (`hashchange`) preserves valid results.

## 15. Step 5.4.3 Delivery Boundary — Copy Payment Summary

- [application/summary-formatter.js](../application/summary-formatter.js) provides DOM-decoupled `isCopyEligible()` and `formatPaymentSummary()`, reusing the current Result Object without recalculating any amounts.
- Copy eligibility requires a current non-stale, non-technical-error Result Object whose `inputRevision` matches the active revision, with `status` in `["completed", "reviewRequired"]` and a finite non-negative `grossFinalPayment` or `calculatedSubtotal` amount (accepting verified `0`, rejecting `Error`, `null` totals, stale results, and uncalculated states). Eligibility is re-checked on every copy execution regardless of button `disabled` state.
- Plain-text summary includes FinalPay HK version, Employment Summary (with informational length of service), Calculation Status, Gross Final Payment (explicitly not Net Payment or release approval) or Calculated Subtotal (explicitly incomplete entitlements), leaf payment breakdown (`—` for unknown, distinct `Not Applicable`), display-only group roll-ups marked not added again, all Review Issues & Warning IDs, `W005` MPF informational notice, payment-deadline reminder and Reference Only Disclaimer.
- [ui/copy-summary.js](../ui/copy-summary.js) prefers `navigator.clipboard.writeText`, shows `"Payment summary copied to clipboard."` only after the promise resolves while the revision is still current (guarding against stale async completion), and provides a revision-bound read-only manual copy `<textarea>` fallback on permission denial, clipboard error, or unavailable API. No external network calls or `localStorage` writes occur.
- Input edits and Reset immediately disable Copy Summary, clear copy status, and clear/hide manual copy text; navigation preserves valid copy eligibility.

## 16. Step 5.5 Delivery Boundary — Technical Debt, Documentation & v0.8.0 Development

- **L02 Portable Test Runners**: Added [tests/run-node-tests.mjs](../tests/run-node-tests.mjs) (with [tests/node-esm-loader.mjs](../tests/node-esm-loader.mjs)) and [tests/run-chrome-tests.mjs](../tests/run-chrome-tests.mjs). Both run from repository-relative paths with zero third-party packages. The independent audit identified false-pass and timeout gaps in this baseline.
- **L01 Documentation Consistency**: Reconciled [README.md](../README.md), [CHANGELOG.md](../CHANGELOG.md), [REQUIREMENTS.md](REQUIREMENTS.md), [BUSINESS_RULES.md](BUSINESS_RULES.md), [VALIDATION_CONTRACT.md](VALIDATION_CONTRACT.md) and [TEST_CASES.md](TEST_CASES.md) so version labels (`v0.8.0 Development`), warning IDs (`W001–W018`), F001–F020 statuses and test records are mutually consistent without altering legal review gates or manual UAT status.
- **v0.8.0 Development Positioning**: Feature Complete Development Prototype across all 15 Must Have features (F001–F015) and implemented Should Have features (F016, F017, F020). Not production ready; Stage 6 manual UAT, real OS clipboard verification and independent legal review remain required before any production consideration.

## 17. Step 6.1.1 Delivery Boundary — Test Runner Reliability

The runners require a structured completion report and verify the reported IDs and outcomes against an independent manifest. Runtime errors, missing results, and timeouts fail the run. The runner protocol applies to unit suites and inline browser integration pages, including the form-controls diagnostic. See [TEST_CASES.md](TEST_CASES.md) for controls and verification evidence.

## 18. Step 6.1.2 Delivery Boundary — Payment Eligibility & Date Controls

- **S6-H01 — Other Payments Per-Row Verification** ([other-payments-validation.js](../application/other-payments-validation.js)): Every individual payment row must have explicit per-row verification (`row.verified === true`) to qualify for calculation. Section completeness (`otherPayments.verified`) controls list completeness (`W013`) only and never substitutes for individual row accuracy verification. Duplicate (`W014`) and cross-module overlap (`W017`) controls remain active.
- **S6-H02 — Calendar Days Employed Intersection Cap** ([input-validation.js](../application/input-validation.js)): `getEmployedCalendarDaysInMonth(startDate, terminationDate, payrollMonth)` computes the inclusive date-only calendar-day intersection of employment dates and the final payroll month. For Calendar Days partial months where payroll month matches termination month and dates are valid, `payableDays` exceeding that intersection emits `ERR004` without auto-modifying user inputs. Payroll-month mismatch review (`W018`) is preserved, and Fixed 30, Working Days and Custom methods are not capped by this rule.
- **S6-M02 — Notice Date Before Employment Start** ([notice-validation.js](../application/notice-validation.js)): When notice was given and `noticeDate < employment.startDate`, `validateNotice` emits an Entitlement Review (`reason: "noticeDateBeforeStartDate"`) holding PILON at `reviewRequired` (`amount: null`). Existing `noticeDate > employment.terminationDate` (`ERR001`) and pending legal review on BR014 (`noticeGiven === "no"`) remain unchanged.
- **S6-M07 — Special Termination Circumstances Global Hold** ([result-builder.js](../application/result-builder.js)): `Yes`, `Unsure` or unanswered Special Termination Circumstances emit `W011`. Under conservative application policy (not a statutory eligibility determination), any active `W011` holds all payment items at `reviewRequired` (`amount: null`, preserving blocking `error` precedence where present), suppresses Gross and Subtotal (`total: null`), and disables Copy Summary. Answering `No` clears `W011` only and never substitutes for other verification checks.

## 19. Step 6.1.3 Delivery Boundary — Numerical Precision & Result Integrity

- **S6-M01 — Exact Decimal Precision & Underflow Rejection** ([modules/money.js](../modules/money.js), [ui/input-reader.js](../ui/input-reader.js), [application/validation-helpers.js](../application/validation-helpers.js)): `ui/input-reader.js` preserves raw `numericInputText` for salary days/divisors, PILON quantities/wages, and annual leave days/rates. `isExactNumberRepresentation(value, raw)` verifies exact decimal equivalence against the parsed JS `Number`, rejecting IEEE-754 precision loss (such as `690.00499999999999` rounding to `690.005`), silent truncation (`15.0000000000000001`), and positive underflow to zero (`1e-325`) with `ERR003` / `ERR004` in both Entry and Calculate modes, while retaining normal high-precision rates (`21000.1234`, `700.125`) and Round Half Up policy.
- **S6-M03 — Shared Entry & Calculate Range / Overflow Checks** ([input-validation.js](../application/input-validation.js), [notice-validation.js](../application/notice-validation.js), [annual-leave-validation.js](../application/annual-leave-validation.js), [other-payments-validation.js](../application/other-payments-validation.js)): Entry and Calculate modes share the core calculator / `money.js` `Number.MAX_SAFE_INTEGER` cent overflow boundaries (without arbitrary salary caps), emitting `ERR003` so overflowing Salary (`F001 + F002`), PILON, Annual Leave, or Other Payments cannot mark sections Confirmed.
- **S6-M04 — Clipboard In-Flight Lock & Timeout Guard** ([ui/copy-summary.js](../ui/copy-summary.js), [ui/verification.js](../ui/verification.js), [app.js](../app.js)): An explicit `copyInFlight` lock blocks duplicate writes and temporarily disables state-changing controls (Calculate, Reset, form edits and Other Payments add/remove) with a clear status message while `navigator.clipboard.writeText` is pending, restoring exact previously-enabled controls on settle or after a configurable timeout (default 5,000 ms) to prevent permanent UI deadlock. **Technical limitation**: the Web Clipboard API provides no cancellation or `AbortSignal` mechanism, so an already-initiated native clipboard write cannot be recalled if it settles after timeout; the app restores UI controls, ignores late success notifications via `copyAttemptId` + `inputRevision`, and provides a revision-bound manual copy fallback.
- **S6-M05 — Atomic Calculate Error Integrity & `groups: null` Safety** ([app.js](../app.js), [application/data-dependencies.js](../application/data-dependencies.js), [application/result-builder.js](../application/result-builder.js), [ui/result-renderer.js](../ui/result-renderer.js)): `handleCalculate()` immediately revokes `currentResult` (`clearCurrentResult()`), `latestSnapshot`, manual fallback and Copy eligibility before reading the form, and publishes a copyable result only after `readFormData()`, `buildFinalPaymentResult(..., { autoAttach: false })` and `renderCalculationResult()` all succeed without error. Any failure path clears all prior state and totals, and `result-renderer.js` / `summary-formatter.js` handle `groups: null` safely without throwing.

## 20. Step 6.1.4 Delivery Boundary & Stage 6.1 Complete Findings Register

- **S6-L01 — Custom Proration Basis Display** ([application/result-builder.js](../application/result-builder.js), [ui/result-renderer.js](../ui/result-renderer.js)): Verified Custom Proration Basis is preserved in `finalSalary.calculation.inputs.prorationBasis` and displayed safely via `textContent` in both Calculation Details and Final Payment Worksheet without altering calculation formulas.
- **S6-L02 — Shared Date-Only Length of Service** ([modules/date-utils.js](../modules/date-utils.js), [ui/result-renderer.js](../ui/result-renderer.js), [application/summary-formatter.js](../application/summary-formatter.js)): Eliminated duplicated month/year splitting logic; `getInclusiveCalendarDays()` and `formatInformationalLengthOfService()` compute inclusive UTC calendar days labelled explicitly as informational only (not a statutory service determination).
- **S6-L03 — Firefox Payroll Month Compatibility** ([index.html](../index.html), [application/input-validation.js](../application/input-validation.js)): Added `placeholder="YYYY-MM"`, `pattern`, and inline `YYYY-MM` help/error guidance for browsers without a native month picker, verified in Firefox 149 Headless.
- **S6-L04 — Documentation Consistency**: Reconciled `README.md`, `CHANGELOG.md`, `docs/REQUIREMENTS.md`, `docs/BUSINESS_RULES.md`, `docs/VALIDATION_CONTRACT.md` and `docs/TEST_CASES.md`, clearly separating historical step notes from active Stage 6.1 policies while retaining all pending legal review gates, manual UAT items and the S6-M04 Residual Risk.

### Stage 6.1 Audit Findings Summary (14/14 Remediated)

| Finding | Step | Status | Active Policy / Residual Risk |
|---|---|---|---|
| `S6-H01` Other Payments per-row verification | 6.1.2 | Closed | Every row requires `row.verified === true`; section completeness controls `W013` only. |
| `S6-H02` Calendar Days employed intersection cap | 6.1.2 | Closed | Date-only inclusive employed calendar-day cap (`ERR004`) when payroll month == termination month (Calendar Days only). |
| `S6-H03` Test runner false-pass / manifest enforcement | 6.1.1 | Closed | Structured completion protocol verified against independent `tests/test-manifest.mjs`. |
| `S6-M01` Exact numeric precision & underflow rejection | 6.1.3 | Closed | Raw `numericInputText` checked via `isExactNumberRepresentation`; rejects `690.00499999999999` rounding and `1e-325` underflow (`ERR003`/`ERR004`). |
| `S6-M02` PILON notice date before start date | 6.1.2 | Closed | `noticeDate < startDate` triggers Entitlement Review (`amount: null`); `ERR001` & pending BR014 preserved. |
| `S6-M03` Shared Entry & Calculate overflow checks | 6.1.3 | Closed | `Number.MAX_SAFE_INTEGER` cent overflow checks shared across Entry & Calculate (`ERR003`); overflowing sections cannot confirm. |
| `S6-M04` Clipboard in-flight lock & timeout guard | 6.1.3 | Closed with Residual Risk | Explicit `copyInFlight` lock + 5,000 ms timeout + manual fallback. **Residual Risk**: native Web Clipboard API cannot cancel an already-initiated write if it settles after timeout. |
| `S6-M05` Atomic Calculate error state & `groups: null` | 6.1.3 | Closed | Calculate revokes prior result/copy at start, publishes only after render succeeds, and handles `groups: null` safely. |
| `S6-M06` Runner timeout & process-tree cleanup | 6.1.1 | Closed | Configurable `FINALPAY_TEST_TIMEOUT_MS` / `FINALPAY_CHROME_VIRTUAL_TIME_MS` and worker/browser termination. |
| `S6-M07` Special Termination Circumstances global hold | 6.1.2 | Closed | `Yes`/`Unsure`/unanswered `W011` conservatively holds all items (`total: null`, Copy disabled); `No` clears `W011` only. |
| `S6-L01` Custom Proration Basis display | 6.1.4 | Closed | Carried in Result Object and rendered safely as plain text in Details & Worksheet. |
| `S6-L02` Inclusive calendar-day Length of Service | 6.1.4 | Closed | Shared `modules/date-utils.js` inclusive calendar-day count, explicitly informational only. |
| `S6-L03` Firefox `YYYY-MM` payroll month compatibility | 6.1.4 | Closed | `YYYY-MM` placeholder, help text and validation guidance verified in Firefox 149 Headless. |
| `S6-L04` Cross-document consistency | 6.1.4 | Closed | All six project documents aligned to current active policies with historical records clearly distinguished. |

## 21. Stage 6.2.7 Delivery Boundary — Legal Review Remediation

See [LEGAL_REVIEW.md](LEGAL_REVIEW.md) for full official guidance references, statutory vs software-control distinctions, and unresolved legal review gates.

- **Global Employment Gate (`W012` refinement)** ([validation-coordinator.js](../application/validation-coordinator.js), [result-builder.js](../application/result-builder.js)): When *only* probation or continuous-contract status is `Unsure` (`W012`), independently verified `F001` (`priorWages`) and `F002` (`finalSalary`) — alongside independently verified `F005` rows — may contribute to a `Calculated Subtotal`. `F003` (`employerPilon`) and `F004` (`statutoryLeave`, `contractualLeave`) remain conservatively held (`reviewRequired`, `amount: null`), `W012` remains active in `issues`, and `Completed` status is strictly prohibited. Unverified Employment Information, invalid employment dates, `"other"` termination reason, and `W011` Special Termination Circumstances continue to hold **all** payment items (`total: null`, Copy disabled).
- **Average Wages Reference Information** ([modules/date-utils.js](../modules/date-utils.js), [result-builder.js](../application/result-builder.js), [ui/form-controls.js](../ui/form-controls.js), [ui/result-renderer.js](../ui/result-renderer.js), [application/summary-formatter.js](../application/summary-formatter.js)): Pure date-only helpers (`getAverageWagesReferencePeriod`, `getPilonAverageWagesReference`, `getStatutoryLeaveAverageWagesReference`, `formatAverageWagesReferenceText`) display informational 12-preceding-full-calendar-month reference periods (or shorter employment period when `startDate` falls within the window) for PILON (Notice Given Date when notice given; Employment Termination Date under `BR014` when no notice given) and Statutory Annual Leave (Employment Termination Date under `BR021`). Same-month join/terminate, missing, invalid, or reversed dates produce a Manual Review prompt (`periodStart: null`, `periodEnd: null`) and never fabricate dates. Included in live input banners, Result Object (`averageWagesReferences` and per-line `averageWagesReference`), Calculation Details, Final Payment Worksheet, and Copy Summary without auto-computing AMW/ADW or relaxing HR verification (`W003`, `notice-basis-verified`).
- **F018 HR Guidance & F019 Official Reference Links** ([index.html](../index.html), [styles.css](../styles.css)): Added concise inline help and expandable `<details class="hr-guidance">` notes across Sections 01–06 covering continuous contract (2026-01-18 "468" vs pre-2026-01-18 "418"), probation/notice rules, overdue wage interest, proration/minimum wage/paid leave, statutory wages & disregarding provisions, normally payable days vs working days, statutory annual leave/pro-rata/Common Leave Year/fractional days, SP/LSP & 2025-05-01 offsetting transition, MPF Relevant Income vs Gross Final Payment, 7-day payment deadline & exceptions, and IR56F/IR56G/withholding/Letter of Release — without turning any guidance into automatic legal judgments. Added 9 static, offline-safe official reference links (`target="_blank" rel="noopener noreferrer"`) with zero external auto-loading, tracking, or form-data transmission.
- **Other Payments & Review Wording** ([index.html](../index.html), [other-payments-validation.js](../application/other-payments-validation.js), [review-validation.js](../application/review-validation.js)): Explicitly prohibited entering SP/LSP, MPF offsetting, deductions or employee-payable PILON as Other Payments, with **no keyword-based legal inference** on descriptions; required HR supported-gross scope verification; preserved `W001`/`W002` Entitlement Review; updated `#end-of-year-review` (`W007`) to ask whether any *unincluded* End-of-Year Payment entitlement still requires review; retained `W005` informational notice, `W010` Payment Release Review, and `S6-M04` Residual Risk.

## 22. Stage 6.3.1 Delivery Boundary — F021 Synthetic Sample Data

- **Reusable Synthetic Fixture & Loader** ([application/sample-data.js](../application/sample-data.js), [ui/sample-loader.js](../ui/sample-loader.js), [ui/other-payments.js](../ui/other-payments.js)): `createUat001SampleFixture()` returns independent deep-cloned fictional `UAT001` sample data (`HK$37,600.00` when calculated) without hardcoding test data in [app.js](../app.js) and without altering normal blank-form defaults (`0 of 6 sections confirmed`, all 7 Review Checks defaulting to `unsure`).
- **Safety, Validation & Revision Control** ([app.js](../app.js), [ui/verification.js](../ui/verification.js), [ui/copy-summary.js](../ui/copy-summary.js)): `#load-sample-data` loads in one click on a blank form and prompts via `window.confirm` when existing inputs, active sample data, or displayed results exist (Cancel preserves all state untouched). Loading clears previous dynamic rows (preventing duplicate rows on repeated loads), resets prior results and Copy eligibility, synchronizes conditional fields and reference banners, increments `inputRevision` via `notifySampleDataLoaded()`, and evaluates Verification Progress through real `validateWorkspace(..., { mode: "entry" })` without injecting a Result Object—requiring an explicit Calculate click to produce results. During `copyInFlight`, `#load-sample-data` is disabled and guarded against execution.
- **Persistent Synthetic Marker** ([index.html](../index.html), [ui/result-renderer.js](../ui/result-renderer.js), [application/summary-formatter.js](../application/summary-formatter.js)): Displays `#sample-data-banner` across workspace sections, emits an informational `[Sample Data]` line in Review & Warnings, and includes a Synthetic Sample Data marker in Copy Summary. Subsequent edits invalidate dependent verifications and stale results normally while **retaining** the Synthetic Sample Data marker (`modified`) until `Reset Form` clears all inputs, rows, and sample flags. No data is persisted or transmitted.

## 23. Stage 6.5–6.6 Status Note — Portfolio Release Readiness

- Manual UAT outcomes (including real OS clipboard paste verification) are recorded in [MANUAL_UAT.md](MANUAL_UAT.md), and the consolidated Portfolio Release vs Production Payroll Readiness assessment (`F001–F021` implemented, `F022–F024` formally Deferred, `S6-M04` Residual Risk, average-wages informational reference period scope clarification, physical handheld/screen-reader limits, and pending professional legal review) is documented in [RELEASE_READINESS.md](RELEASE_READINESS.md).
