# Internationalization (i18n) Requirements & Architecture Plan

> **Branch**: `feature/i18n` (branched from `main` / `v1.0.0` at `96b6b45`)
> **Status**: Stage 8.8.4 Acceptance & Git Checkpoint Preparation complete pending Product Owner checkpoint approval (`feature/i18n`, HEAD `e3bbb1e` plus accepted uncommitted Stage 8.8.1–8.8.4 changes; Stages 8.4–8.8.3 accepted; 474 dictionary keys per locale with parity; Node 472/472 independently verified; Chrome Headless 671/671 across 32 suites; Runner Protocol 9/9 independently verified; bilingual Manual UAT 40/40 historical cumulative; `git diff --check` exit 0). Current version remains `v1.0.0 Portfolio Release`; target `v1.1.0` has not been applied. No commit, push, merge, rebase, tag or deployment performed. Stage 8.9 and its Q892-01–Q892-03 refinements complete.

## 1. Objective

Add bilingual **English (`en-HK`)** and **Hong Kong Traditional Chinese (`zh-Hant-HK`)** interface support to FinalPay HK while preserving 100% of existing calculation formulas, validation policies, internal controls, offline capability, privacy guarantees, and automated regression compatibility.

## 2. Language Policy

| Rule | Specification |
|---|---|
| **Supported Locales** | `en-HK` (English — Hong Kong) and `zh-Hant-HK` (Traditional Chinese — Hong Kong). |
| **Initial Language Detection** | Automatically detect browser language preferences on page load using `navigator.languages` (ordered array) and `navigator.language` (single fallback property). |
| **Selection Order** | Iterate through browser preferences in order and select the **first supported language preference**. |
| **Chinese Variant Mapping** | All Chinese language variants (e.g. `zh`, `zh-HK`, `zh-Hant`, `zh-Hant-HK`, `zh-TW`, `zh-MO`, `zh-CN`, `zh-SG`, `zh-Hans`) map to **`zh-Hant-HK`**. |
| **English Variant Mapping** | All English language variants (e.g. `en`, `en-HK`, `en-GB`, `en-US`, `en-AU`, `en-CA`) map to **`en-HK`**. |
| **Unsupported Fallthrough** | Unsupported language tags (e.g. `fr`, `ja`, `ko`) are skipped and fall through to the next browser language preference in `navigator.languages`. |
| **Fallback Language** | **`en-HK`** is the fallback language when no supported preference is found (or when browser language APIs are unavailable/empty). English is the **fallback language**, NOT an unconditional default language. |
| **Manual Session Override** | Manual language selection in the UI overrides automatic browser detection for the **current session only**. |
| **Reset Form Behaviour** | `Reset Form` **preserves** the currently active language (does not reset the UI language). |
| **Page Reload Behaviour** | Reloading the page re-runs automatic browser language detection from `navigator.languages` / `navigator.language`. |
| **Zero Persistent Storage** | Language preference MUST NOT be persisted to `localStorage`, `sessionStorage`, cookies, or any external server. |

## 3. Scope & Non-Negotiable Guardrails

### In Scope
- Accessible language switcher in the Application Header (`EN` / `繁體中文`), disabled during `copyInFlight`.
- Full translation of all application-controlled user-facing text: static HTML (`index.html`), dynamic UI (`ui/`), application validation/result/summary messages (`application/`), user-facing domain errors propagated through `error.message` (including errors originating in `modules/`), and informational date-helper text (`modules/date-utils.js`).
- `document.documentElement.lang` synchronization (`en-HK` ↔ `zh-Hant-HK`) and localized `aria-label`, `title`, `placeholder`, and `<title>`.
- Localized `Copy Payment Summary` plain-text output matching the active UI locale.
- Preserving equivalent legal meaning across all disclaimers, `W005` MPF notice, payment-deadline reminder, `S6-M04` timeout notice, `F018` HR Guidance, and `F021` Synthetic Sample Data markers.
- Locale-specific official Hong Kong reference links (`F019`) **only where official Traditional Chinese URLs are verified** (never invent or guess URLs; retain verified English official URLs with clear locale note where no verified TC URL is confirmed).

### Out of Scope / Strict Guardrails
- **Zero changes to calculation formulas or rounding**: `modules/money.js`, `salary.js`, `notice.js`, `annual-leave.js`, `other-payments.js`, `final-payment.js` arithmetic and Round Half Up policy remain untouched.
- **Zero changes to internal identifiers or codes**: DOM `id`/`value` attributes (`"resignation"`, `"fixed-30"`, `"unsure"`, `"yes"`, `"no"`), Result Object status keys (`"completed"`, `"reviewRequired"`, `"error"`, `"calculated"`, `"notApplicable"`), and codes (`W001–W018`, `ERR001–ERR004`, `ERR_STALE_REVISION`, `ERR_TECHNICAL`) MUST remain canonical and language-independent.
- **Zero third-party libraries, external APIs, tracking, or persistent storage**: Pure native ES Modules (`i18n/`), 100% offline-capable.
- **No automatic legal eligibility inference**: Translated HR Guidance (`F018`) remains strictly informational.

## 4. Architecture Design

1. **Dedicated `i18n/` Module Layer**:
   - `i18n/en-hk.js` — Canonical `en-HK` message dictionary.
   - `i18n/zh-hant-hk.js` — `zh-Hant-HK` message dictionary (100% key and interpolation-parameter parity with `en-hk.js`).
   - `i18n/index.js` — Locale detection (`detectBrowserLocale`), session state (`getLocale`, `setLocale`), and `t(key, params)` with safe placeholder interpolation and fallback to `en-HK`.
2. **Safe DOM Translation (`textContent` & Attribute Setters Only)**:
   - Static HTML elements tagged with `data-i18n`, `data-i18n-placeholder`, `data-i18n-aria-label`, or `data-i18n-title`.
   - Never use `innerHTML` for translated text; preserve XSS safety on user-entered fields (`Custom calculation basis`, Other Payments descriptions).
3. **Result & State Integrity on Language Switch**:
   - Switching language MUST preserve:
     - Active navigation section (`window.location.hash` / visible `.form-section`).
     - Expanded/collapsed state of `Calculation Details` (`<details>` elements) and `HR Guidance` disclosures.
     - Verification Progress count and per-section sidebar status indicators (`confirmed` / `review` / `error`).
     - Synthetic Sample Data (`F021`) active marker and `modified` state (keeping Sample Data row descriptions `"Commission"` and `"Bonus"` unchanged as synthetic user-entered values).
     - Current valid Result Object and Copy Summary eligibility (without recalculation or invalidation).
     - All user-entered text, dynamic Other Payments rows, verification checkboxes, Review Checklist answers, original numeric/date values, and `inputRevision`.
   - Switching language MUST clear obsolete Copy Summary status feedback (`#copy-status`) and manual-copy fallback text (`#manual-copy-text` / `#manual-copy-container`), **without** invalidating the calculation result or disabling Copy eligibility. The next `Copy Payment Summary` operation MUST format plain text in the newly active locale.
   - Switching language MUST re-render the current Result Object, live reference banners, Verification Progress text, sidebar status tooltips, and Sample Data banner in the active locale.
   - Language switcher MUST be locked during `copyInFlight` (`ui/copy-summary.js`).
4. **Domain Error Propagation**:
   - Pure calculation modules (`modules/`) may throw user-facing `RangeError` or `SalaryOverpaymentError` whose `error.message` is caught in `application/` and surfaced to users. Application-layer handlers MUST map these domain errors via structured error classes/keys to localized `t(...)` messages rather than leaking untranslated English strings in `zh-Hant-HK` mode.

## 5. Official Hong Kong Terminology Glossary (Draft for Product Owner Approval)

| English Term (`en-HK`) | Proposed `zh-Hant-HK` Term | Official Reference Basis |
|---|---|---|
| Employment Ordinance (Cap. 57) | 《僱傭條例》（第 57 章） | Hong Kong e-Legislation / Labour Dept |
| Continuous Contract | 連續性合約 | Labour Dept (`cap57b_whole.htm`) |
| Payment in Lieu of Notice (PILON) | 代通知金 | Labour Dept (`cap57i_whole.htm`) |
| Average Monthly / Daily Wages | 每月／每日平均工資 | Labour Dept (`avgMonthSalaryCalculator.htm`) |
| Disregarding Provisions | 不予計算在內的期間及工資（剔除規定） | Labour Dept (`avgMonthSalaryCalculator.htm`) |
| Normally Payable Days | 通常須付給僱員工資的日數 | Labour Dept (`cap57i_whole.htm`) |
| Statutory Annual Leave | 法定年假 | Labour Dept (`cap57d_whole.htm`) |
| Additional Contractual Annual Leave | 額外合約年假 | HR / Contract Policy |
| Severance Payment (SP) | 遣散費 | Labour Dept (`op.labour.gov.hk`) |
| Long Service Payment (LSP) | 長期服務金 | Labour Dept (`op.labour.gov.hk`) |
| End-of-Year Payment | 年終酬金 | Labour Dept (Cap. 57 Part IIA) |
| MPF Relevant Income | 強積金有關入息 | MPFA |
| Gross Final Payment | 離職應付款項總額（扣減前） | Application Control (`BR035`, `BR043`) |
| Calculated Subtotal | 已計算小計 | Application Control (`BR036`) |
| Letter of Release | 同意釋款書 | IRD (`ere_obl.htm`) |

## 6. Acceptance Criteria (`I18N-AC01`–`I18N-AC20`)

| ID | Criterion |
|---|---|
| `I18N-AC01` | **Automatic browser language detection**: Initial load detects browser preferences from `navigator.languages` and `navigator.language`, selecting the first supported preference and skipping unsupported tags. |
| `I18N-AC01a` | **Chinese locale mapping**: All Chinese browser language variants (`zh`, `zh-HK`, `zh-TW`, `zh-CN`, `zh-Hans`, `zh-Hant`, etc.) map to `zh-Hant-HK`. |
| `I18N-AC01b` | **English fallback**: All English browser language variants map to `en-HK`; unsupported or unavailable browser preferences fall back to `en-HK`. |
| `I18N-AC01c` | **Manual language override**: Manual language selection overrides automatic detection for the current session; page reload re-runs browser detection without persistent storage. |
| `I18N-AC02` | **Bidirectional language switching**: Switching `en-HK` → `zh-Hant-HK` → `en-HK` works cleanly across all sections and states without visual or state regressions. |
| `I18N-AC03` | **Dictionary key and interpolation parameter parity**: `en-hk.js` and `zh-hant-hk.js` have 100% identical key sets and matching `{placeholder}` parameter names (verified by automated test); zero raw keys leaked to UI. |
| `I18N-AC04` | **Complete application-controlled UI translation**: All static HTML, dynamic UI labels, validation errors, domain `error.message` strings, reference banners, dialogs, and technical error fallbacks render in the active locale. |
| `I18N-AC05` | **Input and dynamic payment row preservation**: Switching language preserves all entered field values and all dynamic Other Payments rows (descriptions, amounts, row count) without loss or duplication. |
| `I18N-AC06` | **Verification and review state preservation**: Switching language preserves all verification checkboxes, per-row verification checks, and all 7 Review Checklist answers. |
| `I18N-AC07` | **Unchanged `inputRevision`, state preservation and no recalculation**: Switching language does NOT increment `inputRevision`, does NOT trigger recalculation, preserves active navigation section, expanded/collapsed `<details>`, verification progress, Sample Data marker/modified state, current Result Object and Copy eligibility, and clears obsolete `#copy-status` and manual-copy fallback text so the next Copy uses the active locale. |
| `I18N-AC08` | **UAT001 numeric equivalence**: UAT001 produces `Completed` and `Gross Final Payment HK$37,600.00` (with identical leaf breakdown amounts) in both `en-HK` and `zh-Hant-HK`. |
| `I18N-AC09` | **Gross, Subtotal, Error, Null and Zero semantics**: `Gross Final Payment`, `Calculated Subtotal`, `Error` total suppression, `null` (`—`, never `HK$0.00`), verified `HK$0.00`, and `Not Applicable` remain semantically distinct in both languages. |
| `I18N-AC10` | **Stable warning codes, severity and review scopes**: Warning/error codes (`W001–W018`, `ERR001–ERR004`, `ERR_STALE_REVISION`, `ERR_TECHNICAL`), severities, and review scopes (`entitlement`, `deduction`, `paymentRelease`, `informational`) remain identical across locales. |
| `I18N-AC11` | **Localized formulas, calculation steps and Worksheet**: Calculation Details and Final Payment Worksheet render localized formula descriptions, input labels, steps, reference periods, and column headers safely via `textContent`. |
| `I18N-AC12` | **Localized Copy Summary with warnings and disclaimers**: `Copy Payment Summary` generates plain text in the active locale containing status, Gross/Subtotal label, leaf breakdown, Warning IDs, `W005`, deadline reminder, sample marker (when active), and Reference Only Disclaimer. |
| `I18N-AC13` | **Clipboard lock, timeout, fallback and stale-result protection**: `copyInFlight` disables the language switcher alongside form actions, timeout/fallback messages localize cleanly, `S6-M04` non-cancellation notice is preserved, and stale results remain non-copyable. |
| `I18N-AC14` | **Equivalent legal disclaimer and HR Guidance meanings**: All `F018` HR Guidance notes, Out-of-Scope prohibitions, average-wages informational disclaimers, and Reference Only Disclaimers preserve accurate, equivalent meaning in both locales without implying legal certification. |
| `I18N-AC15` | **Safe locale-specific official reference links where verified**: `F019` official links display localized labels, use verified locale-specific official URLs where confirmed, retain `target="_blank" rel="noopener noreferrer"`, and never transmit form data. |
| `I18N-AC16` | **Reset and Sample Data controls**: `Reset Form` clears data/sample marker while **preserving the current language**; `Load Sample Data (UAT001)` displays localized overwrite confirm and persistent Synthetic Sample Data banner until Reset. |
| `I18N-AC17` | **Responsive testing across six viewports in both languages**: Zero horizontal overflow, zero button overlap, and readable layout verified across `1920×1080`, `1440×900`, `1280×800`, `768×1024`, `390×844`, and `320×568` in both `en-HK` and `zh-Hant-HK`. |
| `I18N-AC18` | **HTML `lang` and accessibility localization**: `html[lang]` updates (`en-HK` ↔ `zh-Hant-HK`), and `aria-label`, `title`, `placeholder`, `<title>`, and focus indicators remain accessible in both languages. |
| `I18N-AC19` | **Zero external API, tracking and persistent storage**: Language detection and switching make zero outbound network requests and zero `localStorage`/`sessionStorage`/cookie writes. |
| `I18N-AC20` | **Full existing regression and new i18n tests**: All existing regression tests (361 Node + 508 Chrome + 8 Protocol) continue to pass alongside new i18n unit, browser E2E, and parity tests registered in `tests/test-manifest.mjs`. |

## 7. Stage 8.3 — Core Architecture Implementation Record

### 7.1 Core Module Responsibilities

| Module | Responsibility |
|---|---|
| `i18n/index.js` | Browser locale detection (`detectBrowserLocale`), canonical locale validation (`isSupportedLocale`), in-memory session locale state (`getLocale`, `setLocale`), pure translation & single-pass interpolation (`t`, `tForLocale`), explicit-locale availability checks (`hasTranslation`, `hasTranslationForLocale`), and isolated instance factory (`createI18n`). Zero DOM access, zero network calls, zero persistent storage. |
| `i18n/en-hk.js` | Frozen (`Object.freeze`) canonical English (Hong Kong) dictionary (`enHK`) serving as both the `en-HK` message source and the fallback dictionary. Stage 8.3 holds an initial representative subset (18 keys covering common labels, calculation statuses, and parameterized messages). |
| `i18n/zh-hant-hk.js` | Frozen (`Object.freeze`) Hong Kong Traditional Chinese dictionary (`zhHantHK`) maintaining 100% key and `{placeholder}` parameter parity with `enHK`, using approved Section 5 terminology. |

### 7.2 Public Function Contracts (`i18n/index.js`)

| Export | Signature / Value | Contract |
|---|---|---|
| `FALLBACK_LOCALE` | `"en-HK"` | Canonical fallback locale when no supported browser preference matches or when a key is absent in the active dictionary. |
| `SUPPORTED_LOCALES` | `Object.freeze(["en-HK", "zh-Hant-HK"])` | Canonical supported locale identifiers. |
| `MISSING_TRANSLATION_FALLBACK` | `"—"` | Safe, deterministic display fallback returned when a key or interpolation parameter is missing; prevents raw key or raw `{placeholder}` leakage. |
| `isSupportedLocale(locale)` | `(unknown) => boolean` | Returns `true` only for exact canonical values `"en-HK"` or `"zh-Hant-HK"`. |
| `detectBrowserLocale(preferences?)` | `(string \| string[] \| { languages?, language? } \| null) => "en-HK" \| "zh-Hant-HK"` | Evaluates ordered language candidates (accepting testable inputs or safely reading `globalThis.navigator.languages` then `navigator.language`). Maps all valid `zh*` tags to `"zh-Hant-HK"`, all valid `en*` tags to `"en-HK"`, skips unsupported/malformed tags, and falls back to `"en-HK"`. |
| `getLocale()` | `() => "en-HK" \| "zh-Hant-HK"` | Returns the active canonical locale stored strictly in memory. |
| `setLocale(locale)` | `(unknown) => boolean` | Accepts canonical supported locales only; updates in-memory locale and returns `true`. Rejects unsupported/invalid values deterministically by leaving active locale unchanged and returning `false`. Never writes to `localStorage`, `sessionStorage`, or cookies. |
| `t(key, params?)` | `(string, Record<string, unknown>?) => string` | Resolves `key` via `Object.hasOwn` in the active dictionary, falling back to `en-HK`, then applies single-pass `{name}` interpolation without code evaluation or DOM/state side effects. |
| `hasTranslation(key)` | `(string) => boolean` | Returns whether `key` resolves in the active locale or `en-HK` fallback dictionary, without mutating locale state. |
| `hasTranslationForLocale(locale, key)` | `(string, string) => boolean` | Returns whether `key` resolves in the explicit locale (normalizing unsupported locales to `en-HK`) with `en-HK` fallback, without reading or mutating the active global locale. |
| `tForLocale(locale, key, params?)` | `(string, string, Record<string, unknown>?) => string` | Resolves `key` deterministically for an explicit locale (unsupported locales and missing keys fall back to `en-HK`) with single-pass interpolation, without mutating active global locale state. |
| `createI18n(options?)` | `({ dictionaries?, initialLocale? }?) => { getLocale, setLocale, hasTranslation, hasTranslationForLocale, t, tForLocale }` | Creates an isolated in-memory i18n instance for deterministic testing (including partial-dictionary fallback tests) without mutating shared module state. |

### 7.3 Fallback, Missing-Key & Missing-Parameter Behaviour

- **Locale fallback**: When `preferences` is omitted, empty, malformed, throws on navigator getter access, or contains only unsupported tags (e.g. `fr-FR`, `ja-JP`), `detectBrowserLocale()` returns `"en-HK"`.
- **Dictionary fallback**: When the active locale is `"zh-Hant-HK"` and a key is absent from `zhHantHK`, `t()` resolves the key from `enHK` (`FALLBACK_LOCALE`).
- **Missing or invalid keys**: Non-string, empty, unknown, or prototype-chain keys (`toString`, `constructor`, `__proto__`, `valueOf`) return `MISSING_TRANSLATION_FALLBACK` (`"—"`). Raw translation keys are never returned to users.
- **Missing or invalid parameters**: Omitted `params`, non-object `params`, missing own property, `undefined`, `null`, `NaN`, or prototype-only properties resolve to `"—"` rather than exposing raw `{param}` tokens.
- **Zero & empty-string preservation**: Numeric `0` and empty string `""` are preserved verbatim (`"0"`, `""`) and never treated as missing.
- **Single-pass non-executing interpolation**: `template.replace(/\{([a-zA-Z0-9_]+)\}/g, ...)` replaces placeholders in one pass so interpolated values containing `{other}`, `${1+1}`, or `<script>` are returned literally without re-interpolation or execution.

### 7.4 Dictionary Key Naming Conventions

- Dot-separated `camelCase` namespace hierarchy: `<domain>.<subGroup>.<item>` (validated by `/^[a-z][a-zA-Z0-9]*(\.[a-z][a-zA-Z0-9]*)+$/` in `I18N22`).
- Examples: `common.choice.yes`, `action.calculateFinalPayment`, `summary.grossFinalPayment`, `status.reviewRequired`, `progress.sectionsConfirmed`, `otherPayments.duplicate.pending`, `sample.banner.loaded`.
- Both dictionaries must stay flat `Object.freeze({ ... })` maps with 100% key parity and 100% `{placeholder}` parameter parity, verified automatically in `I18N20–I18N21`.

### 7.5 Stage 8.3 Test Coverage & Remaining Work

- **New i18n unit suite**: `tests/i18n.test.js` and `tests/i18n.test.html` (`I18N01–I18N24`, registered in `tests/test-manifest.mjs` under `sharedSuites` so both Node.js and Chrome Headless execute all 24 checks).
- **Remaining implementation work (Stage 8.4+)**:
  1. Expand `i18n/en-hk.js` and `i18n/zh-hant-hk.js` incrementally across all 409 proposed keys from `docs/I18N_TRANSLATION_INVENTORY.md`.
  2. Integrate the accessible header language switcher (`EN` / `繁體中文`), `html[lang]` sync, static `data-i18n*` DOM binding, `copyInFlight` lock, and state-preserving live re-rendering in `app.js` and `ui/`.
  3. Localize application validation, Result Builder, domain errors (`modules/`), average wages reference guidance, and Copy Payment Summary formatter.
  4. Verify locale-specific official reference links (`F019`) against official Hong Kong government URLs (`I18N-AC15`).
  5. Execute bilingual E2E acceptance tests and 6-viewport responsive visual inspection (`I18N-AC17`).

## 8. Stage 8.4 — Static UI Localization Record

### 8.1 Implemented Static Translation Coverage

- **Dictionaries (`i18n/en-hk.js`, `i18n/zh-hant-hk.js`)**: Expanded to **215** keys per locale (100% key parity, 100% `{placeholder}` parameter parity, `Object.freeze`, dot-separated `camelCase` naming).
- **Source Review Terminology Updates Applied**:
  - `Completed` → `計算完成`
  - `Synthetic Sample Data` → `虛構示範資料`
  - `Unsure` → `未能確定`
  - Synthetic Sample Data payment descriptions (`"Commission"`, `"Bonus"`) remain unchanged as user-entered values.
  - Stage 8.4.1 legal guidance refinements: `salary.guidanceItem2Body` covers both late-paid and unpaid overdue wages in both languages; `review.guidanceItem1Body` distinguishes redundancy dismissal / non-renewal from lay-off and replaces misleading `豁免安排` with accurate non-retrospective pre-transition MPF offsetting terminology (`轉制前的強積金「對沖」安排（不具追溯力）`).
- **Static DOM Bindings (`index.html`)**: **242** `data-i18n*` bindings across **204** unique keys covering `<title>`, header subtitle/version, language switcher `aria-label`, sidebar navigation & headings, all 6 form sections (headings, intros, labels, `<option>` display text, placeholders, static `<small>` help, `F018` HR Guidance disclosures, verification checkbox labels), `<template id="other-payment-template">` dynamic row labels, action buttons, worksheet static headings/columns/disclaimers/manual-copy label, right-panel static headings/labels/disclaimers, `F019` official link labels (preserving verified `href`/`target`/`rel`), and footer.
- **Static DOM Localization Module (`ui/dom-i18n.js`)**:
  - `applyStaticTranslations(root)`: Synchronizes `document.documentElement.lang` and updates `[data-i18n]`, `[data-i18n-placeholder]`, `[data-i18n-aria-label]`, and `[data-i18n-title]` strictly via `textContent` / `setAttribute` (zero `innerHTML`).
  - **Missing-key fail-safe**: Checks `hasTranslation(key)` before writing; missing keys never overwrite existing static warnings or labels with `"—"`.
  - **Interactive-child guard**: Never overwrites `textContent` on elements containing nested `input`, `select`, `textarea`, `button`, or `a`.
  - `initializeLanguageSwitcher(...)`: Runs `detectBrowserLocale()`, binds `#lang-en` / `#lang-zh`, syncs `aria-pressed` & `.active`, blocks switching while `isCopyInFlight()`, and invokes `clearObsoleteCopyNotice()` on locale switch.

### 8.2 State Preservation Mechanisms

- Language switching never reloads the page, never dispatches `input`/`change` events, never mutates `inputRevision`, and never triggers recalculation.
- Preserved across `en-HK` ↔ `zh-Hant-HK`: all form values, dynamic Other Payments rows, verification checkboxes, Review Checklist answers, Verification Progress (`#progress-text` & `<progress>`), active navigation section, expanded/collapsed `<details>`, Sample Data banner/modified state, current valid Result Object, and Copy eligibility.
- `clearObsoleteCopyNotice()` (`ui/copy-summary.js`) clears `#copy-status` and `#manual-copy-container` on language switch without disabling `#copy-summary` or invalidating the calculation result.
- `Reset Form` preserves the currently active locale; page reload re-runs `detectBrowserLocale()` with zero persistent storage.
- `acquireCopyInteractionLock()` (`ui/copy-summary.js`) disables `#lang-en` and `#lang-zh` during `copyInFlight` and restores them automatically on completion/timeout.

### 8.3 Remaining Untranslated Content (Deferred to Stage 8.5+)

- Dynamic Verification Progress text (`ui/verification.js`), sidebar status tooltips (`nav.tooltip.*`), and dynamic average-wages reference banners (`modules/date-utils.js`).
- Dynamic validation error & review messages (`application/*-validation.js`), domain errors propagated from `modules/`, and Result Object rendering (status badges, formulas, calculation steps, worksheet rows, warnings, Sample Data banner, duplicate-row notice).
- `Copy Payment Summary` plain-text formatting (`application/summary-formatter.js`) and clipboard status messages (`ui/copy-summary.js`), plus `window.confirm` dialogs (`app.js`).
- Locale-specific official reference link URL verification (`I18N-AC15`).

## 9. Stage 8.5 — Dynamic Message Localization Record

### 9.1 Structured Message Architecture

- **Additive Message Descriptor Contract**: Validation issues, review warnings, informational notices (`W005`, deadline notice), and top-level result headlines retain all canonical fields (`item`, `itemId`, `field`, `severity`, `code`, `scope`, `reason`, `answer`, `rowIndex`, `affectedItems`, `errorCategory`, English `message`) and add `messageKey` (+ optional `messageParams`). Business decisions never read translated strings and never reverse-match English sentences.
- **Locale-Independent Pure Calculation Modules (`modules/`)**: Pure calculators (`salary.js`, `money.js`, `notice.js`, `annual-leave.js`, `other-payments.js`, `final-payment.js`, `date-utils.js`) have **zero** imports from `i18n/`. User-facing domain `RangeError`s and `SalaryOverpaymentError` carry additive `error.errorKey`, and `date-utils.js` attaches additive `ruleCode` (`BR014` / `BR021`) and `payingParty` metadata.
- **Safe Message Resolution (`i18n/messages.js`)**:
  - `resolveLocalizedMessage(descriptor, fallbackText)`: Resolves `messageKey` + `messageParams` when present; if a required translation key is missing, falls back to canonical `descriptor.message` or `error.technical.unexpected` — never silently replacing errors or legal warnings with `"—"`.
  - `formatLocalizedIssuePrefix(issue)`: Localizes severity/scope labels (`Error`, `Entitlement Review`, `Deduction Review`, `Payment Release Review`, `Info`) while preserving exact canonical codes (`ERR001–ERR004`, `W001–W018`, `ERR_TECHNICAL`, `ERR_STALE_REVISION`).
  - `formatLocalizedLengthOfService(startDate, endDate)` & `formatLocalizedAverageWagesReference(referenceInfo)`: Localize date-only service length and 12-month reference period guidance strictly from structured fields.
  - `createDomainErrorDescriptor(error, defaultKey)`: Maps caught module domain errors via `error.errorKey` without inspecting English text.

### 9.2 Localized Dynamic Coverage & Live Re-rendering

- **Dictionaries**: **357** keys per locale (`en-hk.js` and `zh-hant-hk.js`, +142 keys over Stage 8.4, 100% key and `{placeholder}` parity).
- **Covered in Stage 8.5**:
  - All 8 application validation modules (`validation-helpers.js`, `input-validation.js`, `notice-validation.js`, `annual-leave-validation.js`, `other-payments-validation.js`, `review-validation.js`, `cross-module-validation.js`, `validation-coordinator.js`) covering `ERR001–ERR004` and `W001–W018`.
  - User-facing domain errors from `modules/` and safe `ERR_TECHNICAL` / `ERR_STALE_REVISION` technical failure messaging (without leaking internal DOM/implementation errors).
  - Dynamic UI: Verification Progress (`#progress-text`), sidebar status tooltips, average wages reference banners (`#notice-reference-guidance`, `#leave-reference-guidance`, detail/worksheet notes), Length of Service (`#summary-length-of-service`), `#review-warnings` (including `W005`, deadline notice, Sample Data notice, stale/error notices), Sample Data loaded/modified banners, duplicate Other Payments messages, and `window.confirm` dialogs.
- **Live Re-rendering Without Recalculation**: `refreshDynamicPresentationForLocale()` in `app.js` refreshes Verification Progress, sidebar tooltips, duplicate notice, reference banners, Sample Data banner, and re-renders the cached `lastRenderedView` (valid result, error result, stale, failure, or initial) using the **existing** `Result Object` without calling `buildFinalPaymentResult()` or incrementing `inputRevision`.

### 9.3 Deferred Content (Stage 8.6 & Stage 8.7)

- Calculation formula descriptions, Calculation Details headers/inputs/steps/roll-ups, and dynamic Worksheet status/row/total labels (`Stage 8.6`).
- `Copy Payment Summary` plain-text output and Clipboard status feedback messages (`Stage 8.6`/`8.7`).
- Locale-specific official reference link URL verification (`I18N-AC15`, `Stage 8.7`).

## 10. Stage 8.6 — Result & Worksheet Localization Record

### 10.1 Structured Result Presentation Contract

Additive presentation metadata attached in `application/result-builder.js` while keeping all canonical fields (`id`, `itemId`, `group`, `label`, `status`, `amount`, `issueCodes`, `issues`, `reason`, `calculation.formula`, `calculation.inputs`, `calculation.steps`, `total.type`, `total.label`, `total.amount`) untouched:

- **Payment Line**: `labelKey` (+ optional `labelParams` for blank-name Other Payments fallback `payment.otherFallbackLabel`; omitted when the user entered a payment name so user text stays verbatim) and `reasonKey` for all 9 structured line reasons/notes.
- **Calculation Object**: `formulaKey` (`formula.priorWages`, `formula.finalSalaryFull`, `formula.finalSalaryPartial`, `formula.pilonMonthly`, `formula.pilonDaily`, `formula.statutoryLeave`, `formula.contractualLeave`, `formula.otherPayment`) and `stepDescriptors` (`[{ messageKey, messageParams, message }]`) preserving exact operands, arithmetic operators, and rounding outcomes.
- **Total Object**: `total.labelKey` (`summary.grossFinalPayment`, `summary.calculatedSubtotal`, or `null`).
- **Safe Resolvers (`i18n/messages.js`)**: `resolvePaymentLineLabel()`, `resolveFormulaDescription()`, `resolveCalculationSteps()`, and `resolveLineReason()` — all backed by Stage 8.5.1 missing-key and missing-parameter fallback protection so formulas, steps, and explanations never silently degrade to `"—"`.

### 10.2 Localized Coverage & Deferred Scope

- **Dictionaries**: **427** keys per locale (`en-hk.js` and `zh-hant-hk.js`, +70 Stage 8.6 keys, 100% key and `{placeholder}` parity).
- **Covered in Stage 8.6 (`ui/result-renderer.js`)**:
  - Result Panel (`#total-type`, `#calculation-status`, all `#result-*` breakdown & roll-up lines, stale/initial/error/no-calculable labels).
  - Calculation Details (headings, localized `Formula:`/`Inputs:`/`Steps:`/`Reason:`/`Note:` prefixes, all 18 input labels, localized `prorationMethod`, `noticePeriodUnit`, boolean `Yes`/`No`, blank value label, roll-up note, and verbatim XSS-safe `prorationBasis` & Other Payments names).
  - Final Payment Worksheet (Employment Summary localized termination reason, probation status & Length of Service; `#worksheet-status`; all payment rows, statuses, formulas, inputs, steps, issues, reference notes; and `#worksheet-total-label`).
- **Deferred to Stage 8.7**:
  - Full bilingual `Copy Payment Summary` plain-text output (`application/summary-formatter.js` remains canonical English with zero regressions).
  - Clipboard status feedback messages (`ui/copy-summary.js`).
  - Locale-specific official reference URL replacement (`I18N-AC15`).

## 11. Stage 8.7 — HR Guidance, Copy Summary & Official Links Record

- **Dictionaries**: **473** keys per locale at Stage 8.7 completion (`en-hk.js` and `zh-hant-hk.js`, +46 Stage 8.7 keys, 100% key and `{placeholder}` parity); **474** keys per locale after Stage 8.7.1 (`copySummary.rollup.annualLeave`).
- **Explicit-Locale Summary Formatter (`application/summary-formatter.js`)**:
  - `formatPaymentSummary(result, snapshot, { ..., locale = "en-HK" })` accepts an explicit `locale` option via `tForLocale()` without reading or mutating global locale state when omitted (100% backward-compatible deterministic English default).
  - `ui/copy-summary.js` binds `targetLocale = getLocale()` and `inputRevision` at the start of every copy attempt, localizing both the generated summary and all Clipboard status messages (`clipboard.*`) while preserving `copyInFlight`, `copyAttemptId`, `5000ms` timeout, `S6-M04` non-cancellation notice, language-switcher locking, and late-completion protection.
- **Verified Official Reference Links (`i18n/official-links.js` & `ui/dom-i18n.js`)**:
  - Centralized static HTTPS registry for all 9 `F019` references (`cap57b`, `cap57c`, `cap57d`, `avgWagesCalc`, `cap57i`, `statutoryCalc`, `mpfOffsetting`, `mpfaEmployees`, `irdObligations`), live-verified on `2026-12-17` for both `en-HK` and `zh-Hant-HK`.
  - Corrected pre-existing label swap between `cap57d` (Termination of Contract of Employment & PILON) and `cap57i` (Annual Leave).
  - `resolveOfficialLink()` supports safe English fallback with `links.englishOnlyNote` and enforces static `https://`, `target="_blank"`, and `rel="noopener noreferrer"` without opening, fetching, or preloading destinations.
- **F018 HR Guidance Review**: Verified bilingual equivalence and approved HK payroll terminology across all 5 guidance panels; refined `review.guidanceItem1Title` (`取消強積金「對沖」`) and `review.guidanceItem3Body` (`7 日`) for strict consistency.
- **Deferred to Stage 8.8**: Whole-application translation coverage audit, responsive verification across all 6 viewports in both languages, and final `v1.1.0` release readiness. (The defensive surplus `stepDescriptors` boundary test was resolved in Stage 8.7.1 `Q87-04` / `RW86-18`.)

## 12. Stage 8.7.1 — Targeted Quality Improvements Record

Required corrections only; no calculation modules, validation rules, legal content, or UI layout were changed. The dictionaries gain one non-navigation summary label key (`copySummary.rollup.annualLeave`), bringing each locale to **474** keys with parity preserved.

- **`Q87-01` Stale Clipboard Timeout (`ui/copy-summary.js`)**: The `ClipboardTimeoutError` branch now captures `isStillCurrent()` before advancing `copyAttemptId`. Invalidated attempts return a stale outcome (`staleAfterAsync: true`, `fallback: false`, `reason: "staleRevision"`) without obsolete summary text or manual fallback/status restoration; the clipboard lock, 5,000 ms default timeout, control restoration and `S6-M04` residual risk disclosure are preserved. Verified in both locales by `CLU87-14` and `CLU87-15`.
- **`Q87-02` English Summary Compatibility (`application/summary-formatter.js`, `i18n/en-hk.js`, `i18n/zh-hant-hk.js`)**: The Annual Leave display roll-up now uses non-navigation key `copySummary.rollup.annualLeave` (`"Annual Leave"` / `"年假薪酬"`) instead of `nav.annualLeave`, removing the `04.` navigation prefix while preserving amounts and display-only aggregation semantics. Exact output is asserted by `CL87-19` for both locales.
- **`Q87-03` Exact Official Link Mapping Tests (`tests/i18n-copy-links.test.js`, `tests/i18n-copy-links-ui.test.html`)**: `CL87-13` and `CLU87-10` now compare all nine official link identifiers against independently hardcoded English and Traditional Chinese URLs and labels, detecting swapped or incorrect destinations without live network calls; existing HTTPS, `target`, `rel`, privacy and zero-network assertions remain.
- **`Q87-04` Surplus Calculation Step Descriptors (`i18n/messages.js`)**: `resolveCalculationSteps()` now uses canonical `calculation.steps` length and order as authoritative whenever present, ignoring surplus `stepDescriptors`, returning `[]` for empty canonical arrays, and preserving localized steps, canonical fallback, legacy compatibility and missing-parameter protection. Verified by `RW86-18` (Node.js and Chrome Headless).
- **Additional hardening retained**: Explicit-locale availability resolution (`I18N25`), official-link URL/label fail-safe (`CL87-17`), caller-provided sample notice preservation (`CL87-18`), and explicit unsupported copy-locale fallback (`CLU87-13`).
- **Tests & Docs**: Added `CL87-19`, `CLU87-14`, `CLU87-15`, and `RW86-18`; updated `tests/test-manifest.mjs`, `docs/TEST_CASES.md`, and this record. All Stage 8.7.1 tests executed and passed (`447/447` Node, `654/654` Chrome Headless, `8/8` Runner Protocol).

## 13. Stage 8.7.2 — Manual UAT Acceptance Record

- **Manual UAT**: `UAT87-01–UAT87-10` all **PASS** with no additional findings; cumulative bilingual manual UAT **40/40** passed. Full record in [MANUAL_UAT.md](MANUAL_UAT.md).
- **Acceptance**: Stage 8.7.2 accepted by the Product Owner and independent reviewer; `Q87-01`–`Q87-04` and all four additional defensive improvements accepted.
- **Verification**: Approved results record Node.js `447/447` (independently verified), Runner Protocol `8/8` (independently verified), additional independent simulated clipboard tests `8/8`, and Chrome Headless `654/654` in the local development environment (independent Chrome verification not claimed); dictionaries **474** keys per locale with full key and parameter parity. Local checkpoint regression re-executed on `2026-12-17`: Node.js `447/447`, Chrome Headless `654/654`, Runner Protocol `8/8`, `git diff --check` exit `0`.
- **Checkpoint Preparation (Stage 8.7.3)**: Documentation reconciled only; no application source changes, version bump, commit, push, merge, rebase, tag, deployment, or Stage 8.8 work.
- **Outstanding**: Physical mobile/tablet testing, screen-reader testing, independent Hong Kong legal professional review, and Stage 8.8 release-readiness work remain pending.

## 14. Stage 8.8.1 Translation Quality Audit & Stage 8.8.2 Corrections Record

Executed on 2026-12-17 on `feature/i18n` (starting from committed checkpoint `e3bbb1e`; version remains `v1.0.0 Portfolio Release`). No payroll calculation, validation rule, legal content, dictionary count, or manual UAT result is changed.

### 14.1 Stage 8.8.1 Read-Only Audit Findings

- **Baseline confirmed**: Dictionaries contain **474** keys per locale with full key and `{placeholder}` parity; the dictionaries are the authoritative implemented key set. No orphan keys were identified in the audit.
- **AUD-01 (Confirmed defect)**: `application/summary-formatter.js` mapped probation status `unsure` to `common.unsure` (absent from both dictionaries), so Copy Summary rendered `—` instead of `Unsure` / `未能確定` even though the UI renderer used `common.choice.unsure`.
- **AUD-02 (Intentional defensive boundary)**: `formatSampleNotice()` preserves a caller-provided non-blank `notice` verbatim when `caseId` is absent; missing/blank notices use localized defaults, and system-generated sample notices with `caseId` are localized. Normal UI-generated sample descriptors always pass `caseId: "UAT001"`. This boundary is preserved deliberately.
- **AUD-03 (Documentation drift)**: Pre-checkpoint/pre-commit status text and historical proposed keys required reconciliation with the committed checkpoint and the authoritative implemented 474-key dictionary set.
- **AUD-04 (Guardrail gap)**: No production key-integrity suite existed to catch missing keys in mapping objects such as `common.unsure` or to validate documented dynamic key patterns.

### 14.2 Stage 8.8.2 Resolutions

- **AUD-01**: Updated `PROBATION_STATUS_KEYS.unsure` in `application/summary-formatter.js` to `common.choice.unsure`; no dictionary key added. Added `CL87-20`, `CL87-21`, and `CL87-22` (Node.js and Chrome Headless) covering probation `yes`/`no`/`unsure` in both locales, localized W012 Review Required output, Copy Summary eligibility, and unchanged leaf amounts / Calculated Subtotal semantics using deterministic `UAT001` fixture data.
- **AUD-02**: Preserved `CL87-18` and added `CL87-23` (modified sample descriptors without `caseId` in both locales: caller notice verbatim, missing/blank notice localized) and `CL87-24` (normal UI-generated loaded/modified sample notices stay localized). No `app.js` or sample-data redesign and no scope expansion.
- **AUD-03**: Reconciled `docs/I18N_TRANSLATION_INVENTORY.md`, this document, `docs/TEST_CASES.md`, and `CHANGELOG.md`. Historical Stage 8.2.2 inventory rows and proposed key names are explicitly marked historical; no new manual UAT was performed.
- **AUD-04**: Added dependency-free `tests/translation-key-scanner.mjs` and Node-only suite `tests/i18n-key-integrity.test.js` (`KI88-01–KI88-09`, registered in `tests/test-manifest.mjs` under `nodeOnlySuites`, not as a browser suite). The regex-based scanner inspects production HTML/JavaScript (`index.html`, `app.js`, `ui/`, `application/`, `modules/`, non-dictionary `i18n/`) excluding dictionary definitions, tests, docs, CSS and other non-production files. It covers static calls, HTML `data-i18n`/title/placeholder/accessibility attributes, mapping objects, structured `messageKey`/`labelKey`/`formulaKey`/`reasonKey` metadata, official link label keys, and the documented dynamic pattern `validation.review.<prefix>.yes/.confirm`. Every recognized reference is checked against both dictionaries; missing-key errors include key and `file:line:column`; potentially unused keys are reported as diagnostic only. Negative tests `KI88-06–KI88-08` prove detection of `common.unsure` in a mapping object, invalid HTML/metadata/single-locale keys, and missing dynamic `yes`/`confirm` keys. **Limitation**: the scanner is a regex-based extractor, not a full JavaScript/HTML parser; it does not strip comments, only recognizes same-line quoted dotted literals, and cannot prove 100% coverage of all runtime-constructed keys beyond the explicitly documented dynamic pattern.
- **Regression results (local, 2026-12-17)**: `node tests/run-node-tests.mjs` **461/461 passed** across 17 suites (exit 0); `node tests/run-chrome-tests.mjs` **659/659 passed** across 30 suites (exit 0; local development environment only, Clipboard API simulated — independent Chrome verification not claimed); `git diff --check` exit 0. Dictionaries remain **474** keys per locale with full parity.
- **Not performed**: No commit, push, merge, rebase, tag, deployment, version bump, new manual UAT, or Stage 8.8.3 work. Remaining release-readiness items (responsive/manual verification, screen-reader testing, independent legal review, final `v1.1.0` preparation) are unchanged and pending.

### 14.3 Stage 8.8.2.1 Guardrail Quality Improvements (`Q882-01`, `Q882-02`)

- **`Q882-01` Actionable Test Failure Diagnostics**: `tests/i18n-key-integrity.test.js` now sends production scanner diagnostics through the existing structured `report.errors` channel so the parent Node runner displays source file, line/column, invalid key, localised dictionary (`en-HK` / `zh-Hant-HK`) and dynamic-pattern details (prefix + suffix) where applicable, while preserving expected-ID checks, test counts and non-zero exit status. Added a runner-protocol end-to-end test that copies the repository to an isolated temporary directory, restores `common.unsure` in the temporary copy and asserts the actual `node tests/run-node-tests.mjs` failure output contains the actionable diagnostics; the temporary copy is deleted and the working tree contains no invalid key.
- **`Q882-02` Orphan Keys Diagnostic Only**: Removed the hard failure on `productionScan.orphans.length === 0` from `KI88-09`. Orphan key detection remains diagnostic in `scanTranslationKeys()` and synthetic orphan assertions plus dynamic-key and defensive-key coverage remain. Missing references, dictionary key parity (474 keys per locale), placeholder parity and all expected test IDs remain enforced; no dictionary entries were removed.
- **Fixture discrepancy wording**: The Stage 8.8.1 audit's HK$10,500.00 subtotal used a separate fixture whose exact definition was not available for verification; documentation now describes this as a fixture difference rather than asserting a specific omitted row. The independently established expected subtotal for `makeUat001()` remains **HK$12,500.00**.
- **Deferred UI integration coverage to Stage 8.8.3**: `CL87-20–CL87-24` verify the summary formatter in Node and Chrome, but do not exercise the actual application copy-button workflow. Full UI integration coverage for `probationStatus: "unsure"`, language switching, `W012` and clipboard output is deferred to Stage 8.8.3.
- **Scanner limitations**: The scanner remains a regex-based extractor, not a full parser; it does not strip comments, only recognises same-line quoted dotted literals, and does not claim complete runtime translation coverage.
- **Latest local results (2026-12-17)**: Node.js `461/461` across 17 suites (exit 0); Chrome Headless `659/659` across 30 suites (exit 0; local development environment only, simulated Clipboard API); Runner Protocol `9/9` (exit 0, including the isolated mutation diagnostic test); `git diff --check` exit 0. No production application, payroll, validation or legal rule changes; no commit, push, merge, rebase, tag, deployment, version bump, or Stage 8.8.3 work.

## 15. Stage 8.8.3 Cross-feature Regression Testing Record

Executed on 2026-12-17 on `feature/i18n` (HEAD `e3bbb1e` plus uncommitted Stage 8.8.2/8.8.2.1 changes; version remains `v1.0.0 Portfolio Release`; test, manifest and documentation changes only):

- **Added browser integration suite**: `tests/i18n-cross-feature-ui.test.html` (`X88-01–X88-05`, registered as `ids("X88-", 5)` in `tests/test-manifest.mjs`), exercising the actual application iframe/form controls and simulated Clipboard API. Covers synthetic `UAT001` Completed Gross Final Payment `HK$37,600.00`, normal-event probation change to `unsure` with UI re-verification and `W012` Calculated Subtotal `HK$12,500.00` held-item behaviour, bilingual `W012` Copy Summary with live switching (same Result Object/`inputRevision`, cleared prior feedback), input-edit invalidation/disabled Copy/recovery and active-locale copy, `Completed`/`W012`/`W011`/`ERR001` distinction and blocking states across locales, and material-gap preservation/privacy checks for modified Sample Data, Reset, navigation, expanded details and zero storage/network effects.
- **Deferred note resolved**: Actual UI copy-button workflow coverage for `probationStatus: "unsure"`, language switching, `W012` and clipboard output is no longer deferred; existing coverage for related status/preservation/privacy requirements is mapped in `docs/TEST_CASES.md` rather than duplicated.
- **Local results**: Node.js `461/461` across 17 suites (exit 0); Chrome Headless `664/664` across 31 suites (exit 0; local development environment only, simulated Clipboard API — independent Chrome verification not claimed); Runner Protocol `9/9` (exit 0); `git diff --check` exit 0; dictionaries unchanged at **474 keys per locale** with full key and placeholder parity.
- **Not performed / outstanding**: No production defects reproduced; no payroll, validation, legal, dictionary, dependency, scanner or expected-ID changes; no new manual UAT (cumulative bilingual manual UAT remains **40/40**), physical mobile/tablet testing, screen-reader testing, independent Hong Kong legal review, version bump, commit, push, merge, rebase, tag, deployment, or subsequent-stage work.

## 16. Stage 8.8.4 Acceptance & Git Checkpoint Preparation Record

Recorded on 2026-12-17 on `feature/i18n` (HEAD `e3bbb1e` plus accepted uncommitted Stage 8.8 changes; documentation-only; version remains `v1.0.0 Portfolio Release`, target `v1.1.0` not applied):

- **Accepted**: AUD-01–AUD-04, Q882-01–Q882-02 and X88-01–X88-05 (source review accepted; local browser tests passed); Stage 8.8.4 acceptance and Git checkpoint preparation complete pending Product Owner checkpoint approval.
- **Accepted verification**: Node.js `461/461` (17 suites, independently verified); Chrome Headless `664/664` (31 suites, locally verified only; simulated Clipboard API; independent Chrome execution not completed); Runner Protocol `9/9` (independently verified); dictionaries `474` keys per locale with full key and `{placeholder}` parity; bilingual Manual UAT `40/40` historical cumulative (no new manual UAT).
- **Documentation reconciled**: `README.md`, `CHANGELOG.md`, `docs/RELEASE_READINESS.md`, `docs/TEST_CASES.md`, this document and `docs/I18N_TRANSLATION_INVENTORY.md` updated for accepted status, current test counts/commands and target-version positioning; historical `v1.0.0` records and Stage 8.8.1–8.8.3 evidence preserved. Stage 8.9 targeted UX corrections (incl. Q892-01–Q892-03 refinements) documented in `docs/UI_UX_REVIEW.md`, `docs/TEST_CASES.md`, `docs/I18N_REQUIREMENTS.md` and `CHANGELOG.md`. No source code, test source, scanner, dictionary, dependency, feature or version changes beyond Stage 8.9 UX work.
- **Remaining limitations**: Regex translation key scanner extraction limitations; simulated Clipboard API in automated tests; physical mobile/tablet testing, screen-reader testing and independent Hong Kong legal professional review outstanding. Screen-reader compatibility of the error summary is **not claimed** without manual assistive-technology testing. Project remains an educational/portfolio prototype, not production payroll software.
- **Checkpoint**: Exact proposed file list and commit message prepared for Product Owner approval in the Stage 8.8.4 report; no commit, push, merge, rebase, tag or deployment performed. `git diff --check` exit 0.

## Stage 8.9 — Targeted UX Corrections (UX89-01–UX89-05) plus refinements Q892-01–Q892-03 (`feature/i18n`, Development)

Executed on 2026-12-17 on local branch `feature/i18n` at commit `5de4528` (HEAD `e3bbb1e` plus accepted uncommitted Stage 8.8 changes; version remains `v1.0.0 Portfolio Release`). No calculation, validation, legal, dictionary, or version changes; 474 dictionary keys per locale retained with full key and `{placeholder}` parity.

| Check | Result |
|---|---|
| Node.js (`node tests/run-node-tests.mjs`) | **472/472 passed** across 18 suites (17 baseline + `ux89-regressions` `UX89-01–UX89-11`), exit 0 |
| Runner protocol (`node --test tests/runner-protocol.test.mjs`) | **9/9 passed**, exit 0 |
| Chrome Headless (`node tests/run-chrome-tests.mjs`) | **671/671 passed** across 32 suites (incl. new `i18n-ux89-ui.test.html` `UX89B-01–UX89B-07`), exit 0 |
| `git diff --check` | exit 0, no whitespace errors |

### Scope

No dictionary key changes (474 keys per locale preserved). No new `error.summary.heading` key added; existing `result.totalType.blockedError` reused for the error summary heading to preserve baseline/historical test evidence (KI88-02 asserts exactly 474 keys per locale). The summary stays hidden for Completed, W011, and W012 outcomes.

### Changes

1. **`index.html`**: `#lang-en` `lang="en-HK"`; `#lang-zh` `lang="zh-Hant-HK"`; `#error-summary` (`role="alert"`, `aria-labelledby="error-summary-heading"`, `tabindex="-1"`, `hidden`) + `#error-summary-list` inserted after `.form-actions`.
2. **`styles.css`**: `#total-type`, `.status-neutral`, `.app-footer p` → `#475569`; `.sidebar nav a.active` → `#1d4ed8`; `.table-scroll-hint.is-visible { display: block }`; mobile-only hint override removed; `#error-summary:focus-visible` outline added.
3. **`app.js`**: wires scroll-hint refresh (init, `resize`, `hashchange`, after each result render) and error summary render/clear/focus (calculate, invalidation, reset, language switch).
   - **Q892-01**: `refreshDynamicPresentationForLocale()` refreshes the blocking error summary in the ordinary result branch so heading and issue messages update to the active locale on language switch — without recalculation, without stealing focus from the language switcher (focus moves to the active `.language-switcher [data-locale]` button), and without touching `inputRevision` or copy eligibility.
   - **Q892-02**: `refreshWorksheetScrollHint()` is also invoked after every locale refresh (result, stale, technical-failure branches).
4. **`ui/worksheet-scroll-hint.js`** (NEW): `refreshWorksheetScrollHint()` measures `table.scrollWidth > container.clientWidth`, toggles `.is-visible` on `.table-scroll-hint`.
5. **`ui/result-renderer.js`**: exported `getBlockingIssues(result)` — filters `severity === "error"`, excludes `W011`/`W012` (review) and `W005` (informational); `renderErrorSummary()` / `clearErrorSummary()` added.
   - **Q892-03**: unique per-issue `error-item-<field>-<index>` IDs (no duplicate DOM IDs when multiple issues refer to the same field); each affected field associated with all its error messages via `aria-describedby` while preserving pre-existing help-text tokens; only error-summary-owned tokens removed on clear.
6. **`tests/ux89-regressions.test.js`** (NEW, Node-only): 11 tests registered in `test-manifest.mjs` `nodeOnlySuites`.
7. **`tests/i18n-ux89-ui.test.html`** (NEW, browser): 7 tests (`UX89B-01–UX89B-07`) registered in `test-manifest.mjs` `browserSuites`, executed in real Chrome Headless.

### Native date input locale dependency (UX89-05)

The employment/termination date inputs use native `<input type="date">`. Their rendered format, calendar picker, and accepted pattern depend on the user's browser/OS locale, not the app's `en-HK`/`zh-Hant-HK` UI locale. The app validates dates as `YYYY-MM-DD` via structured parsing in `modules/date-utils.js` and `application/*-validation.js`. No replacement of the native date control is planned. Users should enter dates in `YYYY-MM-DD` format or rely on validation feedback.

### Limitations & not performed

- Screen-reader compatibility of the error summary is **not claimed** without manual assistive-technology testing.
- UAT89-09 physical device testing and UAT89-10 screen-reader testing are **not recorded as completed** (no specific confirmation). Physical mobile/tablet testing, screen-reader testing, and independent Hong Kong legal review remain outstanding.
- No commit, push, merge, rebase, tag, deployment, or version bump performed.

### Stage 8.9.4 Acceptance (`feature/i18n`, 2026-12-17)

Stage 8.9 (UX89-01–UX89-05) and Stage 8.9.2 refinements (Q892-01–Q892-03) are **accepted by the Product Owner**. Checkpoint preparation complete pending Product Owner checkpoint approval. No application source, test source, calculation, validation, legal, dictionary, or version changes beyond the accepted Stage 8.9 work.

- **Independent source review** (`AUD-01–AUD-04`, `Q882-01–Q882-02`, `X88-01–X88-05`): accepted in prior Stage 8.8 stages; preserved as historical record.
- **Local automated tests**: Node.js `472/472` (18 suites), Runner Protocol `9/9` independently verified; Chrome Headless `671/671` (32 suites incl. `UX89B-01–UX89B-07`) verified on the Product Owner's Mac; independent Chrome execution not completed in this Kilo environment.
- **Product Owner's manual UAT**: UAT89-01–UAT89-08 accepted based on Product Owner's confirmation; responsive viewport-locale matrix `14/14` accepted based on Product Owner's manual UAT confirmation; cumulative bilingual Manual UAT now `48/48` (Stage 8.4.2 `10/10` + 8.5.2 `10/10` + 8.6.2 `10/10` + 8.7.2 `10/10` + Stage 8.9 accepted).
- Current version remains `v1.0.0 Portfolio Release`; target `v1.1.0` not applied.
