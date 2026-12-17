# Test Cases — baseline v1.0

All cases use synthetic data. The baseline TC table lists expected results and retains its original execution status. Step-specific automated evidence appears below. Assume valid unrelated inputs unless specified. Dates and eligibility for full UAT must be confirmed independently.

| ID | Scenario / input | Expected result | Status |
|---|---|---|---|
| TC001 | Partial month 20,000 / 30 × 15; paid 0 | 10,000.00 | Not run |
| TC002 | Full normal month; salary 20,000; paid 0 | 20,000.00 | Not run |
| TC003 | Paid entire due basic salary | 0.00 | Not run |
| TC004 | First probation month ordinary termination; no greater contractual obligation assumed | No statutory PILON; HR verifies applicability | Not run |
| TC005 | Verified AMW 21,000 × 1 whole month | 21,000.00 | Not run |
| TC006 | Verified ADW 700 × 7 normally payable days | 4,900.00 | Not run |
| TC007 | Statutory days 5 × ADW 690 | 3,450.00 | Not run |
| TC008 | Paid salary exceeds due salary | Manual review, no automatic recovery | Not run |
| TC009 | Start date after end date | ERR001, no misleading total | Not run |
| TC010 | Partial-month divisor zero | ERR004 | Not run |
| TC011 | Potential LSP | W002, subtotal | Not run |
| TC012 | Required average wages unverified | W003, Review Required | Not run |
| TC013 | Employee-payable PILON | W006, no automatic deduction | Not run |
| TC014 | No notice given | Proposed termination reference date; legal verification pending (BR014) | Not run |
| TC015 | Possible IR56G | Tax clearance warning | Not run |

## UAT001 — numeric acceptance fixture
Assume lawful verified proration policy and inputs, employer-payable whole-month notice, verified leave entitlement and averages; no other missing gross entitlement.

| Input | Value |
|---|---:|
| Monthly basic salary | 20,000 |
| Divisor / payable days | 30 / 15 |
| Salary already paid | 2,000 |
| Previous outstanding wages | 1,000 |
| PILON average monthly wages / months | 21,000 / 1 |
| Accrued / pro-rata statutory AL days | 3 / 2 |
| AL average daily wages | 690 |
| Additional contractual AL days / daily rate | 1 / 650 |
| Verified commission / bonus | 1,500 / 2,000 |

Expected F001 1,000; F002 8,000; F003 21,000; F004 4,100; F005 3,500; F006 **HK$37,600.00** before deductions. Numeric fixture only, not a full legal/eligibility case. Add dates, probation and continuous contract status, verified notice and all eligibility answers before full end-to-end UAT.

## Further test design (pending)
Blank vs explicit zero, leap February, 31-day month/fixed 30 incompatibility, fractional leave, half-cent rounding, partial-month notice review, unsupported entitlement and unanswered checks, reset, stale result/copy, duplicate payments, zero payment, browser/network privacy, and complete AC001–AC018 coverage. No live employee information.

## Step 5.2.1 — Employment & Salary regression evidence

Executed on 2026-12-15 using a local HTTP server and Chrome headless. All nine existing test pages passed, **207/207** assertions: Employment/Salary validation 45/45, salary arithmetic 34/34, input reader 17/17, form controls diagnostic 8/8, money 20/20, notice 19/19, annual leave 20/20, other payments 20/20, and aggregation 24/24. The seven JavaScript suites also passed 182/182 in Node.js, counted separately.

| Validation contract criteria | Evidence and limits |
|---|---|
| VC02–VC04 | AV023–AV027 verify required blanks in Calculate mode, blank/invalid/zero separation, and inactive Full Month fields. IR013–IR017 cover browser input precision, Custom input, its verification invalidation, and unchanged average-wage precision. |
| VC05, VC13–VC14 | AV028–AV038 cover month lengths and century leap years, Calendar Days mismatch or automatic divisor, verified methods and Custom basis, and payroll and employment-date inconsistencies. |
| VC12 | AV039–AV045 and SAL032–SAL034 cover salary precision, conversion loss, verified zero, and the F002 cent boundary and overpayment review signal. The historical full-month fixture now runs through the last day of its payroll month. Existing Expected Results were retained, including the historical money-rounding tests. |

The Calculate, Reset and Copy Summary workflow was not exercised end to end. PILON, Annual Leave and aggregation suites verified their existing behaviour only. The newly recorded PILON policies, cross-section verification and subtotal display remain future integration work.

## Step 5.2.2 — PILON & Annual Leave regression evidence

Executed on 2026-12-15 with synthetic inputs. Chrome headless passed **252/252** assertions across all ten test pages. Node.js passed **220/220** assertions across eight JavaScript suites, counted separately. Existing expected results were retained.

| Suite | Checks |
|---|---|
| NV01–NV21 | Paying-party outcomes and review scopes, conditional invalid or missing dates, date order and the no-notice basis gate. Checks month/day/week mapping, zero and unsupported quantities, negative or invalid values, high-precision wages, and Entry versus Calculate. |
| LV01–LV13 and AL021–AL024 | Independent statutory and contractual outcomes, separate fractional accrued and pro-rata days, zero days without rates, unknown days, positive days with unusable rates, and preservation of existing arithmetic. |
| IR018–IR024 | Browser controls, ignored disabled fields, no-notice confirmation and invalidation, blank notice date not counted as verified, and statutory edits preserving contractual verification. |

These checks do not exercise the end-to-end calculation or release workflow. Validation and calculation are called from test pages and the relevant validation gates are exercised through displayed verification progress.

## Step 5.2.3 — Other Payments & Review regression evidence

Executed on 2026-12-15 with synthetic inputs. Chrome headless passed **285/285** assertions across all eleven test pages. Node.js passed **243/243** assertions across nine JavaScript suites, counted separately. Existing expected results were retained.

| Suite | Checks |
|---|---|
| OV01–OV16 | Empty list, required fields, zero and invalid amounts, exact currency precision, group and independent row evidence, staged duplicate matching and HR approval, and no automatic merge. Exercises the Other Payments part of VC03 and VC11. |
| RV01–RV07 | All checklist values, unrecognised choices, the three review scopes, reference to employee-payable PILON without a second W006, and no tax deduction data. Exercises the validation part of VC07 and VC08. |
| IR025–IR034 | Missing payment details block section confirmation, duplicate candidates block progress, approval preserves separate payment rows, edits and row changes clear confirmations, and the checklist uses PILON and tax release issues when counting progress. |

Cross-module overlap verification in VC11 and the end-to-end result and invalidation flows remain pending. Existing calculator regression tests do not constitute verification of a new Result Builder.

## Step 5.2.4 — Verification & Data Dependencies regression evidence

Executed on 2026-12-15 with synthetic inputs. Chrome headless passed **323/323** assertions across all twelve test pages. Node.js passed **269/269** assertions across ten JavaScript suites, counted separately.

| Suite | Checks |
|---|---|
| VD01–VD24 | Unified workspace validation and all-six-section H01 progress rules, Other Payments individual accuracy versus section completeness (`W013`) and duplicate independence (`W014`), cross-module overlap gates (`W015`–`W017`) and applicability boundaries, equal amounts not auto-flagged, centralized M04 dependency targets for all six sources, `createInputRevisionTracker` stale-result rejection, canonical item IDs, single `W006`, and warning IDs `W009`–`W018`. |
| OV04 (aligned to PO completeness policy), OV17–OV18 | Individually verified rows retain subtotal `calculationInput` while unchecked section completeness holds the section in `reviewRequired` (`W013`), and completeness never clears duplicate warnings (`W014`). |
| IR027, IR032 (aligned to Step 5.2.4 controls), IR035–IR046 | Browser verification that blank/invalid Employment & Salary cannot confirm progress (VC02), conditional F001/F002, statutory leave and core-payment overlap controls (VC11), Other Payments completeness versus row eligibility, M04 invalidation across Employment, Salary, Notice, Statutory Leave, Contractual Leave and Other Payments while preserving unaffected confirmations (VC10), navigation preserving `inputRevision`, and disabled result actions. |

Final Payment Result Builder, full gross/subtotal rendering, Calculate, Reset and Copy Summary remain pending for the next step.

## Step 5.3 — Final Payment Result Builder regression evidence

Executed on 2026-12-15 with synthetic inputs. Chrome headless passed **351/351** assertions across all thirteen test pages. Node.js passed **297/297** assertions across eleven JavaScript suites, counted separately.

| Suite | Checks |
|---|---|
| RB01–RB28 | UAT001 numeric acceptance fixture (HK$37,600.00, VC01), full-month with Not Applicable PILON/Other Payments, partial review subtotal and qualified zero subtotal (VC06), all unknown (`null` total), all Not Applicable (`null` total), verified zero gross and unanswered checklist block (VC03/VC07), F002 overpayment boundary and exclusion without recovery (VC12), Blocking Error precedence over Review (VC09), Deduction-only (`W006`/`W008`), Payment Release-only (`W010`) and combined multi-scope reviews (VC08), Other Payments unconfirmed completeness (`W013`) and duplicate holds (`W014`, VC11), cross-module overlap holds (`W015`–`W017`), independent statutory/contractual leave, zero leave days with blank rates and weekly PILON (VC15), high-precision rates and anti-double-counting leaf sum, proration method policies (VC13), payroll/date mismatches (VC14), Global Employment Gate, `inputRevision` stale rejection, technical vs domain errors, aggregation overflow protection, and informational `W005` MPF scope notice separation. |

UI result rendering, Calculate, Reset and Copy Summary end-to-end browser flows remain pending for the next step.

## Step 5.4.1 — Calculate & Result Rendering regression evidence

Executed on 2026-12-15 with synthetic inputs. Chrome headless passed **367/367** assertions across all fourteen test pages. Node.js passed **297/297** assertions across eleven JavaScript suites, counted separately.

| Suite | Checks |
|---|---|
| CR01–CR16 | Live browser UAT001 form entry and Calculate producing HK$37,600.00 across Payment Summary, Calculation Details and Final Payment Worksheet without double counting, formula/input/step display, `W005` informational notice with `Completed` status, unverified statutory leave producing Calculated Subtotal (`HK$34,150.00`), Deduction-only (`W008`) and Payment Release-only (`W010`) retaining Gross Final Payment, Blocking Error suppressing totals across all regions, verified zero versus Not Applicable versus unknown Review Required distinction, immediate stale-result clearing (`Recalculation Required`) on input edit, navigation preserving valid rendered results, recalculation after fixing inputs, XSS-safe plain-text rendering of malicious payment descriptions, stale `inputRevision` rejection, unchecked Other Payments completeness (`W013`), reference-only/payment-deadline disclaimers, and disabled Reset/Copy Summary controls. |
| IR046 (aligned to Step 5.4.1) | Confirms `#calculate-payment` is enabled while `#reset-form` and `#copy-summary` remain disabled. |

Reset and Copy Summary end-to-end flows (AC014, AC015, VC16) remain pending for Step 5.4.2.

## Step 5.4.2 — Result Invalidation & Reset regression evidence

Executed on 2026-12-15 with synthetic inputs. Chrome headless passed **384/384** assertions across all fifteen test pages. Node.js passed **298/298** assertions across eleven JavaScript suites, counted separately.

| Suite | Checks |
|---|---|
| RI01–RI16 | Blank form Reset (no confirm prompt), partially filled Reset, Completed/Subtotal/Error Result Reset, Cancel Reset leaving all state untouched, all 15 verification checkboxes cleared and all 7 Review Checks restored to `unsure`, dynamic rows and duplicate/core-overlap controls cleared, all 22 conditional fields restored to hidden/disabled, monotonic `inputRevision` rejecting pre-reset results, recalculating a new HK$22,200.00 case after Reset with zero leakage, repeated Reset without listener duplication, verification/review/row-add/row-remove result invalidation (VC10, AC016), navigation preservation, and button states (`Calculate` + `Reset` enabled, `Copy Summary` disabled). |
| VD25 | `createInputRevisionTracker` reset event clears `currentResult`, monotonically increments revision, and rejects re-attaching pre-reset results. |
| IR046, CR16 (aligned to Step 5.4.2) | Confirms `#calculate-payment` and `#reset-form` are enabled while `#copy-summary` remains disabled. |

Copy Summary end-to-end flows (AC015, copy portion of VC16) remain pending for Step 5.4.3.

## Step 5.4.3 — Copy Payment Summary regression evidence

Executed on 2026-12-15 with synthetic inputs (using a **simulated** Clipboard API in browser tests; real OS clipboard verification remains manual). Chrome headless passed **416/416** assertions across all seventeen test pages. Node.js passed **314/314** assertions across twelve JavaScript suites, counted separately.

| Suite | Checks |
|---|---|
| SF01–SF16 | Completed Gross summary (UAT001), Calculated Subtotal with incomplete note, Deduction-only (`W006`/`W008`), Payment Release-only (`W010`), multi-scope reviews, verified zero (`HK$0.00`) vs Not Applicable, unknown amount shown as `—` (never `HK$0.00`), Blocking Error / no-total / stale-revision / technical-error rejection, non-recalculation with display-only roll-ups, unchecked Other Payments completeness (`W013`), `W005` scope notice, plain-text safety, and negative/`NaN` amount guards. |
| CS01–CS16 (simulated Clipboard API) | Disabled uncalculated state and forced-click rejection, Completed UAT001 copy, Calculated Subtotal copy (VC16), Deduction & Payment Release review copy, verified zero copy, Blocking Error and no-calculable-amount copy blocking, immediate copy revocation and feedback clearing on edit/Reset (AC016, VC16), navigation preserving copy eligibility, recalculation copying updated result, permission denied (`NotAllowedError`), generic clipboard failure and unavailable Clipboard API manual fallback bound to `inputRevision`, async stale-revision race protection, and zero `localStorage` usage. |
| CR16 (aligned to Step 5.4.3) | Confirms `#calculate-payment`, `#reset-form` and `#copy-summary` are all enabled when a valid Calculated Subtotal is displayed (`IR046` and `RI16` continue verifying `#copy-summary` is disabled when uncalculated or reset). |

Real OS system clipboard paste verification and full manual UAT remain pending Product Owner execution.

## Step 5.5 — Portable Test Runners & v0.8.0 Development regression evidence

### Repeatable test runner usage (L02)
- **Requirements**: Node.js 18+ for Node suites; Node.js 18+ and Google Chrome or Chromium (`CHROME_PATH` optional) for Chrome Headless suites. Zero external packages or personal paths required. See Step 6.1.1 below for the current failure and timeout controls.
- **Node.js command**: `node tests/run-node-tests.mjs`
- **Chrome Headless command**: `node tests/run-chrome-tests.mjs`

### v0.8.0 Development release verification (2026-12-15)
Executed via the repository runners above with synthetic inputs (Copy Summary browser suite uses a simulated Clipboard API):
- **Chrome Headless (17 pages)**: **416/416 passed** (`money` 20, `salary` 34, `notice` 19, `annual-leave` 24, `other-payments` 20, `final-payment` 24, `input-validation` 45, `notice-leave-validation` 34, `other-review-validation` 25, `verification-dependencies` 25, `result-builder` 28, `summary-formatter` 16, `input-reader` 46, `calculate-rendering` 16, `reset-invalidation` 16, `copy-summary` 16, `form-controls` 8).
- **Node.js (12 suites)**: **314/314 passed** (all 12 `.test.js` suites, counted separately).
- **Pending manual verification (Stage 6)**: Manual end-to-end execution of `TC001–TC015`, `UAT001`, real OS system clipboard paste verification, multi-viewport visual checks, and independent Hong Kong legal review.

## Step 6.1.1 — Test Runner Reliability (S6-H03, S6-M06)

Both commands use [test-manifest.mjs](../tests/test-manifest.mjs) as the independent list of expected suites and test IDs. When adding or renaming a test, update the manifest alongside the test. [test-utils.js](../tests/test-utils.js) records each ID and boolean outcome and publishes an explicit completion signal. The runner derives the counts from these records and requires the exact manifest IDs. Exceptions, unhandled rejections, failed assertions, incomplete output, and invalid records yield a non-zero exit code. The inline form-controls test retains the same eight assertions, now with stable IDs for each field and payroll period.

- Node isolates each suite in a child process. The parent enforces the deadline and checks the child exit status and structured result.
- Chrome captures browser errors in the test page and its application iframe. It reads the structured result after the browser exits and checks for failed local HTTP requests.
- Set `FINALPAY_TEST_TIMEOUT_MS` to override the 30,000 ms wall-clock deadline per suite or page. For Chrome, `FINALPAY_CHROME_VIRTUAL_TIME_MS` overrides the 5,000 ms virtual-time budget. Running out of either budget without a complete result fails the page.

Run the protocol and process deadline regression checks with `node --test tests/runner-protocol.test.mjs`. These checks are counted separately from the payroll regression suites.

### Verification on 2026-12-15

| Check | Observed result |
|---|---|
| Node.js 18.17.1 regression | 314/314 across 12 suites, exit 0 |
| Chrome 159 Headless regression | 416/416 across 17 pages, exit 0. Clipboard API simulated |
| Runner protocol and deadline checks | 8/8, exit 0 |
| Node fault injection in temporary copies | Failed assertion, missing suite or loader, timeout, missing or wrong IDs, duplicate IDs, contradictory output, incomplete completion state, late exception, and late unhandled rejection all returned exit 1. The timeout fixture confirmed both its worker and child were terminated |
| Chrome fault injection in temporary copies | Failed assertion, missing HTML or module, missing Chrome binary, wall timeout, virtual-time expiry without completion, partial output followed by a crash, duplicate or wrong IDs, late exception, and unhandled rejection in the test page or application iframe all returned exit 1. The wall timeout fixture verified process tree termination and profile removal |

The fault injection used synthetic fixtures on macOS. Linux and Windows process cleanup were not exercised in this step.

## Step 6.1.2 — Payment Eligibility & Date Controls (S6-H01, S6-H02, S6-M02, S6-M07)

Executed on 2026-12-15 with synthetic inputs via the hardened manifest-verified runners (`tests/test-manifest.mjs` updated alongside new assertions).

| Check | Observed result |
|---|---|
| Node.js regression (`node tests/run-node-tests.mjs`) | **331/331** across 12 suites, exit 0 |
| Chrome Headless regression (`node tests/run-chrome-tests.mjs`) | **437/437** across 17 suites, exit 0 (Clipboard API simulated) |
| Runner protocol tests (`node --test tests/runner-protocol.test.mjs`) | **8/8**, exit 0 |

### Added & policy-aligned test coverage

| Suite | Changes |
|---|---|
| `AV028` (aligned), `AV046–AV050` | `AV028` full-month calendar fixture aligned to `terminationDate: YYYY-MM-DD` matching month end under S6-H02; `AV046–AV050` cover inclusive date-only intersection, mid-month hire/termination, single-day employment, leap/non-leap February, payroll-month mismatch preservation (`W018`), and non-application to Fixed 30 / Working Days / Custom. |
| `NV22–NV24` | `noticeDate < startDate` triggers Entitlement Review (`calculationInput: null`), `noticeDate === startDate` boundary passes, `noticeDate > terminationDate` keeps `ERR001`, and BR014 (`noticeGiven: "no"`) remains unchanged. |
| `OV07`, `OV10` (aligned), `OV19–OV20` | Aligned to S6-H01 requiring per-row `verified: true` independent of section completeness; `OV19–OV20` cover completeness + duplicates without row checks and mixed verified/unverified rows. |
| `RB29–RB34`, `SF17` | S6-H01 `HK$20,000` verified salary + `HK$1,500` unverified commission (`Calculated Subtotal HK$20,000`), S6-H02 `ERR004` total suppression, S6-M02 PILON held at `null`, S6-M07 `Yes`/`Unsure`/unanswered `W011` holding all items with `total: null` and blocking `isCopyEligible`, and `No` clearing `W011` only. |
| `IR027` (aligned), `CR17–CR20` | `IR027` checks per-row `.payment-verified` under S6-H01; `CR17–CR20` verify all four findings end-to-end in the live browser form. |

## Step 6.1.3 — Numerical Precision & Result Integrity (S6-M01, S6-M03, S6-M04, S6-M05)

Executed on 2026-12-15 with synthetic inputs via the manifest-verified runners (`tests/test-manifest.mjs` updated alongside new assertions).

| Check | Observed result |
|---|---|
| Node.js regression (`node tests/run-node-tests.mjs`) | **347/347** across 12 suites, exit 0 |
| Chrome Headless regression (`node tests/run-chrome-tests.mjs`) | **460/460** across 17 suites, exit 0 (Clipboard API simulated) |
| Runner protocol tests (`node --test tests/runner-protocol.test.mjs`) | **8/8**, exit 0 |

### Added test coverage

| Suite | Checks |
|---|---|
| `MON021–MON024` | `isExactNumberRepresentation` rejects `690.00499999999999` rounding, `1e-325` / `1e-99999` underflow-to-zero, and `15.0000000000000001` truncation while accepting normal high-precision rates (`21000.1234`, `700.125`, `0.00`, `1e-2`). |
| `AV051–AV052`, `NV25–NV26`, `LV14–LV16`, `OV21`, `VD26–VD27`, `RB35–RB36` | Entry & Calculate rejection (`ERR003` / `ERR004`) of precision loss, day underflow `1e-325`, and cent overflow across Salary (`F001 + F002`), PILON, Statutory/Contractual Leave and Other Payments; overflowing sections cannot show Confirmed; `clearCurrentResult()` unit coverage. |
| `CR21–CR24` | Browser precision loss & underflow rejection, overflowing PILON blocking progress & totals, safe rendering of `groups: null` without throwing, and Audit Report read-form failure clearing prior result, Copy eligibility and manual fallback. |
| `CS15` (updated for S6-M04 timeout-then-late-settle), `CS17–CS19` | Copy in-flight lock blocking duplicate writes/Reset/Calculate/edits and restoring exact previously-enabled controls, timeout unlocking UI with manual fallback and cancellation-limitation notice, and exact simulated clipboard payload verification across two cases. |

## Step 6.1.4 — Calculation Details, Compatibility & Documentation (S6-L01, S6-L02, S6-L03, S6-L04)

Executed on 2026-12-15 with synthetic inputs via the manifest-verified runners (`tests/test-manifest.mjs` updated alongside new assertions), plus a real Firefox 149 Headless compatibility check for `S6-L03`.

| Check | Observed result |
|---|---|
| Node.js regression (`node tests/run-node-tests.mjs`) | **351/351** across 12 suites, exit 0 |
| Chrome Headless regression (`node tests/run-chrome-tests.mjs`) | **467/467** across 17 suites, exit 0 (Clipboard API simulated) |
| Runner protocol tests (`node --test tests/runner-protocol.test.mjs`) | **8/8**, exit 0 |
| Firefox 149 Headless compatibility check (payroll month `YYYY-MM` + Calendar Days) | **4/4**, exit 0 (macOS Gecko/149.0; valid `2026-12`, invalid format `12/2026`, invalid month `2026-13`, placeholder/help hint) |

### Added test coverage

| Suite | Checks |
|---|---|
| `RB37`, `CR25` | `S6-L01` verified Custom Proration Basis preserved in `finalSalary.calculation.inputs` and rendered safely as plain text in both Calculation Details and Final Payment Worksheet without HTML injection or formula changes. |
| `SF18–SF19`, `CR26` | `S6-L02` shared `modules/date-utils.js` inclusive calendar-day counts across same-day (`1`), month-end (`29`), cross-year (`2`), leap year (`366` / `29`), non-leap year (`365`), UAT001 (`1,080`) and invalid/reversed dates (`—`), labelled informational only. |
| `AV053`, `CR27`, Firefox check | `S6-L03` `YYYY-MM` placeholder, help hint, and text-fallback validation rejecting malformed formats (`12/2026`, `2026-2`, `abc`) and invalid months (`2026-00`, `2026-13`) while preserving valid `YYYY-MM` Calendar Days rules. |

## Stage 6.2.7 — Legal Review Remediation

Executed on 2026-12-15 with synthetic inputs via the manifest-verified runners (`tests/test-manifest.mjs` updated alongside new assertions), plus a real Firefox 149 Headless compatibility re-check.

| Check | Observed result |
|---|---|
| Node.js regression (`node tests/run-node-tests.mjs`) | **359/359** across 12 suites, exit 0 |
| Chrome Headless regression (`node tests/run-chrome-tests.mjs`) | **478/478** across 17 suites, exit 0 (Clipboard API simulated) |
| Runner protocol tests (`node --test tests/runner-protocol.test.mjs`) | **8/8**, exit 0 |
| Firefox 149 Headless compatibility check (payroll month `YYYY-MM` + Calendar Days) | **4/4**, exit 0 (macOS Gecko/149.0) |

### Added & policy-aligned test coverage

| Suite | Changes |
|---|---|
| `RB23` (policy-aligned), `RB38` | `RB23` updated for Stage 6.2.7 Section A policy: when only continuous-contract status is `Unsure` (`W012`), verified `F001` (`HK$1,000`) + `F002` (`HK$8,000`) + `F005` (`HK$3,500`) form `Calculated Subtotal HK$12,500.00` while `F003`/`F004` stay `null` and `W012` prevents `Completed`. `RB38` verifies probation `Unsure` (`W012`) permits `F001`/`F002` into Subtotal while unverified employment and `W011` still hold all items (`total: null`). |
| `RB39–RB40`, `SF20–SF21` | Pure date-only 12-month average wages reference period helper and Result Object / Summary Formatter coverage: PILON with notice (`Notice Given Date`) vs no notice (`Termination Date`, `BR014`), distinct PILON vs Statutory AL (`BR021`) periods, shorter employment period (< 12 months), same-month join/terminate (`manualReview`, `periodStart/End: null`), cross-year, leap/non-leap February, invalid/missing/reversed dates (never fabricating dates), and Not Applicable cases. |
| `OV22`, `RV08`, `RB41` | Other Payments & Review controls: no keyword-based legal inference on descriptions, supported-gross scope verification wording, `W001`/`W002` remaining Entitlement Review, unincluded End-of-Year Payment review wording (`W007`), and verified End-of-Year Payment via Other Payments reaching `Completed` without double-counting. |
| `CR28–CR30` | Live browser verification of dynamic `#notice-reference-guidance` & `#leave-reference-guidance` banners, Calculation Details & Worksheet reference period display, `W012` Subtotal vs `W011` global hold, and `F018` HR Guidance + `F019` 9 static official reference links (`target="_blank"`, `rel="noopener noreferrer"`, zero external auto-loading, no change to amounts or `inputRevision`). |

## Stage 6.3.1 — F021 Synthetic Sample Data

Executed on 2026-12-16 with synthetic inputs via the manifest-verified runners (`tests/test-manifest.mjs` updated alongside new assertions).

| Check | Observed result |
|---|---|
| Node.js regression (`node tests/run-node-tests.mjs`) | **361/361** across 12 suites, exit 0 |
| Chrome Headless regression (`node tests/run-chrome-tests.mjs`) | **490/490** across 18 suites, exit 0 (Clipboard API simulated) |
| Runner protocol tests (`node --test tests/runner-protocol.test.mjs`) | **8/8**, exit 0 |

### Added test coverage

| Suite | Checks |
|---|---|
| `SF22–SF23` | Reusable `createUat001SampleFixture()` deep-clone immutability and exact `UAT001` synthetic values; `formatPaymentSummary` including the Synthetic Sample Data marker when active and omitting it on normal non-sample cases. |
| `SD01–SD10` (`tests/sample-data.test.html`) | Blank-form one-click load without auto-calculation (`SD01`), Calculate yielding `Completed` / `HK$37,600.00` (`SD02`), leaf breakdown accuracy & display-only roll-ups (`SD03`), PILON & Statutory AL reference periods (`SD04`), Copy Summary synthetic marker (`SD05`), edit invalidation retaining modified sample marker until Reset (`SD06`), overwrite confirm & cancel safety (`SD07`), repeated load preventing duplicate rows (`SD08`), Clipboard in-flight lock blocking sample load (`SD09`), and Reset clearing sample banner, inputs, rows and restoring blank defaults (`SD10`). |

## Stage 6.3.2 — Automated Acceptance Testing

Executed on 2026-12-16 with synthetic inputs via the manifest-verified runners (`tests/test-manifest.mjs` updated alongside new E2E acceptance suite). Full item-by-item requirements traceability (`AC001–AC018`, `VC01–VC16`, `TC001–TC015`, `UAT001`) is documented in [ACCEPTANCE_REVIEW.md](ACCEPTANCE_REVIEW.md).

| Check | Observed result |
|---|---|
| Node.js regression (`node tests/run-node-tests.mjs`) | **361/361** across 12 suites, exit 0 |
| Chrome Headless regression (`node tests/run-chrome-tests.mjs`) | **506/506** across 19 suites, exit 0 (Clipboard API simulated) |
| Runner protocol tests (`node --test tests/runner-protocol.test.mjs`) | **8/8**, exit 0 |

### Added test coverage

| Suite | Checks |
|---|---|
| `AT01–AT16` (`tests/acceptance-e2e.test.html`) | End-to-end real-form browser acceptance covering all 4 supported termination reasons + `"other"` `W011` (`AT01`), `TC001–TC003` & `VC04` (`AT02`), `VC05` Calendar Days 28/29/30/31, `TC010` `ERR004` & `VC13` Working Days (`AT03`), `TC008`/`VC12` Round Half Up `10.08` & overpayment (`AT04`), `TC004–TC006`/`VC15`/`AC004` PILON units & fractional-month review (`AT05`), `TC012–TC014`/`AC011` `W003`/`W006`/`BR014` (`AT06`), `TC007`/`AC005`/`VC15` separated & fractional AL + zero-day blank rate (`AT07`), `TC009`/`VC02`/`VC09` `ERR001`/`ERR002` error precedence (`AT08`), `TC011`/`TC015`/`VC08` `W002`/`W010`/multi-scope review (`AT09`), `VC07`/`AC018` verified zero vs unanswered check (`AT10`), `VC11` `W014`/`W015`/`W016` hold & clear (`AT11`), `VC14` payroll/date mismatch (`AT12`), `W012` Subtotal vs `W011` global hold (`AT13`), `UAT001` independent hardcoded literal check `1000+8000+21000+4100+3500 = 37600` (`AT14`), `VC10`/`VC16`/`AC014–AC016`/`F021` (`AT15`), and `AC017` zero outbound network & zero browser persistent storage (`AT16`). |

## Stage 6.4 — UI/UX & Responsive Design Review

Executed on 2026-12-16 in Google Chrome (`Chrome/159.0.8154.59`) across 6 viewports (`1920×1080`, `1440×900`, `1280×800`, `768×1024`, `390×844`, `320×568`) and 6 states (Blank, Sample Data, Completed, Review Required, Recalculation Required, Error). Full UX scores, screenshot findings and before/after evidence are documented in [UI_UX_REVIEW.md](UI_UX_REVIEW.md).

| Check | Observed result |
|---|---|
| Node.js regression (`node tests/run-node-tests.mjs`) | **361/361** across 12 suites, exit 0 |
| Chrome Headless regression (`node tests/run-chrome-tests.mjs`) | **508/508** across 19 suites, exit 0 (Clipboard API simulated) |
| Runner protocol tests (`node --test tests/runner-protocol.test.mjs`) | **8/8**, exit 0 |

### Added UI regression coverage

| Suite | Checks |
|---|---|
| `AT17–AT18` (`tests/acceptance-e2e.test.html`) | `Review & Warnings` positioned immediately below `Payment Summary` above `Calculation Details` (`UX-01`), semantic badge classes distinguishing Gross (`status-completed`), Subtotal (`status-review`) and Error (`status-error`) (`UX-02`), sidebar per-section `data-section-status="confirmed|review|error"` indicators (`UX-05`), keyboard-focusable `.table-container` region (`UX-04`), zero unlabeled inputs, zero broken `aria-describedby`, and zero horizontal overflow. |

## Stage 6.5 & Stage 6.6 — Manual UAT & Final Portfolio Regression

- **Stage 6.5 Product Owner Manual UAT**: Recorded in [MANUAL_UAT.md](MANUAL_UAT.md) (direct verification of `UAT001` `HK$37,600.00`, real OS clipboard paste, and `ERR001`; PO-reported interactive verification of `W001` Subtotal, Reset, Sample Data overwrite/cancel, Safari, narrowed window, HR Guidance, Worksheet, Copy & Official Links).
- **Stage 6.6 Final Regression Re-verification (2026-12-16)**:
  - Node.js regression (`node tests/run-node-tests.mjs`): **361/361** across 12 suites, exit 0
  - Chrome Headless regression (`node tests/run-chrome-tests.mjs`): **508/508** across 19 suites, exit 0 (Clipboard API simulated; real OS clipboard verified manually in Stage 6.5)
  - Runner protocol tests (`node --test tests/runner-protocol.test.mjs`): **8/8**, exit 0
- **Remaining Open Gates** (NOT marked passed; see [RELEASE_READINESS.md](RELEASE_READINESS.md)): physical mobile/tablet handheld testing, live screen-reader testing, full manual case-by-case walkthrough of every individual `TC001–TC015`, and independent Hong Kong legal professional review.

## Stage 7.1 — v1.0.0 Portfolio Release Preparation

Executed on 2026-12-16 after upgrading current version strings to `v1.0.0 Portfolio Release` (only version-string expectations in `SF01` and `CS01` updated; zero formula or validation changes).

| Check | Observed result |
|---|---|
| Node.js regression (`node tests/run-node-tests.mjs`) | **361/361** across 12 suites, exit 0 |
| Chrome Headless regression (`node tests/run-chrome-tests.mjs`) | **508/508** across 19 suites, exit 0 (Clipboard API simulated; real OS clipboard verified manually in Stage 6.5) |
| Runner protocol tests (`node --test tests/runner-protocol.test.mjs`) | **8/8**, exit 0 |

## Stage 8.3 — i18n Core Architecture (`feature/i18n`, Development)

Executed on 2026-12-17 on local branch `feature/i18n` (version remains `v1.0.0 Portfolio Release`; production UI integration pending Stage 8.4+).

| Check | Existing Regression | New i18n Tests | Combined Total |
|---|---|---|---|
| Node.js (`node tests/run-node-tests.mjs`) | **361/361** (12 suites) | **24/24** (`tests/i18n.test.js`) | **385/385** (13 suites, exit 0) |
| Chrome Headless (`node tests/run-chrome-tests.mjs`) | **508/508** (19 suites) | **24/24** (`tests/i18n.test.html`) | **532/532** (20 suites, exit 0) |
| Runner protocol (`node --test tests/runner-protocol.test.mjs`) | **8/8** | — | **8/8** (exit 0) |

### Added test coverage (`I18N01–I18N24`)

- `I18N01–I18N08`: English (`en*`) and Chinese (`zh*`) variant mapping, ordered preference priority, unsupported fallthrough, `{ languages, language }` navigator-like fallback, empty/malformed/throwing-getter resilience, and safe default `detectBrowserLocale()`.
- `I18N09–I18N11`: `isSupportedLocale`, bidirectional in-memory `setLocale`/`getLocale`, and deterministic rejection of unsupported locale values without corrupting active state.
- `I18N12–I18N19`: Bilingual lookup, `en-HK` fallback dictionary resolution (`createI18n`), named placeholder interpolation, numeric `0` and `""` preservation, safe `"—"` fallback for missing/invalid/prototype keys and parameters (no raw key or `{param}` exposure), single-pass non-executing interpolation, and zero DOM/state side effects.
- `I18N20–I18N24`: 100% key parity (18/18 keys), 100% interpolation parameter parity, `camelCase` namespace convention, zero persistent storage writes (`localStorage`/`sessionStorage`/cookies), and zero network requests.

## Stage 8.4 — Static UI Localization (`feature/i18n`, Development)

Executed on 2026-12-17 on local branch `feature/i18n` (version remains `v1.0.0 Portfolio Release`; `tests/run-chrome-tests.mjs` passes `--accept-lang=en-HK` for deterministic cross-OS baseline execution while `tests/i18n-static-ui.test.html` tests English, Chinese, unsupported fallback, and live bidirectional switching).

| Check | Existing Baseline | New Stage 8.4 Tests | Combined Total |
|---|---|---|---|
| Node.js (`node tests/run-node-tests.mjs`) | **385/385** (13 suites) | — (3 approved terminology expectations aligned in `I18N12`/`I18N14`) | **385/385** (13 suites, exit 0) |
| Chrome Headless (`node tests/run-chrome-tests.mjs`) | **532/532** (20 suites) | **18/18** (`tests/i18n-static-ui.test.html`, `UI84-01–UI84-18`) | **550/550** (21 suites, exit 0) |
| Runner protocol (`node --test tests/runner-protocol.test.mjs`) | **8/8** | — | **8/8** (exit 0) |
| 6-Viewport Bilingual Responsive Check (`1920×1080` to `320×568`, `en-HK` & `zh-Hant-HK`) | — | **12/12** exact viewport checks | **12/12** (exit 0) |

### Added test coverage (`UI84-01–UI84-18`)

- `UI84-01–UI84-03`: Initial English (`["en-US"]`), Chinese (`["zh-HK"]`), and unsupported (`["fr-FR", "ja-JP"]`) browser preference detection & `html[lang]` sync.
- `UI84-04–UI84-06`: Live bidirectional switching without reload, static DOM translation across all sections/options/attributes/disclaimers, and invariance of DOM IDs, `<option value>`, and official link attributes.
- `UI84-07–UI84-12`: Preservation of form values, dynamic Other Payments rows (`Commission`/`Bonus` intact + localized row labels), verification checkboxes, Review Checklist answers, Verification Progress, active section, expanded `<details>`, Sample Data marker, `inputRevision` (zero form events), valid `HK$37,600.00` result & Copy eligibility, while clearing obsolete `#copy-status` and manual-copy fallback.
- `UI84-13–UI84-18`: `Reset Form` locale preservation, Clipboard `copyInFlight` lock disabling/restoring `#lang-en`/`#lang-zh`, 100% static binding resolution + missing-key fail-safe (preserving existing warning text instead of `"—"`), zero persistent storage writes, zero network requests, and keyboard/ARIA accessibility.

### Stage 8.4.1 — Targeted Quality Improvements (`Q84-01`–`Q84-06` & Legal Wording)

Executed on 2026-12-17 on `feature/i18n`:

| Check | Stage 8.4 Baseline | Stage 8.4.1 Added / Hardened | Combined Total |
|---|---|---|---|
| Node.js (`node tests/run-node-tests.mjs`) | **385/385** (13 suites) | — | **385/385** (13 suites, exit 0) |
| Chrome Headless (`node tests/run-chrome-tests.mjs`) | **550/550** (21 suites; `UI84-11/14/16/17/18` hardened) | **3/3** (`LD01–LD03` real-Chrome `--accept-lang` detection) | **553/553** (24 suites, exit 0) |
| Runner protocol (`node --test tests/runner-protocol.test.mjs`) | **8/8** | — | **8/8** (exit 0) |

- `Q84-01` (`LD01–LD03`, `tests/i18n-locale-detection.test.html`): Real Chrome `--accept-lang=en-US`, `--accept-lang=zh-HK`, and `--accept-lang=fr-FR,ja-JP` initial load against live `index.html` verifying `navigator.language`/`navigator.languages`, `html[lang]`, switcher state, static UI translation, and local-only resources.
- `Q84-02` (`UI84-11`): Direct `inputRevision` (`dataset.copyRevision`) and canonical summary text equality before/after switching with zero form events and no debug APIs.
- `Q84-03` (`UI84-14`): Clipboard lock and restoration across success, `NotAllowedError` rejection, and `30ms` timeout, plus obsolete status/fallback cleanup without invalidating results.
- `Q84-04` (`UI84-16`): `Storage.prototype` (`setItem`/`removeItem`/`clear`) and `document.cookie` setter spies with pre-seeded sentinels detecting overwrite attempts.
- `Q84-05` (`UI84-17` & `LD01–LD03`): Performance resource origin verification on initial load plus `fetch`, `XMLHttpRequest.prototype.open`, and `navigator.sendBeacon` spies during switching.
- `Q84-06` (`UI84-18`): Native `<button type="button">` focus (`activeElement`), non-prevented `Enter`/`Space` `keydown`, and focused activation. (Note: headless `--dump-dom` verifies synthetic `keydown` non-prevention and focused activation; live OS keyboard navigation remains part of manual browser UAT.)

## Stage 8.5 — Dynamic Message Localization (`feature/i18n`, Development)

Executed on 2026-12-17 on local branch `feature/i18n` (version remains `v1.0.0 Portfolio Release`; `UI84-09` aligned for newly localized `#progress-text` while keeping `#verification-progress.value` invariant; zero formula, rounding, or Business Rules changes).

| Check | Existing Baseline | New Stage 8.5 Tests | Combined Total |
|---|---|---|---|
| Node.js (`node tests/run-node-tests.mjs`) | **385/385** (13 suites) | **20/20** (`tests/i18n-dynamic-messages.test.js`, `DM85-01–DM85-20`) | **405/405** (14 suites, exit 0) |
| Chrome Headless (`node tests/run-chrome-tests.mjs`) | **553/553** (24 suites) | **32/32** (`DM85-01–DM85-20` + `tests/i18n-dynamic-ui.test.html` `DU85-01–DU85-12`) | **585/585** (26 suites, exit 0) |
| Runner protocol (`node --test tests/runner-protocol.test.mjs`) | **8/8** | — | **8/8** (exit 0) |

### Added test coverage (`DM85-01–DM85-20` & `DU85-01–DU85-12`)

- `DM85-01–DM85-07`: Every distinct validation error & review warning variant across all 8 validation modules (`ERR001–ERR004`, `W001–W018`, parameterized `{calendarDays}` / `{employedDays}` / `{payrollMonth}`, all 14 review yes/confirm variants, `W015–W017` cross-module overlaps).
- `DM85-08–DM85-11`: Locale-independent `modules/` domain `errorKey` metadata, `createDomainErrorDescriptor`, missing-translation protection (never silencing errors/warnings as `"—"`), and scope-localized prefix preserving canonical codes.
- `DM85-12–DM85-20`: Dynamic Length of Service & Average Wages reference period localization (`BR014`/`BR021`/shorter period/N/A/manual review), UAT001 `HK$37,600.00` canonical Result Object invariance across locales, `W001`/`W010`/`W011`/`W012`/`ERR001` semantics invariance, safe `ERR_TECHNICAL` messaging, English backward compatibility, single-pass interpolation safety, and 357-key dictionary parity.
- `DU85-01–DU85-12`: Live browser localization of Verification Progress, sidebar tooltips, live reference banners, duplicate Other Payments notices, `UAT001` (`HK$37,600.00`), live language switching on existing `W001`/`W010`/`W011`/`W012`/`ERR001` warnings & errors without recalculation or `inputRevision` mutation, confirmation dialogs, modified Sample Data banner, stale warnings, and safe technical failure fallback.

### Stage 8.5.1 — Targeted Quality Improvements (`Q85-01`–`Q85-04`)

Executed on 2026-12-17 on `feature/i18n`:

| Check | Stage 8.5 Baseline | Stage 8.5.1 New Tests | Combined Total |
|---|---|---|---|
| Node.js (`node tests/run-node-tests.mjs`) | **405/405** (14 suites; `DM85-20` hardened) | **4/4** (`DM85-21–DM85-24`) | **409/409** (14 suites, exit 0) |
| Chrome Headless (`node tests/run-chrome-tests.mjs`) | **585/585** (26 suites; `DM85-20` hardened) | **4/4** (`DM85-21–DM85-24`) | **589/589** (26 suites, exit 0) |
| Runner protocol (`node --test tests/runner-protocol.test.mjs`) | **8/8** | — | **8/8** (exit 0) |

- `Q85-01` (`DM85-21`): `resolveLocalizedMessage()` rejects missing/`null`/`undefined`/`NaN` required interpolation params in favour of complete canonical message (or safe `error.technical.unexpected`) without emitting `"—"`, while preserving `0` and literal user text.
- `Q85-02` (`DM85-22`): Technical errors (`errorCategory === "technical"` or `code === "ERR_TECHNICAL"`) never fall back to raw internal `error.message` even when `messageKey` or params are missing; `buildFinalPaymentResult()` validation/aggregation technical catch paths emit safe messages only.
- `Q85-03` (`DM85-23–DM85-24`, `DM85-11`, `DM85-13`, `DU85-06`): Traditional Chinese terminology standardized to `付款發放條件覆核` and `扣減項目覆核`; `ERR_TECHNICAL` localizes system payment labels via canonical `labelKey` while preserving user-entered Other Payments names verbatim.
- `Q85-04` (`DM85-20`): Multi-scenario audit across completed, subtotal, release-review, global-hold, blocking `ERR001`/`ERR004`, invalid/stale/technical revision, and all 14 Review Checklist keys confirming 100% dictionary resolution and required parameter presence.

## Stage 8.6 — Result & Worksheet Localization (`feature/i18n`, Development)

Executed on 2026-12-17 on local branch `feature/i18n` (version remains `v1.0.0 Portfolio Release`; presentation-only alignment in `UI84-11` for `#calculation-status` and `DU85-06` for `#total-type`; zero changes in `modules/` or validation rules).

| Check | Existing Baseline | New Stage 8.6 Tests | Combined Total |
|---|---|---|---|
| Node.js (`node tests/run-node-tests.mjs`) | **409/409** (14 suites) | **16/16** (`tests/i18n-result-worksheet.test.js`, `RW86-01–RW86-16`) | **425/425** (15 suites, exit 0) |
| Chrome Headless (`node tests/run-chrome-tests.mjs`) | **589/589** (26 suites) | **28/28** (`RW86-01–RW86-16` + `tests/i18n-result-worksheet-ui.test.html` `RWU86-01–RWU86-12`) | **617/617** (28 suites, exit 0) |
| Runner protocol (`node --test tests/runner-protocol.test.mjs`) | **8/8** | — | **8/8** (exit 0) |

### Added test coverage (`RW86-01–RW86-16` & `RWU86-01–RWU86-12`)

- `RW86-01–RW86-07`: F001–F005 `labelKey`/`formulaKey`/`stepDescriptors`/`total.labelKey`/`reasonKey` coverage, localized operators & `RoundHalfUp`, missing key/parameter protection, verbatim user-entered Other Payments names & localized blank fallback.
- `RW86-08–RW86-16`: Canonical `Result Object` invariance across locales (`UAT001` `HK$37,600.00`, `W001`, `W010`, `W011`, `W012`, `ERR001`), verified zero vs `Not Applicable` vs `null` distinction, custom basis & employee PILON metadata, zero regression in deferred English `Copy Payment Summary`, 427-key parity, approved HK terminology, single-pass special-char safety, legacy step fallback, and pure module invariance.
- `RWU86-01–RWU86-12`: End-to-end live browser localization of Result Panel, Calculation Details & Final Payment Worksheet across `UAT001`, bidirectional switch without recalculation/revision change (preserving expanded `<details>` & Copy), `W001`, `W010`, `W011`, `W012`, `ERR001`, zero vs N/A vs `null`, XSS-safe custom basis & payment names, stale/initial/technical-failure states, and unchanged English Copy Summary + Clipboard lock.

### Stage 8.6.1 — Targeted Quality Improvements (`Q86-01`–`Q86-03`)

Executed on 2026-12-17 on `feature/i18n`:

| Check | Stage 8.6 Baseline | Stage 8.6.1 New Tests | Combined Total |
|---|---|---|---|
| Node.js (`node tests/run-node-tests.mjs`) | **425/425** (15 suites; `RW86-08` hardened) | **1/1** (`RW86-17`) | **426/426** (15 suites, exit 0) |
| Chrome Headless (`node tests/run-chrome-tests.mjs`) | **617/617** (28 suites; `RW86-08` & `RWU86-02` hardened) | **1/1** (`RW86-17`) | **618/618** (28 suites, exit 0) |
| Runner protocol (`node --test tests/runner-protocol.test.mjs`) | **8/8** | — | **8/8** (exit 0) |

- `Q86-01` (`RW86-17`): Hardened `resolveCalculationSteps()` in `i18n/messages.js` to iterate `Math.max(canonicalSteps.length, descriptors.length)`, preserving the full canonical `calculation.steps` array and falling back to the corresponding canonical step whenever `stepDescriptors` are partial, `null`, missing `.message`, or missing required params — without omitting steps or displaying `error.technical.unexpected`.
- `Q86-02` (`RWU86-02`): Strengthened `tests/i18n-result-worksheet-ui.test.html` using the existing `getInputRevisionTracker()` export inside the iframe's browser context (no production debug APIs) to assert exact `Result Object` reference identity (`tracker.getCurrentResult() === resultBefore`), unchanged positive integer `tracker.getRevision()`, valid matching `dataset.inputRevision` / `dataset.renderedRevision` / `dataset.copyRevision`, expanded `<details>`, and Copy eligibility across bidirectional switching.
- `Q86-03` (`RW86-08`): Strengthened `tests/i18n-result-worksheet.test.js` to assert both locale invariance (`en-HK` vs `zh-Hant-HK`) and independently specified expected business outcomes (`UAT001`: `completed` / Gross `37600`; `W001`: `reviewRequired` / Subtotal `37600`; `W010`: `reviewRequired` / Gross `37600`; `W011`: `reviewRequired` / `null`; `W012`: `reviewRequired` / Subtotal `12500`; `ERR001`: `error` / `null`).

### Resolved Defensive Boundary Test (formerly Deferred to Stage 8.8)

- **Resolved in Stage 8.7.1 (`Q87-04`, `RW86-18`)**: `resolveCalculationSteps()` now treats canonical `calculation.steps` length and order as authoritative when present, so surplus `stepDescriptors` cannot add calculation steps. Verified in Node.js and Chrome Headless for surplus descriptors, empty canonical steps arrays, missing/partial descriptors, and missing parameters.

## Stage 8.7 — HR Guidance, Copy Summary & Official Links Localization (`feature/i18n`, Development)

Executed on 2026-12-17 on local branch `feature/i18n` (version remains `v1.0.0 Portfolio Release`; presentation-only alignment in `UI84-11` and `RWU86-12` because live UI Copy Summary now localizes in `zh-Hant-HK` while preserving `HK$37,600.00` and `inputRevision`; zero changes to `modules/` or validation rules).

| Check | Existing Baseline (Stage 8.6.1) | New Stage 8.7 Tests | Combined Total |
|---|---|---|---|
| Node.js (`node tests/run-node-tests.mjs`) | **426/426** (15 suites) | **16/16** (`tests/i18n-copy-links.test.js`, `CL87-01–CL87-16`) | **442/442** (16 suites, exit 0) |
| Chrome Headless (`node tests/run-chrome-tests.mjs`) | **618/618** (28 suites) | **28/28** (`CL87-01–CL87-16` + `tests/i18n-copy-links-ui.test.html` `CLU87-01–CLU87-12`) | **646/646** (30 suites, exit 0; Clipboard API simulated) |
| Runner protocol (`node --test tests/runner-protocol.test.mjs`) | **8/8** | — | **8/8** (exit 0) |

### Added test coverage (`CL87-01–CL87-16` & `CLU87-01–CLU87-12`)

- `CL87-01–CL87-12`: Deterministic `en-HK` default when `locale` is omitted (independent of global `setLocale()`), full `zh-Hant-HK` summary output for `UAT001` (`HK$37,600.00`), identical leaf amounts & display-only roll-ups across locales, `W001`/`W010`/`W012` localized summaries, `W011`/`ERR001` non-copyable enforcement, verified zero vs `Not Applicable` vs `null`, loaded & modified Sample Data markers, verbatim user-entered Other Payments names, missing-key/safe technical fallback, and unsupported locale fallback.
- `CL87-13–CL87-16`: All 9 verified static HTTPS EN/TC official links in `i18n/official-links.js` (including corrected `cap57d` Termination & `cap57i` Annual Leave labels), safe English fallback with availability note & unsafe protocol rejection, dictionary key parity (473 keys at Stage 8.7 baseline; **474** after Stage 8.7.1 `copySummary.rollup.annualLeave`), and F018 HR Guidance terminology consistency.
- `CLU87-01–CLU87-12`: Simulated Clipboard API success, permission denial (`NotAllowedError`), unavailable API, timeout + late completion after timeout (`S6-M04`), duplicate copy rejection & language-switcher lock/restore, language-switch obsolete feedback cleanup without revision change, input invalidation & Reset Form, modified Sample Data summary, `W011`/ineligible/stale error feedback, live 9-link `href`/`label`/`target`/`rel` switching, zero network requests & zero form-data leakage, and end-to-end `UAT001` `zh-Hant-HK` summary verification. (Real OS clipboard verification remains manual UAT.)

### Stage 8.7.1 — Targeted Quality Improvements (`Q87-01`–`Q87-04`)

Executed on 2026-12-17 on `feature/i18n` (version remains `v1.0.0 Portfolio Release`; no changes to `modules/`, validation rules, legal content, or UI layout; one non-navigation summary label key added to dictionaries):

| Check | Stage 8.7 Baseline | Stage 8.7.1 New Tests | Combined Total |
|---|---|---|---|
| Node.js (`node tests/run-node-tests.mjs`) | **442/442** (16 suites) | **5/5** (`I18N25`, `CL87-17`, `CL87-18`, `CL87-19`, `RW86-18`) | **447/447** (16 suites, exit 0) |
| Chrome Headless (`node tests/run-chrome-tests.mjs`) | **646/646** (30 suites) | **8/8** (`I18N25`, `CL87-17`, `CL87-18`, `CL87-19`, `RW86-18`, `CLU87-13`, `CLU87-14`, `CLU87-15`) | **654/654** (30 suites, exit 0; Clipboard API simulated) |
| Runner protocol (`node --test tests/runner-protocol.test.mjs`) | **8/8** | — | **8/8** (exit 0) |

- `Q87-01` (`CLU87-14`, `CLU87-15`): Corrected the `ClipboardTimeoutError` branch in `ui/copy-summary.js` to verify `isStillCurrent()` (attempt identity and revision validity) before returning timeout fallback content. Invalidated attempts now return `{ copied: false, staleAfterAsync: true, fallback: false, reason: "staleRevision" }` without obsolete summary text or manual fallback; verified during pending writes in both `en-HK` and `zh-Hant-HK`.
- `Q87-02` (`CL87-19`): Replaced the navigation key `nav.annualLeave` in `application/summary-formatter.js` with non-navigation key `copySummary.rollup.annualLeave` (`"Annual Leave"` / `"年假薪酬"`), producing the exact expected display roll-up line without `04.` numbering while preserving amounts and aggregation semantics.
- `Q87-03` (`CL87-13`, `CLU87-10`): Strengthened both tests with independently specified expected English and Traditional Chinese URLs and labels for all nine official link identifiers; no expected values are derived from the registry under test. Existing HTTPS, query-free, fallback, `target`, `rel`, privacy and zero-network assertions are retained.
- `Q87-04` (`RW86-18`): Corrected `resolveCalculationSteps()` in `i18n/messages.js` so canonical `calculation.steps` length and order are authoritative; surplus `stepDescriptors` are ignored, empty canonical arrays return `[]`, and missing/partial descriptors, missing-parameter protection and legacy fallback remain intact.
- Additional hardening retained from the initial Stage 8.7.1 pass: `I18N25` (explicit-locale availability checks), `CL87-17` (official-link fail-safe), `CL87-18` (caller-provided sample notice), and `CLU87-13` (explicit unsupported copy locale fallback).

### Stage 8.7.2 — Manual UAT Acceptance; Stage 8.7.3 — Git Checkpoint Preparation

Executed on 2026-12-17 on `feature/i18n` (HEAD `2055251` plus accepted uncommitted Stage 8.7/8.7.1 changes; no application source changes in Stage 8.7.2 or checkpoint preparation; version remains `v1.0.0 Portfolio Release`):

- **Manual UAT**: `UAT87-01–UAT87-10` all **PASS** with no additional findings; cumulative bilingual manual UAT **40/40** passed. Recorded in [MANUAL_UAT.md](MANUAL_UAT.md).
- **Acceptance**: `Q87-01`–`Q87-04` accepted; all four additional defensive improvements accepted. Stage 8.7.2 recorded as accepted by the Product Owner and independent reviewer.
- **Approved Verification Results**: Node.js `447/447` independently verified; Runner Protocol `8/8` independently verified; additional independent simulated clipboard tests `8/8` passed; dictionaries `474` keys per locale with full key and parameter parity.
- **Local Checkpoint Regression (re-executed 2026-12-17)**:

| Check | Actual Local Result |
|---|---|
| `node tests/run-node-tests.mjs` | **447/447 passed** (16 suites, exit 0) |
| `node tests/run-chrome-tests.mjs` | **654/654 passed** (30 suites, exit 0; Clipboard API simulated; local development environment only — independent Chrome verification not claimed) |
| `node --test tests/runner-protocol.test.mjs` | **8/8 passed** (exit 0) |
| `git diff --check` | **exit 0**, no whitespace errors |

- **Documentation & Checkpoint Preparation Only**: `docs/MANUAL_UAT.md`, `docs/TEST_CASES.md`, `docs/I18N_REQUIREMENTS.md`, `docs/I18N_TRANSLATION_INVENTORY.md`, `docs/RELEASE_READINESS.md`, `README.md`, and `CHANGELOG.md` reconciled; no commit, push, merge, rebase, tag, deployment, version bump, or Stage 8.8 work performed.
- **Outstanding**: Physical mobile/tablet testing, screen-reader testing, and independent Hong Kong legal professional review remain pending.
