# Manual UAT Record — Stage 6.5

> **Integrity Notice**: This document records the Product Owner's actual manual UAT execution on **FinalPay HK (`v0.8.0 Development`, Git HEAD `6d3cc8f`)** using synthetic fictional data only. It strictly separates (1) **directly verified test evidence**, (2) **Product Owner reported results**, and (3) **items not manually tested**. No test evidence has been fabricated or extrapolated.

## 1. Test Context

- **Application Version**: `v0.8.0 Development` (Git HEAD `6d3cc8f`)
- **Tester**: Product Owner (HR Business Reviewer)
- **Data Policy**: Synthetic fictional data (`F021 UAT001` and synthetic error/review inputs); no live employee data used.
- **Automated Baseline Alongside Manual UAT**: Node.js `361/361`, Chrome Headless `508/508`, Runner Protocol `8/8` (see [TEST_CASES.md](TEST_CASES.md)).

## 2. Directly Verified Evidence

| Item | Scenario Executed | Observed Result | Notes |
|---|---|---|---|
| **UAT001 End-to-End** | Loaded `UAT001` synthetic case and ran `Calculate Final Payment`. | **Passed** — `Completed`, `Gross Final Payment HK$37,600.00`, all payment breakdown lines accurate (`Prior Wages HK$1,000.00`, `Final Salary HK$8,000.00`, `Employer PILON HK$21,000.00`, `Statutory AL HK$3,450.00`, `Contractual AL HK$650.00`, `Commission HK$1,500.00`, `Bonus HK$2,000.00`). | Matches independent hardcoded numeric fixture. |
| **Copy Payment Summary (Real OS Clipboard)** | Clicked `Copy Payment Summary` and pasted into external text target to inspect actual OS clipboard output. | **Passed** — Actual pasted plain-text output verified complete: Synthetic Sample Data marker (`UAT001`), Gross Final Payment `HK$37,600.00`, breakdown lines, warnings/notices, and Reference Only Disclaimer all intact. | Closes the manual real-OS-clipboard paste check; `S6-M04` native Clipboard API non-cancellation limitation remains a documented Residual Risk. |
| **ERR001 (Invalid Date Order)** | Entered invalid date order (start date after termination date) and calculated. | **Passed** — Correctly triggered `Error` and blocked total display (`—`). | Initial test attempt did not trigger due to tester input mistake; passed upon correcting input. Confirmed **not** a software bug. |

## 3. Product Owner Reported Results (Interactive Checks)

The following items were executed manually by the Product Owner and reported as working normally without independent log/screenshot capture:

| Item | Reported Result | Caveat / Verification Boundary |
|---|---|---|
| **W001 (Severance Payment Review)** | Showed `Review Required` and `Calculated Subtotal HK$37,600.00`. | Specific warning code `W001` was **not independently confirmed** during this manual check (verified in automated E2E tests `AT09` and `AT15`). |
| **Reset Form & Sample Data Overwrite / Cancel** | Reported working normally (overwrite confirmation, cancel preserving state, Reset clearing sample and form). | Automated coverage also verified in `RI01–RI16` and `SD01–SD10`. |
| **Safari Browser & Narrowed Desktop Window** | Reported working normally in macOS Safari and narrowed browser window. | Does not substitute for physical mobile/tablet handheld testing. |
| **HR Guidance (`F018`), Worksheet, Copy & Official Links (`F019`)** | Reported working normally (expandable HR guidance, Final Payment Worksheet display, Copy action, and official reference links). | Static link attributes and offline isolation also verified in `CR30` and `AT16`. |

## 4. Items Not Manually Tested (Remaining Open)

1. **Physical Mobile & Tablet Handheld Testing**: No live testing on physical iOS Safari or Android Chrome devices (touch keyboard behaviour, thumb reach, real handheld scrolling).
2. **Screen-Reader Assistive Technology Testing**: No live VoiceOver / NVDA walkthrough.
3. **Full Manual Case-by-Case Execution of `TC001–TC015`**: Automated end-to-end browser coverage exists in `tests/acceptance-e2e.test.html` (`AT01–AT16`), while manual UAT focused on `UAT001`, `W001`, `ERR001`, Reset, Sample Data, Copy, Safari, and narrowed-window checks.
4. **Independent Hong Kong Legal Professional Review**: Statutory verification under Cap. 57, Cap. 608, Cap. 485, and Cap. 112 remains pending qualified legal review (see [LEGAL_REVIEW.md](LEGAL_REVIEW.md)).

---

## 5. Stage 8.4.2 Manual UAT — Bilingual Static UI Localization (`feature/i18n`, 2026-12-17)

- **Branch & Scope**: `feature/i18n` (Stage 8.4 Static UI Localization + Stage 8.4.1 Targeted Quality Improvements; version label remains `v1.0.0 Portfolio Release`, pre-checkpoint development state)
- **Date**: `2026-12-17`
- **Tester**: Product Owner (HR Business Reviewer)
- **Data Policy**: Synthetic fictional data (`F021 UAT001`) only; no live employee data used.

### 5.1 Product Owner Manual UAT Results (10/10 PASS)

| Test ID | Verification Item | Reported Result |
|---|---|---|
| **UAT84-01** | Automatic language detection | **PASS** |
| **UAT84-02** | Manual language switching (`EN` / `繁體中文`) | **PASS** |
| **UAT84-03** | Sample Data loading (`F021 UAT001`) | **PASS** |
| **UAT84-04** | Gross Final Payment `HK$37,600.00` | **PASS** |
| **UAT84-05** | Calculation state preservation across language switches | **PASS** |
| **UAT84-06** | Clipboard copy & fallback behaviour | **PASS** |
| **UAT84-07** | Keyboard operation (focus & activation) | **PASS** |
| **UAT84-08** | `Reset Form` preserving active locale | **PASS** |
| **UAT84-09** | Page reload re-running browser language detection (no persistent storage) | **PASS** |
| **UAT84-10** | Bilingual UI/UX review | **PASS** |

### 5.2 Automated Verification Baseline (Reported Separately)

- **Node.js regression**: `385/385` (13 suites, exit `0`)
- **Chrome Headless regression**: `553/553` (24 suites, exit `0`, including `UI84-01–UI84-18` and real `--accept-lang` checks `LD01–LD03`; Clipboard API simulated in automated suite)
- **Runner Protocol tests**: `8/8` (exit `0`)
- **Responsive verification (Stage 8.4)**: `12/12` exact viewport checks (`1920×1080`, `1440×900`, `1280×800`, `768×1024`, `390×844`, `320×568` in both `en-HK` and `zh-Hant-HK`)

### 5.3 Remaining Open / Deferred Items (Not Completed in Stage 8.4.2)

- **Deferred dynamic localization (Stage 8.5+)**: Dynamic validation errors, domain error messages, calculation status/formulas/worksheet cells, dynamic progress/reference banners, `window.confirm` dialogs, `Copy Payment Summary` plain-text output, and locale-specific `F019` official URL verification remain deferred.
- **Physical mobile & tablet handheld testing**: Remains pending.
- **Screen-reader assistive technology testing**: Remains pending.
- **Independent Hong Kong legal professional review**: Remains pending.

---

## 6. Stage 8.5.2 Manual UAT — Dynamic Message Localization (`feature/i18n`, 2026-12-17)

- **Branch & Scope**: `feature/i18n` (Stage 8.5 Dynamic Message Localization + Stage 8.5.1 Targeted Quality Improvements; version label remains `v1.0.0 Portfolio Release`, pre-checkpoint development state)
- **Date**: `2026-12-17`
- **Tester**: Product Owner (HR Business Reviewer)
- **Data Policy**: Synthetic fictional data (`F021 UAT001` and synthetic error/review inputs) only; no live employee data used.
- **Additional Findings**: None.

### 6.1 Product Owner Manual UAT Results (10/10 PASS)

| Test ID | Verification Item | Reported Result |
|---|---|---|
| **UAT85-01** | Normal calculation — `HK$37,600.00` | **PASS** |
| **UAT85-02** | `ERR001` date validation | **PASS** |
| **UAT85-03** | `W001` severance payment review | **PASS** |
| **UAT85-04** | `W010` tax clearance review | **PASS** |
| **UAT85-05** | `W012` continuous contract uncertainty | **PASS** |
| **UAT85-06** | Average wages reference period | **PASS** |
| **UAT85-07** | Dynamic verification progress | **PASS** |
| **UAT85-08** | Confirmation dialogs | **PASS** |
| **UAT85-09** | User-entered text preservation | **PASS** |
| **UAT85-10** | Overall terminology and usability | **PASS** |

### 6.2 Automated & Independent Verification (Reported Separately)

- **Antigravity Latest Automated Regression (Stage 8.5.1)**:
  - **Node.js regression**: `409/409` (14 suites, exit `0`)
  - **Chrome Headless regression**: `589/589` (26 suites, exit `0`; Clipboard API simulated)
  - **Runner Protocol tests**: `8/8` (exit `0`)
- **ChatGPT Prior Independent Review (Pre-8.5.1 Stage 8.5 Source Package)**:
  - Independent source review and `20/20` Stage 8.5 unit tests (`DM85-01–DM85-20`) passed on the pre-8.5.1 Stage 8.5 source package. Independent verification of the revised Stage 8.5.1 source code and full regression suites is **not** claimed.

### 6.3 Remaining Open / Deferred Items (Not Completed in Stage 8.5.2)

- **Deferred localization (Stage 8.6 & Stage 8.7)**: Calculation formula descriptions, Calculation Details headers/inputs/steps/roll-ups, dynamic Worksheet status/row/total labels, `Copy Payment Summary` plain-text output, Clipboard status feedback messages, and locale-specific `F019` official reference URL verification.
- **Physical mobile & tablet handheld testing**: Remains pending.
- **Screen-reader assistive technology testing**: Remains pending.
- **Independent Hong Kong legal professional review**: Remains pending.

---

## 7. Stage 8.6.2 Manual UAT — Result & Worksheet Localization (`feature/i18n`, 2026-12-17)

- **Branch & Scope**: `feature/i18n` (Stage 8.6 Result & Worksheet Localization + Stage 8.6.1 Targeted Quality Improvements; version label remains `v1.0.0 Portfolio Release`, pre-checkpoint development state)
- **Date**: `2026-12-17`
- **Tester**: Product Owner (HR Business Reviewer)
- **Data Policy**: Synthetic fictional data (`F021 UAT001` and synthetic error/review inputs) only; no live employee data used.
- **Additional Findings**: None.

### 7.1 Product Owner Manual UAT Results (10/10 PASS)

| Test ID | Verification Item | Reported Result |
|---|---|---|
| **UAT86-01** | Payment Summary | **PASS** |
| **UAT86-02** | Payment Breakdown | **PASS** |
| **UAT86-03** | Salary Calculation Formulas | **PASS** |
| **UAT86-04** | PILON Calculation Details | **PASS** |
| **UAT86-05** | Annual Leave Calculation Details | **PASS** |
| **UAT86-06** | Other Payments | **PASS** |
| **UAT86-07** | Final Payment Worksheet | **PASS** |
| **UAT86-08** | Review Warnings and Calculated Subtotal | **PASS** |
| **UAT86-09** | State Integrity | **PASS** |
| **UAT86-10** | Overall Translation and UI/UX | **PASS** |

### 7.2 Automated & Independent Verification (Reported Separately)

- **Antigravity Latest Automated Regression (Stage 8.6.1)**:
  - **Node.js regression**: `426/426` (15 suites, exit `0`)
  - **Chrome Headless regression**: `618/618` (28 suites, exit `0`; Clipboard API simulated)
  - **Runner Protocol tests**: `8/8` (exit `0`)
- **ChatGPT Prior Independent Review (Pre-8.6.1 Stage 8.6 Source Package)**:
  - Independent source review and `15/15` executed Stage 8.6 unit tests passed on the pre-8.6.1 Stage 8.6 source package.
  - `RW86-11` was **not** independently executed (missing `summary-formatter.js` dependency in the review package). Independent verification of the revised Stage 8.6.1 source code and the complete regression suites is **not** claimed.

### 7.3 Remaining Open / Deferred Items (Not Completed in Stage 8.6.2)

- **Deferred localization (Stage 8.7)**: `Copy Payment Summary` plain-text output, Clipboard status feedback messages, and locale-specific `F019` official reference URL verification.
- **Deferred defensive boundary test (Stage 8.8)**: Verify `resolveCalculationSteps()` when `stepDescriptors` contains more entries than canonical `calculation.steps` (recorded as a pending defensive test in `docs/TEST_CASES.md`, not a confirmed defect). *(Resolved in Stage 8.7.1 — `Q87-04` / `RW86-18`; retained above as Stage 8.6.2 historical status.)*
- **Physical mobile & tablet handheld testing**: Remains pending.
- **Screen-reader assistive technology testing**: Remains pending.
- **Independent Hong Kong legal professional review**: Remains pending.

---

## 8. Stage 8.7.2 Manual UAT — HR Guidance, Copy Summary & Official Links Localization (`feature/i18n`, 2026-12-17)

- **Branch & Scope**: `feature/i18n` (Stage 8.7 + Stage 8.7.1 accepted implementation; HEAD `2055251`, pre-checkpoint development state; version label remains `v1.0.0 Portfolio Release`)
- **Date**: `2026-12-17`
- **Tester**: Product Owner (HR Business Reviewer)
- **Data Policy**: Synthetic fictional data (`F021 UAT001`) only; no live employee data used.
- **Additional Findings**: None.
- **Acceptance Status**: **Accepted by Product Owner and independent reviewer.**

### 8.1 Product Owner Manual UAT Results (10/10 PASS)

| Test ID | Verification Item | Reported Result |
|---|---|---|
| **UAT87-01** | English Copy Summary | **PASS** |
| **UAT87-02** | Traditional Chinese Copy Summary | **PASS** |
| **UAT87-03** | Monetary Consistency | **PASS** |
| **UAT87-04** | User-provided Text Preservation | **PASS** |
| **UAT87-05** | Display Roll-up | **PASS** |
| **UAT87-06** | Important Notices and Disclaimers | **PASS** |
| **UAT87-07** | Review-required Subtotal | **PASS** |
| **UAT87-08** | Clipboard Feedback | **PASS** |
| **UAT87-09** | Stale Result Protection | **PASS** |
| **UAT87-10** | Official Reference Links | **PASS** |

- **Cumulative bilingual manual UAT**: **40/40 passed** (Stage 8.4.2 `10/10` + Stage 8.5.2 `10/10` + Stage 8.6.2 `10/10` + Stage 8.7.2 `10/10`).

### 8.2 Acceptance & Automated Verification (Reported Separately)

- **Approved Corrections**: `Q87-01`–`Q87-04` accepted; all four additional defensive improvements (`I18N25`, `CL87-17`, `CL87-18`, `CLU87-13`) accepted.
- **Independently Verified Results**: Node.js `447/447` passed; Runner Protocol `8/8` passed; additional independent simulated clipboard tests `8/8` passed.
- **Local Development Environment Results**: Chrome Headless `654/654` (30 suites, exit `0`; Clipboard API simulated) and Node.js `447/447` (16 suites, exit `0`) re-executed on `2026-12-17` during checkpoint preparation. Independent Chrome verification is **not** claimed.
- **Translation Dictionaries**: `474` keys per locale (`en-HK` and `zh-Hant-HK`) with full key and interpolation-parameter parity.

### 8.3 Remaining Open / Deferred Items (Not Completed in Stage 8.7.2)

- **Stage 8.8**: Whole-application translation coverage audit, remaining release-readiness work, and `v1.1.0` preparation have **not** started.
- **Physical mobile & tablet handheld testing**: Remains pending.
- **Screen-reader assistive technology testing**: Remains pending.
- **Independent Hong Kong legal professional review**: Remains pending (no completed professional legal review is claimed).

---

## 9. Stage 8.9 Targeted UX Corrections & Q892 Refinements Acceptance (`feature/i18n`, 2026-12-17)

- **Branch & Scope**: `feature/i18n` (Stage 8.9 Targeted UX Corrections UX89-01–UX89-05 plus Stage 8.9.2 refinements Q892-01–Q892-03; version label remains `v1.0.0 Portfolio Release`, pre-checkpoint development state)
- **Date**: `2026-12-17`
- **Tester**: Product Owner (HR Business Reviewer)
- **Data Policy**: Synthetic fictional data (`F021 UAT001`) only; no live employee data used.
- **Acceptance Status**: **Accepted by Product Owner.** Checkpoint preparation complete pending Product Owner checkpoint approval.

### 9.1 Product Owner Manual UAT Results (accepted based on Product Owner's confirmation)

| Test ID | Verification Item | Reported Result |
|---|---|---|
| **UAT89-01** | ERR001 blocking error summary appears near Calculate and receives focus | **PASS** |
| **UAT89-02** | EN↔ZH switching updates error text without recalculation or focus stealing | **PASS** |
| **UAT89-03** | Field `aria-invalid` / `aria-describedby` error associations correct | **PASS** |
| **UAT89-04** | Multiple errors do not produce duplicate DOM IDs | **PASS** |
| **UAT89-05** | Input invalidation, reset and successful recalculation clear obsolete errors | **PASS** |
| **UAT89-06** | W011 and W012 review outcomes do not display the blocking summary | **PASS** |
| **UAT89-07** | Worksheet scroll hint matches overflow after resize, locale switch and render | **PASS** |
| **UAT89-08** | Language switcher accessibility attributes preserved in both locales | **PASS** |

- **Cumulative bilingual manual UAT**: **48/48 passed** (Stage 8.4.2 `10/10` + Stage 8.5.2 `10/10` + Stage 8.6.2 `10/10` + Stage 8.7.2 `10/10` + Stage 8.9 `UX89B/UAT89 accepted`).

### 9.2 Automated Verification Baseline (Reported Separately)

- **Node.js regression**: `472/472` (18 suites, exit `0`; independently verified)
- **Chrome Headless regression**: `671/671` (32 suites, exit `0`; verified on Product Owner's Mac; independent Chrome execution not completed in this Kilo environment; Clipboard API simulated in automated suite)
- **Runner Protocol tests**: `9/9` (exit `0`; independently verified)
- **Responsive viewport-locale matrix**: `14/14` accepted based on Product Owner's manual UAT confirmation
- **Dictionary parity**: `474` keys per locale with full key and `{placeholder}` parity

### 9.3 Remaining Open / Deferred Items (Not Completed in Stage 8.9)

- **UAT89-09 physical device testing**: **not recorded as completed** (no specific confirmation). Physical mobile & tablet handheld testing remains pending.
- **UAT89-10 screen-reader testing**: **not recorded as completed** (no specific confirmation). Screen-reader assistive technology testing remains pending. Screen-reader compatibility of the error summary is **not claimed** without manual assistive-technology testing.
- **Independent Chrome execution**: Remains unavailable in this Kilo environment.
- **Independent Hong Kong legal professional review**: Remains pending.
- **Production Positioning**: Educational and portfolio demonstration only; not a production payroll system.

---

## 10. Stage 9.7 / 9.8.1.1 Manual UAT — UI/UX Redesign v1.2.0 (`feature/ui-ux-redesign`, Pending)

- **Branch & Scope**: `feature/ui-ux-redesign` (uncommitted Desktop Concept 3 + Stage 9.8.1.1 + Stage 9.8.2.4.3 Mobile Concept A + Stage 9.8.5 final corrections based on `dee963bade2f80b22bbc63ac72c7b5dd0bf76774`; version label remains `v1.1.0 Portfolio Release`; desktop and mobile UI/UX visual appearance accepted by Product Owner and design scope frozen; no payroll calculation/validation logic changes)
- **Status**: **Pending — functional Manual UAT has not been executed or accepted by Product Owner.** Automated/headless results are recorded separately in [TEST_CASES.md](TEST_CASES.md); they do not substitute for the manual checks below.
- **Data Policy**: Synthetic fictional data only (`F021 UAT001` and synthetic error/review inputs); no live employee data.

### 10.1 Proposed Product Owner Manual Checklist (All Pending)

| Test ID | Verification Item | Expected Observation | Status |
|---|---|---|---|
| **UAT120-01** | Visual direction & command bar | Fluent light enterprise workbench; command bar shows FinalPay HK + Calculate/Sample/Reset + language switcher + `v1.1.0 Portfolio Release` in both locales | Pending |
| **UAT120-02** | Blank state | KPI ribbon shows Not Calculated / `—` / Awaiting Calculation, 0 of 6, W005 info and Gross reference warning; breakdown Pending; Copy disabled | Pending |
| **UAT120-03** | Sample-loaded state | Banner visible; progress 6 of 6; KPI total remains `—` until Calculate; Copy disabled; no UAT001 total shown prematurely | Pending |
| **UAT120-04** | Completed state (EN) | `Gross Final Payment` + `HK$37,600.00` + `Completed`; breakdown/worksheet/reconciliation consistent; Copy enabled | Pending |
| **UAT120-05** | Completed state (zh-Hant-HK) | All ribbon/actions/notices/breakdown/worksheet labels Chinese; same HK$ figures; no clipped text in worksheet status/amounts | Pending |
| **UAT120-06** | Gross vs Subtotal vs Blocked | Review Required shows `Calculated Subtotal` + warning styling; blocked error shows `Calculation Blocked (Error)` + `—` + Error and focused summary; no misleading total | Pending |
| **UAT120-07** | Stale & Reset | Editing after Calculate clears amounts to `—` (`Recalculation Required`), disables Copy; Reset returns to blank and preserves active locale | Pending |
| **UAT120-08** | Roll-up distinction | Annual Leave (Roll-up) and Other Payments (Roll-up) visually distinct from statutory/contractual components; values unchanged and not double counted | Pending |
| **UAT120-09** | Responsive Desktop/Tablet | At 1920/1440/1280/768 no horizontal page overflow, all controls visible, sidebar/workspace/summary readable | Pending |
| **UAT120-10** | Responsive Mobile 390/320 | Compact 2×2 KPI ribbon readable; single-column forms; worksheet scroll hint/table region works; all buttons reachable without page overflow | Pending |
| **UAT120-11** | Language switch & preserved state | EN↔ZH updates all static/dynamic text and ARIA labels without recalculating, losing inputs/expanded details or changing result/copy eligibility; keyboard focus visible | Pending |
| **UAT120-12** | Official links & guidance | All nine official links open correctly from `#official-references`; calculation details and HR guidance disclosures expand/collapse; zero external resources loaded on page open | Pending |
| **UAT120-13** | Error summary from Final Worksheet (AUD120-01) | On Final Worksheet with invalid/incomplete inputs, clicking Calculate shows `Calculation Blocked (Error)` summary visibly above worksheet and moves focus to it; no misleading total | Pending |
| **UAT120-14** | Official guidance shortcut (AUD120-02) | From another section (e.g. Salary) with calculated result, clicking sidebar Official Guidance link scrolls to/reveals `#official-references` while staying on same section with inputs/result/revision unchanged; keyboard activation works | Pending |
| **UAT120-15** | KPI polite live region & worksheet colours (AUD120-03/04) | Manual screen-reader walkthrough of KPI Payment Summary announcements (no duplicate summary announcements) and visual check of worksheet status colour for Completed/Review/Stale/Error | Pending |
| **UAT120-16** | Independent review fixes regression check | Re-check all seven pages EN/zh at 1920/1440/1280/768/390/320 after Stage 9.8.1.1 corrections; no overflow, all controls reachable, worksheet scroll works | Pending |
| **UAT120-17** | Mobile Concept A drawer & quick actions (`MOB120-01–09`, `MAC120-01–09`) | On `≤768px` (`390`/`320`), hamburger opens accessible drawer with 7 sections/statuses, Load Sample/Reset/EN↔zh, quick actions and drawer Official Reference link reveal targets (opening collapsed details) with sticky header clearance | Pending |
| **UAT120-18** | Collapsed shortcut & mixed navigation history (`MAUD120-02/03`) | From Salary, activate `#official-references` (also repeat click), navigate to Annual Leave, press Back → Salary + expanded Official References restored; Forward → Annual Leave restored; inputs and UAT001 `HK$37,600.00` preserved | Pending |

### 10.2 Physical Device & Assistive Technology Status

- Physical iOS/Android handheld testing of the redesigned desktop/mobile layout: **Pending**.
- Screen-reader (VoiceOver/NVDA) walkthrough of ribbon, drawer, navigation, card-style mobile worksheet (`MAUD120-04` semantics risk), live region and error summary: **Pending**; no screen-reader compatibility is claimed.
- AC120-14 / MAC120-10 Product Owner functional Manual UAT: **Pending** — none of UAT120-01–18 has been executed or accepted by Product Owner (only desktop and mobile UI/UX visual appearance has been accepted).
- Independent Hong Kong legal professional review: **Pending** (unchanged).
- For reference only (automated/headless, Stage 9.8.5 targeted execution): Node `488/488` (19 suites), Runner Protocol `9/9`, Chrome Headless targeted runs (`mobile-concept-a-ui` `9/9`, `presentation-v1_2_ui` `16/16`, `acceptance-e2e` `18/18`), `git diff --check` exit 0; full Chrome suite (`run-chrome-tests.mjs`) reserved for Release Readiness Review.
