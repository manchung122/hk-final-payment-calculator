# Automated Acceptance Review & Requirements Traceability Matrix — Stage 6.3.2

> **Scope & Honesty Notice**: This review records automated acceptance testing executed on **2026-12-16** against **FinalPay HK (`v0.8.0 Development`)** using synthetic fictional employee data only. Automated tests verify software behaviour, DOM workflows, validation controls, and arithmetic against independent hardcoded expected results. **Real OS system clipboard paste testing, multi-viewport visual/UX inspection, manual HR walkthroughs, and independent Hong Kong legal professional review are NOT automated and remain explicitly pending.**

## 1. Execution Baseline (Observed Results — Reported Separately)

| Test Suite / Runner | Observed Result | Notes |
|---|---|---|
| Node.js regression (`node tests/run-node-tests.mjs`) | **361/361** across 12 suites (0 failed, exit 0) | Manifest-verified against [tests/test-manifest.mjs](../tests/test-manifest.mjs) |
| Chrome Headless regression (`node tests/run-chrome-tests.mjs`) | **506/506** across 19 suites (0 failed, exit 0) | Includes new E2E suite [tests/acceptance-e2e.test.html](../tests/acceptance-e2e.test.html) (`AT01–AT16`); Clipboard API simulated |
| Runner Protocol tests (`node --test tests/runner-protocol.test.mjs`) | **8/8** (0 failed, exit 0) | Completion, manifest integrity & timeout enforcement |
| Real OS system clipboard paste test | **Not executed** | Manual Verification Required |
| Multi-viewport visual & UX inspection (Desktop / Tablet / Mobile) | **Not executed** | Manual Verification Required |
| Independent Hong Kong legal professional review | **Not executed** | Legal Review Required |

### Status Legend

- **Automated Pass**: Verified end-to-end through real DOM inputs, events, validation, and Calculate (plus supporting unit tests) with independent expected results and no unresolved software gap.
- **Partial Coverage**: Automated software/browser verification passed, but a non-automatable boundary (real OS clipboard, visual/UX check, or legal-review gate) remains open.
- **Failed**: Automated or manual check failed (0 in this run).
- **Manual Verification Required**: Requires human verification outside headless browser automation.
- **Legal Review Required**: Statutory interpretation or legal adequacy requires qualified Hong Kong legal review.

---

## 2. Requirements Traceability Matrix — `REQUIREMENTS.md` (`AC001–AC018`)

| ID | Requirement | Mapped Test IDs | Actual Evidence | Status | Remaining Limitations |
|---|---|---|---|---|---|
| `AC001` | Four supported termination reasons | `AV007`, `RB22`, `AT01` | All 4 reasons (`resignation`, `termination`, `contract-expiry`, `probation-termination`) complete E2E via form + Calculate; `"other"` triggers `W011` global hold. | **Automated Pass** | Legal applicability of each termination reason still verified manually by HR. |
| `AC002` | Correct full/partial-month salary under verified policy | `SAL001–SAL034`, `AV028–AV050`, `RB20`, `CR25`, `AT02`, `AT03`, `AT04` | Full month, Calendar Days (28/29/30/31), Fixed 30, Working Days, and Custom proration verified E2E via real form & Calculate. | **Partial Coverage** *(Automated Pass; **Legal Review Required**)* | Statutory legality of employer proration policies (e.g. Fixed 30 in 28/29/31-day months) requires independent legal review. |
| `AC003` | Paid amounts handled without double counting | `SAL008–SAL012`, `SAL032–SAL034`, `VD07–VD12`, `RB07`, `AT02`, `AT04`, `AT11` | Same-period paid salary deducted cleanly; overpayment triggers `W018` with no auto-recovery; `W015` prevents F001/F002 overlap. | **Automated Pass** | Relies on HR accuracy when confirming `W015` non-overlap. |
| `AC004` | Month and day/week PILON per verified inputs; partial-month notice manual review | `PIL001–PIL019`, `NV01–NV26`, `RB16`, `AT05`, `AT06` | Whole-month, daily, weekly (`normallyPayableDays`), and fractional-month (`0.5` → `Review Required`) verified E2E. | **Partial Coverage** *(Automated Pass; **Legal Review Required**)* | `BR014` no-notice reference date and Cap. 57 notice eligibility require legal review. |
| `AC005` | Statutory and additional contractual AL separated | `AL001–AL024`, `LV01–LV16`, `RB15–RB16`, `CR01`, `AT07` | Statutory (`accrued + pro-rata × ADW`) and contractual (`days × contractualRate`) calculated and displayed independently without double-counting roll-up. | **Automated Pass** | Statutory leave entitlement / Common Leave Year rules verified manually by HR. |
| `AC006` | Add/remove other payment rows | `IR025–IR034`, `OV01–OV22`, `SD08`, `AT11`, `AT14` | Dynamic row add/remove, per-row verification, duplicate hold (`W014`), and core-overlap (`W017`) verified E2E. | **Automated Pass** | Scope exclusion of SP/LSP/deductions relies on explicit HR confirmation (no keyword inference). |
| `AC007` | Total equals sum of displayed rounded items | `MON001–MON024`, `FP001–FP024`, `RB17`, `CR02`, `SD03`, `AT14` | Leaf-only cent summation via `money.js`; UAT001 hardcoded literals (`1000+8000+21000+4100+3500 = 37600`) match across Summary, Details & Worksheet. | **Automated Pass** | None within automated software scope. |
| `AC008` | Formula and substituted values displayed | `CR03`, `CR25`, `CR28`, `SD04`, `AT14` | Formula, inputs, substituted steps, Custom basis, and average-wages reference periods display safely via `textContent` in Details & Worksheet. | **Partial Coverage** *(Automated Pass; **Manual Verification Required**)* | Visual legibility across Desktop/Tablet/Mobile viewports requires manual inspection. |
| `AC009` | Invalid inputs do not generate misleading total | `AV001–AV053`, `RB08`, `RB35–RB36`, `CR07`, `CR21–CR24`, `AT03`, `AT04`, `AT08` | Blocking errors (`ERR001–ERR004`), precision loss, underflow (`1e-325`), overflow, and technical failures suppress totals (`—`) and disable Copy. | **Automated Pass** | None within automated software scope. |
| `AC010` | Unverified/unsupported entitlement triggers warning | `VD01–VD24`, `RB03–RB05`, `RB29–RB34`, `CR04`, `CR17–CR20`, `AT06`, `AT09`, `AT13` | `W001–W004`, `W007`, `W009`, `W011–W018` emitted with correct scope, nulling unverified lines or holding all lines under `W011`. | **Automated Pass** | HR must still confirm legal entitlements independently. |
| `AC011` | No automatic employee-payable PILON deduction | `NV02`, `RV05–RV06`, `RB09`, `CR05`, `AT06` | `payingParty = "employee"` emits `W006` (Deduction Review), marks Employer PILON `Not Applicable`, and preserves Gross Final Payment without deduction. | **Automated Pass** | None within automated software scope. |
| `AC012` | Correct gross/subtotal label | `RB01–RB11`, `CR01`, `CR04–CR06`, `AT09`, `AT13`, `AT14` | `Gross Final Payment` shown when gross entitlements resolved (including Deduction/Release-only review); `Calculated Subtotal` when unresolved entitlement reviews exist; `No Calculable Amount` / suppressed on `W011` or Error. | **Automated Pass** | None within automated software scope. |
| `AC013` | Monetary rounding policy applied | `MON001–MON024`, `SAL032–SAL034`, `RB17`, `RB35`, `AT04` | Exact BigInt Round Half Up (`20.15 × 1/2 → 10.08`) verified E2E; precision loss and 3-decimal currency rejected. | **Partial Coverage** *(Automated Pass; **Legal Review Required**)* | Round Half Up is an application software policy (`BR039`), not a universal statutory rounding rule; legal adequacy review pending. |
| `AC014` | Reset all inputs and results | `RI01–RI16`, `SD10`, `AT15` | Confirmed Reset clears inputs, dynamic rows, verification checkboxes, sample marker, results, Copy fallback; restores 7 Review Checks to `unsure`, `0 of 6`, and `#employment`. | **Automated Pass** | Manual UX check of `window.confirm` dialog in live browsers pending Stage 6. |
| `AC015` | Copy result with relevant warnings | `SF01–SF23`, `CS01–CS19`, `SD05`, `SD06`, `SD09`, `AT15` | Simulated Clipboard API and manual copy fallback include status, Gross/Subtotal label, leaf breakdown, Warning IDs, `W005`, deadline reminder, sample marker (when active) and disclaimer. | **Partial Coverage** *(**Manual Verification Required**)* | Automated tests use a simulated Clipboard API. Real OS system clipboard paste verification is pending; `S6-M04` native-write non-cancellation remains a Residual Risk. |
| `AC016` | Edited input invalidates old result until recalculated | `VD13–VD20`, `CR09–CR11`, `RI09–RI15`, `CS10`, `SD06`, `AT15` | Edits increment `inputRevision`, clear dependent confirmations, render `Recalculation Required`, and disable Copy; navigation preserves valid results. | **Automated Pass** | None within automated software scope. |
| `AC017` | No employee-data transmission to external servers | `CR30`, `AT16` | Instrumented `fetch`, `XMLHttpRequest.open`, `navigator.sendBeacon`, `localStorage`, `sessionStorage`, `document.cookie`, and external DOM asset checks confirm zero outbound requests and zero persistent storage across full lifecycle. | **Automated Pass** | Static F019 links open externally only when clicked by the user (`rel="noopener noreferrer"`). |
| `AC018` | Unanswered eligibility checks never assumed No | `RV02`, `RV04`, `RB06`, `RI07`, `SD01`, `AT10` | All 7 Review Checklist selects default to `unsure`, remain `unsure` after Reset, and any `unsure`/blank answer blocks `Completed`. | **Automated Pass** | None within automated software scope. |

---

## 3. Requirements Traceability Matrix — `VALIDATION_CONTRACT.md` (`VC01–VC16`)

| ID | Contract Scenario | Mapped Test IDs | Actual Evidence | Status | Remaining Limitations |
|---|---|---|---|---|---|
| `VC01` | UAT001 complete verified fixture → `HK$37,600.00` (`Completed`), no roll-up double-count | `RB01`, `CR01–CR03`, `SD02–SD03`, `AT14` | Independent hardcoded literals verified E2E (`1000+8000+21000+4100+3500 = 37600`) across Summary, Details & Worksheet. | **Partial Coverage** *(Automated Pass; **Manual Verification Required**)* | Manual UAT walkthrough & visual verification pending. |
| `VC02` | Blank start date, salary or notice date with checked boxes → unconfirmed & `ERR002` on Calculate | `AV023`, `IR035`, `NV05`, `AT08` | Sections stay unconfirmed in entry mode; Calculate returns `Error`, `ERR002`, `—`, Copy disabled. | **Automated Pass** | None. |
| `VC03` | Blank vs malformed vs negative vs explicit verified zero vs `Not Applicable` | `AV024–AV026`, `OV03–OV05`, `RB05–RB06`, `CR08`, `AT02`, `AT10` | Each state renders distinctly; `null` never formatted as `HK$0.00`; `Not Applicable` distinct from verified `HK$0.00`. | **Automated Pass** | None. |
| `VC04` | Full-month salary ignores previously entered disabled partial-month divisor; navigation preserves data | `AV027`, `FC-*`, `IR013`, `CR10`, `AT02` | Entering `0` in partial divisor then switching to Full Month computes `HK$20,000.00` cleanly. | **Automated Pass** | None. |
| `VC05` | Calendar Days for `2026-02` (28), `2028-02` (29), `2026-04` (30), `2026-01` (31), `1900-02` (28), `2000-02` (29); invalid divisors → `ERR004` | `AV028–AV032`, `AV046–AV050`, `AT03` | All 4 modern months verified E2E in browser; century leap rules verified in `AV029–AV031`; Feb `31` & divisor `0` emit `ERR004`. | **Automated Pass** | None. |
| `VC06` | Valid salary `HK$8,000` with unresolved leave → `Calculated Subtotal HK$8,000.00`; zero subtotal & no-amount variants | `RB03–RB05`, `CR04`, `CR08` | Unresolved leave held at `null`; qualified subtotal & no-calculable-amount states verified in unit and browser suites. | **Automated Pass** | None. |
| `VC07` | Verified all-zero → `Completed HK$0.00`; unanswered checklist check prevents `Completed`; `Not Applicable` distinct | `RB06`, `SF06`, `CR08`, `AT10` | Verified E2E in `AT10` and `CR08`. | **Automated Pass** | None. |
| `VC08` | Deduction-only, Payment Release-only, and both retain Gross `HK$8,000`; adding Entitlement Review switches to Subtotal | `RB09–RB11`, `SF03–SF05`, `CR05–CR06`, `AT09` | All four review-scope combinations verified E2E in `AT09`. | **Automated Pass** | None. |
| `VC09` | Blocking Error overrides Review across all views and disables Copy | `RB08`, `CR07`, `AT08` | `ERR001` alongside `W001` suppresses totals across Summary, Details & Worksheet and disables Copy. | **Automated Pass** | None. |
| `VC10` | Dependency invalidation on employment/salary/other edits; navigation preserves revision; stale result cannot reappear | `VD13–VD20`, `IR039–IR045`, `CR09–CR10`, `RI09–RI15`, `SD06`, `AT15` | Verified across all 6 dependency sources, monotonic `inputRevision`, and hash navigation. | **Automated Pass** | None. |
| `VC11` | Duplicate Other Payments (`W014`), F001/F002 overlap (`W015`) & AL overlap (`W016`) hold affected lines, keep unaffected lines, clear on HR confirm without deleting rows | `OV08–OV12`, `VD04–VD12`, `RB12–RB14`, `IR036–IR038`, `AT11` | Verified E2E in `AT11`: affected lines held while verified `HK$300` row stays in Subtotal; HR confirmation clears all 3 rows to `HK$13,800.00` without row deletion. | **Automated Pass** | Final HR wording confirmation for overlap/exception evidence remains a Stage 6 UAT review item. |
| `VC12` | Custom `20.15 × 1/2 → 10.08` Half Up; paid `10.07/10.08/10.09`; reject `10.001`; preserve ADW/AMW precision | `MON021–MON024`, `SAL032–SAL034`, `AV039–AV045`, `RB07`, `RB35`, `AT04` | Verified E2E in `AT04` (`HK$0.01`, `HK$0.00`, `W018` overpayment, and `10.001` `ERR003`). | **Partial Coverage** *(Automated Pass; **Legal Review Required**)* | Monetary rounding legality remains pending professional legal review. |
| `VC13` | Fixed 30 divisor 30/31 & unverified policy; Working Days verified/unverified; Custom missing/unverified basis | `AV033–AV037`, `RB20`, `CR25`, `AT03` | Fixed 30, Working Days, and Custom basis/verification rules verified in unit and E2E browser suites. | **Partial Coverage** *(Automated Pass; **Legal Review Required**)* | Lawfulness of company proration policy verified by HR / legal review. |
| `VC14` | Payroll month mismatch & Full Month employment-date mismatch hold `Final Salary` (`W018`) without mutating inputs | `AV038`, `RB21`, `AT12` | Verified E2E in `AT12` (`F002` held, `F001` remains in Subtotal, inputs unmodified). | **Automated Pass** | None. |
| `VC15` | Verified zero AL days with blank rate; positive days missing rate (`ERR002`); weekly notice `5 × 700 = HK$3,500.00` | `NV11`, `LV05–LV06`, `RB16`, `AT05`, `AT07` | Zero leave days with blank rate (`AT07`) and weekly PILON `HK$3,500.00` (`AT05`) verified E2E. | **Automated Pass** | None. |
| `VC16` | Copy current subtotal with warnings, edit invalidates Copy; Reset from completed fixture clears Copy | `CS01–CS19`, `RI01–RI16`, `SD05–SD10`, `AT15` | Verified E2E with simulated Clipboard API and manual copy fallback. | **Partial Coverage** *(**Manual Verification Required**)* | Real OS system clipboard paste verification pending; `S6-M04` native-write non-cancellation Residual Risk retained. |

---

## 4. Requirements Traceability Matrix — `TEST_CASES.md` (`TC001–TC015`, `UAT001`)

| ID | Scenario | Mapped Test IDs | Actual Evidence | Status | Remaining Limitations |
|---|---|---|---|---|---|
| `TC001` | Partial month `20,000 / 30 × 15`, paid `0` → `10,000.00` | `SAL002`, `AT02` | Verified E2E in `AT02` (`HK$10,000.00`). | **Partial Coverage** *(Automated Pass; **Legal Review Required**)* | Fixed-30 legality depends on contract/company policy review. |
| `TC002` | Full normal month `20,000`, paid `0` → `20,000.00` | `SAL001`, `AT02` | Verified E2E in `AT02` (`HK$20,000.00`). | **Automated Pass** | None. |
| `TC003` | Paid entire due basic salary → `0.00` | `SAL009`, `AT02` | Verified E2E in `AT02` (`HK$0.00`, `Completed`). | **Automated Pass** | None. |
| `TC004` | First probation month ordinary termination → no statutory PILON assumed; HR verifies applicability | `NV01`, `AT05` | Verified E2E in `AT05`: HR selects `Not Applicable` and confirms; app makes no automatic statutory eligibility judgment. | **Partial Coverage** *(Automated Pass; **Legal Review Required**)* | Statutory probation notice rules under Cap. 57 remain subject to HR & legal review. |
| `TC005` | Verified AMW `21,000 × 1` whole month → `21,000.00` | `PIL001`, `AT05` | Verified E2E in `AT05` (`HK$21,000.00`). | **Automated Pass** | AMW calculation itself is manual HR input. |
| `TC006` | Verified ADW `700 × 7` normally payable days → `4,900.00` | `PIL004`, `AT05` | Verified E2E in `AT05` (`HK$4,900.00`). | **Automated Pass** | Normally payable days count is manual HR input. |
| `TC007` | Statutory AL `5 × ADW 690` → `3,450.00` | `AL001`, `AT07` | Verified E2E in `AT07` (`HK$3,450.00`, separate from contractual `HK$650.00`). | **Automated Pass** | Statutory leave day entitlement & ADW are manual HR inputs. |
| `TC008` | Paid salary exceeds due salary → manual review, no automatic recovery | `SAL012`, `AV045`, `RB07`, `AT04` | Verified E2E in `AT04` (`W018`, `Review Required`, `—`, no recovery). | **Automated Pass** | None. |
| `TC009` | Start date after end date → `ERR001`, no misleading total | `AV006`, `CR07`, `AT08` | Verified E2E in `AT08` (`ERR001`, `Error`, `—`, Copy disabled). | **Automated Pass** | None. |
| `TC010` | Partial-month divisor zero → `ERR004` | `AV019`, `AT03` | Verified E2E in `AT03` (`ERR004`, `Error`, `—`). | **Automated Pass** | None. |
| `TC011` | Potential LSP → `W002`, Subtotal | `RV02`, `RV08`, `RB41`, `AT09` | Verified E2E in `AT09` (`W002`, `Review Required`, `Calculated Subtotal HK$8,000.00`). | **Partial Coverage** *(Automated Pass; **Legal Review Required**)* | LSP eligibility & 1 May 2025 MPF offsetting abolition handled outside this app. |
| `TC012` | Required average wages unverified → `W003`, `Review Required` | `NV17`, `LV08`, `AT06` | Verified E2E in `AT06` (`W003`, `Review Required`, PILON `—`). | **Automated Pass** | None. |
| `TC013` | Employee-payable PILON → `W006`, no automatic deduction | `NV02`, `RB09`, `CR05`, `AT06` | Verified E2E in `AT06` (`W006`, Gross preserved, no deduction). | **Automated Pass** | None. |
| `TC014` | No notice given → Termination Date reference (`BR014`), legal verification pending | `NV07–NV08`, `RB39`, `SF20`, `CR28`, `AT06` | Verified E2E in `AT06`: held without `notice-basis-verified`; once confirmed, computes with Termination Date `BR014` reference period (`2025-12-01 to 2026-11-30`). | **Partial Coverage** *(Automated Pass; **Legal Review Required**)* | `BR014` is supported by official Labour Dept guidance, but full Cap. 57 statutory-text and professional legal review remain pending. |
| `TC015` | Possible IR56G → Tax clearance warning (`W010`) | `RV07`, `RB10`, `CR06`, `AT09` | Verified E2E in `AT09` (`W010` Payment Release Review, Gross preserved). | **Partial Coverage** *(Automated Pass; **Legal Review Required**)* | IR56F/IR56G filing, 1-month withholding & Letter of Release compliance verified outside this app. |
| `UAT001` | Complete numeric acceptance fixture (`F001=1000`, `F002=8000`, `F003=21000`, `F004=4100`, `F005=3500`, `Gross=37600`) | `RB01`, `CR01–CR03`, `SD02–SD05`, `AT14` | Verified E2E via both manual form entry (`AT14`) and `Load Sample Data (UAT001)` (`SD02–SD05`) against independent hardcoded literals (`HK$37,600.00`). | **Partial Coverage** *(Automated Pass; **Manual Verification Required** & **Legal Review Required**)* | Manual HR UAT walkthrough, real OS clipboard paste, multi-viewport visual check, and independent legal review remain pending. |

---

## 5. Summary & Explicit Pending Gates

- **Automated Failures**: **0** across all 361 Node.js assertions, 506 Chrome Headless assertions, and 8 Runner Protocol tests.
- **Matrix Summary** (50 tracked items: `AC001–AC018` [18] + `VC01–VC16` [16] + `TC001–TC015` & `UAT001` [16]):
  - **Automated Pass** (full E2E software coverage with no remaining non-automated gate on that item): **35 items** (13 AC, 12 VC, 10 TC)
  - **Partial Coverage** (automated software/browser verification passed; explicit Manual Verification and/or Legal Review gate remains): **15 items** (`AC002`, `AC004`, `AC008`, `AC013`, `AC015`, `VC01`, `VC12`, `VC13`, `VC16`, `TC001`, `TC004`, `TC011`, `TC014`, `TC015`, `UAT001`)
  - **Failed**: **0 items**
- **Non-Automated Gates Explicitly Remaining Pending (NOT marked Passed)**:
  1. **Real OS System Clipboard Paste Test**: Verify `Copy Payment Summary` writes accurate plain text into macOS/Windows system clipboard and pastes cleanly into external editors/email (and verify `S6-M04` native-write non-cancellation Residual Risk documentation remains accurate).
  2. **Manual Visual, Responsive & UX Inspection**: Verify Desktop, Tablet and Mobile layouts (`F016`), `<details>` HR Guidance readability (`F018`), external static link clicks (`F019`), `window.confirm` prompts for Reset & Load Sample Data (`F021`), and Firefox/Safari interactive usability.
  3. **Independent Hong Kong Legal Professional Review**: Section-by-section Cap. 57 review, `BR014` no-notice statutory confirmation, proration & Round Half Up legal adequacy, 2025-05-01 MPF offsetting abolition handling, and IR56F/IR56G obligations (see [LEGAL_REVIEW.md](LEGAL_REVIEW.md)).
