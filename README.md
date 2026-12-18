# FinalPay HK — Hong Kong Final Payment Calculator

A portfolio project for Hong Kong HR, Compensation & Benefits and Payroll practitioners. Bilingual (English `en-HK` / Hong Kong Traditional Chinese `zh-Hant-HK` on `feature/i18n`), browser-based, HKD, built with native HTML, CSS and ES Modules (zero frameworks, zero third-party runtime packages, zero backend or employee-data transmission).

- **Current Version**: `v1.2.0 Portfolio Release` (**Educational and portfolio demonstration only. Not a production payroll system.**)
- **v1.2.0 Release Preparation (`feature/ui-ux-redesign`)**: Desktop **Concept 3 — Enterprise Workbench** and Mobile **Concept A — Enterprise Drawer** UI/UX visual appearance accepted by Product Owner. Confirmed automated regression: Node.js `488/488` (19 suites), Chrome Headless `696/696` (34 suites), Runner Protocol `9/9`, plus Product Owner Final Manual Smoke Test `7/7` (sample loading, calculation, worksheet copy, language switching, stale-result protection, recalculation, and reset; does not constitute completion of every original Manual UAT case). Translation dictionaries: `479` keys per locale (`474` baseline + `5` mobile keys).
- **Historical `v1.1.0` Baseline**: Stages 8.4–8.9.4 accepted on `feature/i18n` (474 keys/locale, Node `472/472`, Chrome `671/671`, Runner Protocol `9/9`, bilingual Manual UAT `48/48`). See [I18N_REQUIREMENTS.md](docs/I18N_REQUIREMENTS.md) and [I18N_TRANSLATION_INVENTORY.md](docs/I18N_TRANSLATION_INVENTORY.md).
- **Release Scope**: Complete portfolio release (`F001–F021` implemented; `F022–F024` deferred; intelligent payroll features deferred to `v1.3.0`; see [RELEASE_READINESS.md](docs/RELEASE_READINESS.md)). Full original Manual UAT coverage remains incomplete, and independent Hong Kong legal professional review, physical handheld testing, and screen-reader testing remain pending.

## Scope

Full-time monthly-paid Hong Kong employees (permanent, fixed-term and probationary) across ordinary resignation, termination by employer, contract expiry and probation termination, subject to manual eligibility verification. Calculates:

- **F001** Prior-period outstanding wages
- **F002** Final-period basic salary (full month or verified proration policy, with overpayment review control)
- **F003** Employer-payable PILON (whole months, or days/weeks via normally payable days; employee-payable PILON flagged via `W006` without automatic deduction)
- **F004** Unused annual leave payment (independent statutory accrued/pro-rata and additional contractual lines)
- **F005** Manually verified Other Payments (individual accuracy verification, section completeness verification, duplicate-payment detection and core-module overlap control)
- **F006** Gross Final Payment or qualified Calculated Subtotal (never Net Pay), with `W005` informational MPF scope notice, `inputRevision` stale-result protection, Reset Form and Copy Payment Summary
- **F018 & F019** Inline/expandable HR Guidance (informational only; no automatic legal determination), date-only 12-month average wages reference period guidance, and 9 static, offline-safe Hong Kong official reference links (Labour Department, MPFA, IRD)
- **F021** One-click synthetic sample data loader (`Load Sample Data (UAT001)`) with overwrite confirmation, persistent synthetic data marker in UI & Copy Summary until Reset, and full validation/`inputRevision` integration (fictional data only; zero storage or transmission)

Average wages, leave entitlements, notice requirements, proration policy legality and other-payment eligibility are manually verified HR inputs. No automatic MPF, deductions, severance/long service payment, MPF offsetting, tax clearance or annual leave accrual. Special or uncertain cases are held in `Review Required`.

## Architecture

Strict separation of concerns using native browser ES Modules:

- [index.html](index.html) & [styles.css](styles.css) — Hybrid Dashboard + Payroll Worksheet layout and responsive CSS design system (desktop, tablet, mobile).
- [app.js](app.js) — Application entry point, section navigation, Calculate, Reset and Copy orchestration.
- `ui/` — DOM input reading (`input-reader.js`), conditional field visibility (`form-controls.js`), dynamic Other Payments rows (`other-payments.js`), synthetic sample loader (`sample-loader.js`), verification progress & dependency invalidation (`verification.js`), XSS-safe result rendering (`result-renderer.js`), and clipboard/manual-copy handling (`copy-summary.js`).
- `application/` — DOM-decoupled validation (`validation-helpers.js`, `input-validation.js`, `notice-validation.js`, `annual-leave-validation.js`, `other-payments-validation.js`, `review-validation.js`, `cross-module-validation.js`), reusable synthetic sample fixture (`sample-data.js`), centralized dependency rules & `inputRevision` tracker (`data-dependencies.js`), workspace coordinator (`validation-coordinator.js`), Result Builder (`result-builder.js`), and plain-text summary formatter (`summary-formatter.js`).
- `modules/` — Independent pure calculation, exact BigInt cent-precision monetary utilities and shared date-only utilities (`money.js`, `date-utils.js`, `validation.js`, `salary.js`, `notice.js`, `annual-leave.js`, `other-payments.js`, `final-payment.js`).
- `i18n/` — Bilingual dictionaries (`en-hk.js`, `zh-hant-hk.js`), locale detection/localization helpers (`index.js`, `messages.js`), and verified official reference links (`official-links.js`).
- `tests/` — Unit, application-layer and browser integration test suites plus portable regression runners.
- `docs/` — Requirements, Business Rules, Validation Contract, i18n records and Test Cases.

Use synthetic employee data only; never store or enter real employee personal data in this repository.

## Running the App

Browser ES Modules require serving over local HTTP (do not open `index.html` directly via `file://`):

```bash
python3 -m http.server 8000
```

Then open `http://127.0.0.1:8000/index.html` in a modern desktop or mobile browser (browsers without a native month picker, such as Desktop Firefox, accept `YYYY-MM` input with inline format guidance). All calculations run locally in the browser with no external network requests and no `localStorage` writes.

## Running Automated Regression Tests

### Environment Requirements

- **Node.js suites**: Node.js 18+ (zero npm packages required).
- **Chrome browser suites**: Node.js 18+ and Google Chrome or Chromium installed locally (optional `CHROME_PATH` environment variable if installed in a non-standard location).

### Commands

```bash
# Run all 18 JavaScript unit & application suites in Node.js (exits non-zero on failure)
node tests/run-node-tests.mjs

# Run all 32 browser test pages in Chrome Headless via an ephemeral local HTTP server
node tests/run-chrome-tests.mjs

# Run the test runner's own protocol and timeout checks
node --test tests/runner-protocol.test.mjs
```

Both regression runners require an explicit completion signal and validate each reported test ID against [the test manifest](tests/test-manifest.mjs). The results shown in a test page are for manual inspection. A failed assertion, missing or duplicate ID, runtime error, missing result, or timeout produces a non-zero exit code.

- `FINALPAY_TEST_TIMEOUT_MS` sets the wall-clock timeout per Node suite or Chrome page (default `30000`).
- `FINALPAY_CHROME_VIRTUAL_TIME_MS` sets Chrome's virtual-time budget per page (default `5000`). A page that reaches this budget without publishing a complete result fails.

Browser Copy Summary automated tests (including `tests/copy-summary.test.html` and `tests/i18n-cross-feature-ui.test.html`) use a simulated Clipboard API, while real OS system clipboard paste verification was completed historically by the Product Owner during Stage 6.5 Manual UAT (see [MANUAL_UAT.md](docs/MANUAL_UAT.md)); bilingual Manual UAT is now `48/48` cumulative (Stage 8.4.2 `10/10` + Stage 8.5.2 `10/10` + Stage 8.6.2 `10/10` + Stage 8.7.2 `10/10` + Stage 8.9 `UX89B/UAT89 accepted`). Independent Chrome execution has not been completed (Chrome suites are locally verified only). The translation key integrity scanner (`tests/translation-key-scanner.mjs`) is a regex-based extractor, not a full parser, and does not prove complete runtime dynamic-key coverage. Physical mobile/tablet handheld testing, screen-reader testing, and independent Hong Kong legal professional review remain pending (see [RELEASE_READINESS.md](docs/RELEASE_READINESS.md)). Note that the Web Clipboard API provides no cancellation mechanism once a native write is initiated (documented as S6-M04 Residual Risk in [VALIDATION_CONTRACT.md](docs/VALIDATION_CONTRACT.md)).

## Project Documents

- [Development Guidelines (AGENTS.md)](AGENTS.md)
- [Requirements](docs/REQUIREMENTS.md)
- [Business Rules](docs/BUSINESS_RULES.md)
- [Legal Review & Software Control Record](docs/LEGAL_REVIEW.md)
- [Validation & Result Contract](docs/VALIDATION_CONTRACT.md)
- [Automated Acceptance Review & Traceability Matrix](docs/ACCEPTANCE_REVIEW.md)
- [UI/UX & Responsive Design Review](docs/UI_UX_REVIEW.md)
- [UI/UX Redesign v1.2.0 Specification (Concept 3)](docs/UI_UX_REDESIGN_V1.2.md)
- [Manual UAT Record](docs/MANUAL_UAT.md)
- [Portfolio Release Readiness Review](docs/RELEASE_READINESS.md)
- [i18n Requirements & Architecture](docs/I18N_REQUIREMENTS.md)
- [i18n Translation Inventory](docs/I18N_TRANSLATION_INVENTORY.md)
- [Test Cases & Regression Evidence](docs/TEST_CASES.md)
- [Changelog](CHANGELOG.md)

## Disclaimer

**Educational and portfolio demonstration only. Not a production payroll system — not legal advice.** All statutory rules, Employment Ordinance (Cap. 57) section interpretations, company proration/rounding policies, MPF obligations, tax clearance rules and termination payment deadlines require independent verification and professional legal review before any real-world payroll use.
