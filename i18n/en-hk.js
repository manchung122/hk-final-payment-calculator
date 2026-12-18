// Canonical English (Hong Kong) dictionary — Stage 8.4 static UI localization.
// Dynamic validation, result details, and Copy Summary keys are expanded in later stages.
export const enHK = Object.freeze({
  // Application shell & accessibility
  "app.pageTitle": "FinalPay HK | Final Payment Calculator",
  "app.subtitle": "Hong Kong Final Payment Calculator",
  "app.version": "v1.2.0 Portfolio Release",
  "app.footerBrand": "FinalPay HK — v1.2.0 Portfolio Release",
  "app.footerDisclaimer":
    "Educational and portfolio demonstration only. Not a production payroll system.",
  "a11y.languageSwitcher": "Language selection",
  "a11y.workspaceNav": "Workspace navigation",
  "a11y.worksheetTable": "Final payment breakdown table",

  // Mobile navigation and presentation controls
  "mobile.menu.open": "Open navigation menu",
  "mobile.menu.close": "Close navigation menu",
  "mobile.quickActions": "Quick actions",
  "mobile.actionsHeading": "Actions",
  "mobile.languageHeading": "Language",

  // Sidebar navigation & progress
  "nav.workspaceHeading": "Workspace",
  "nav.employment": "01. Employment",
  "nav.salary": "02. Salary",
  "nav.notice": "03. PILON",
  "nav.annualLeave": "04. Annual Leave",
  "nav.otherPayments": "05. Other Payments",
  "nav.review": "06. Review Checks",
  "nav.finalSummary": "07. Final Summary",
  "progress.label": "Verification Progress",

  // Common labels & choices
  "common.choice.selectStatus": "Select status",
  "common.choice.yes": "Yes",
  "common.choice.no": "No",
  "common.choice.unsure": "Unsure",

  // Actions
  "action.calculateFinalPayment": "Calculate Final Payment",
  "action.loadSampleData": "Load Sample Data (UAT001)",
  "action.resetForm": "Reset Form",
  "action.copyPaymentSummary": "Copy Payment Summary",
  "action.addPayment": "+ Add Payment",
  "action.remove": "Remove",

  // Calculation statuses & summary labels
  "summary.heading": "Payment Summary",
  "summary.grossFinalPayment": "Gross Final Payment",
  "summary.calculatedSubtotal": "Calculated Subtotal",
  "summary.outstandingSalary": "Outstanding Salary",
  "summary.salaryProration": "Salary Proration",
  "summary.pilon": "Payment in Lieu of Notice",
  "summary.statutoryLeave": "Statutory Annual Leave",
  "summary.contractualLeave": "Contractual Annual Leave",
  "summary.annualLeaveRollup": "Annual Leave (Roll-up)",
  "summary.otherPaymentsRollup": "Other Payments (Roll-up)",
  "status.notCalculated": "Not Calculated",
  "status.awaitingCalculation": "Awaiting Calculation",
  "status.calculated": "Calculated",
  "status.completed": "Completed",
  "status.reviewRequired": "Review Required",
  "status.notApplicable": "Not Applicable",
  "status.error": "Error",

  // Parameterized messages (Stage 8.3 core + Stage 8.4 terminology alignment)
  "progress.sectionsConfirmed": "{confirmed} of {total} sections confirmed",
  "otherPayments.duplicate.pending":
    "Possible duplicate payments in rows {rows}. HR confirmation required.",
  "sample.banner.loaded":
    "Synthetic Sample Data ({caseId}): Fictional employee data for demonstration and testing only. Use Reset Form to clear.",

  // Section 01 — Employment
  "employment.heading": "Employment Information",
  "employment.intro": "Enter the employee's employment details.",
  "employment.startDate": "Employment Start Date",
  "employment.terminationDate": "Termination Date",
  "employment.terminationReason": "Termination Reason",
  "employment.selectReason": "Select reason",
  "employment.reason.resignation": "Resignation",
  "employment.reason.termination": "Termination by Employer",
  "employment.reason.contractExpiry": "Contract Expiry",
  "employment.reason.probationTermination": "Probation Termination",
  "employment.reason.other": "Other / Special Circumstances",
  "employment.probationStatus": "Probation Status",
  "employment.probation.yes": "Under Probation",
  "employment.probation.no": "Not Under Probation",
  "employment.probationHelp":
    "Verify probation terms and statutory/contractual notice rules (e.g. first month vs subsequent months of probation).",
  "employment.continuousContract": "Continuous Contract Status",
  "employment.continuousContractHelp":
    'From 18 Jan 2026: revised "468" threshold (17 hrs/week or 68 hrs across 4 consecutive weeks). Pre-18 Jan 2026 periods use the former "418" threshold (18 hrs/week for 4 consecutive weeks).',
  "employment.guidanceSummary":
    "HR Guidance: Continuous Contract & Probation Rules (Informational Only)",
  "employment.guidanceItem1Title": "Continuous Contract (Cap. 57):",
  "employment.guidanceItem1Body":
    'Effective 18 January 2026, the continuous contract threshold changed to the "468" rule (working at least 17 hours per week for 4 consecutive weeks, or an aggregate of 68 hours across 4 consecutive weeks). For employment periods before 18 January 2026, check applicability under the former "418" rule (18 hours per week for 4 consecutive weeks).',
  "employment.guidanceItem2Title": "Probation & Notice Period Conditions:",
  "employment.guidanceItem2Body":
    "Under Cap. 57, termination within the first month of probation generally requires no notice or PILON; after the first month of probation, the contractual notice period (not less than 7 days) or at least 7 days applies. Verify contract terms and dates manually.",
  "employment.guidanceItem3Body":
    "This app does not automatically determine statutory eligibility. If Probation or Continuous Contract status is Unsure (W012), PILON and Annual Leave remain held for manual review while verified salary items may form a Calculated Subtotal.",
  "verify.employment": "Employment information verified",

  // Section 02 — Salary
  "salary.heading": "Salary Information",
  "salary.intro": "Enter the verified payroll information.",
  "salary.monthlyBasicSalary": "Monthly Basic Salary (HKD)",
  "salary.monthlyBasicSalaryShort": "Monthly Basic Salary",
  "salary.finalPayrollMonth": "Final Payroll Month",
  "salary.finalPayrollMonthPlaceholder": "YYYY-MM",
  "salary.finalPayrollMonthHelp":
    "Format: YYYY-MM (e.g. 2026-12) for browsers without a native month picker.",
  "salary.payrollPeriod": "Payroll Period",
  "salary.selectPeriod": "Select period",
  "salary.period.full": "Full Month",
  "salary.period.partial": "Partial Month",
  "salary.prorationMethod": "Salary Proration Method",
  "salary.selectMethod": "Select method",
  "salary.method.calendar": "Calendar Days",
  "salary.method.fixed30": "Fixed 30 Days",
  "salary.method.working": "Working Days",
  "salary.method.custom": "Custom Method",
  "salary.payableDays": "Payable Days",
  "salary.prorationDivisor": "Proration Divisor",
  "salary.prorationDivisorHelp":
    "Calendar Days uses the selected payroll month when left blank.",
  "salary.prorationBasis": "Custom Calculation Basis",
  "salary.salaryAlreadyPaid": "Salary Already Paid for This Period (HKD)",
  "salary.previousOutstandingWages": "Previous Outstanding Wages (HKD)",
  "salary.previousOutstandingWagesHelp":
    "Prior wage periods only (exclude final-period salary). Verify any statutory interest on overdue wages separately.",
  "salary.guidanceSummary":
    "HR Guidance: Salary Proration, Minimum Wage, Paid Leave & Overdue Wage Interest",
  "salary.guidanceItem1Title": "Salary Proration Policy & Paid Leave:",
  "salary.guidanceItem1Body":
    "Hong Kong Cap. 57 does not mandate a single proration divisor. Confirm the contractual or company proration policy, ensure compliance with the Statutory Minimum Wage (Cap. 608), and verify paid statutory holidays, rest days and sickness allowance falling in the final period.",
  "salary.guidanceItem2Title": "Overdue Wages Interest:",
  "salary.guidanceItem2Body":
    "If prior wages were paid late or remain unpaid past the statutory due date (generally within 7 days after the end of a wage period), verify separately whether statutory interest on overdue wages applies (not calculated automatically).",
  "verify.proration":
    "Proration basis verified, including company policy for Fixed 30 or applicable counts for Working Days",
  "verify.salary": "Salary amounts and payment records verified",
  "verify.salaryOverlap":
    "Confirmed previous outstanding wages (F001) do not include final-period basic salary (F002)",

  // Section 03 — PILON
  "notice.heading": "Payment in Lieu of Notice",
  "notice.intro": "Enter the applicable notice information.",
  "notice.payingParty": "Paying Party",
  "notice.selectPayingParty": "Select paying party",
  "notice.party.employer": "Employer",
  "notice.party.employee": "Employee",
  "notice.noticeGiven": "Notice Given",
  "notice.noticeDate": "Notice Date",
  "notice.periodUnit": "Notice Period Unit",
  "notice.selectUnit": "Select unit",
  "notice.unit.months": "Months",
  "notice.unit.days": "Days",
  "notice.unit.weeks": "Weeks",
  "notice.outstandingMonths": "Outstanding Notice Months",
  "notice.normallyPayableDays": "Normally Payable Days",
  "notice.normallyPayableDaysHelp":
    "Normally payable days are not necessarily equal to working days (check whether rest days or statutory holidays in the notice period are normally paid).",
  "notice.averageMonthlyWages": "Average Monthly Wages (HKD)",
  "notice.averageDailyWages": "Average Daily Wages (HKD)",
  "notice.guidanceSummary":
    "HR Guidance: Statutory Wages Definition, Disregarding Provisions & Reference Period",
  "notice.guidanceItem1Title": "Statutory Wages & Disregarding Provisions (Cap. 57):",
  "notice.guidanceItem1Body":
    "Statutory wages for 12-month average wages (AMW/ADW) can include commission, allowances, attendance bonuses and other contractual wage components—not basic salary alone. Exclude periods and corresponding sums where the employee was not paid full wages (such as statutory leave or rest days paid at less than full pay) under the disregarding provisions.",
  "notice.guidanceItem2Title": "Reference Date & Period:",
  "notice.guidanceItem2Body":
    "Use Notice Given Date when notice was given, or Termination Date when no notice was given (BR014 — supported by Labour Department guidance; HR basis confirmation and legal review still required). For shorter service under 12 months, verify the actual shorter-period cut-off manually.",
  "notice.guidanceItem3Title": "Normally Payable Days vs Working Days:",
  "notice.guidanceItem3Body":
    "For day/week notice units, count days on which wages would normally have been payable during the notice period—which may include paid rest days or holidays and therefore differ from scheduled working days.",
  "notice.guidanceItem4Body":
    "This app never automatically computes AMW/ADW from payroll history; HR must enter independently verified figures.",
  "verify.notice": "Notice entitlement and paying party verified",
  "verify.noticeBasis":
    "HR verified the applicable calculation basis when no notice was given",
  "verify.noticeWages": "Applicable average wages verified",

  // Section 04 — Annual Leave
  "leave.heading": "Annual Leave Payment",
  "leave.intro": "Enter verified unused annual leave entitlements.",
  "leave.statutoryLegend": "Statutory Annual Leave",
  "leave.accruedStatutoryDays": "Accrued Untaken Days",
  "leave.proRataStatutoryDays": "Pro-rata Days Payable",
  "leave.contractualLegend": "Additional Contractual Annual Leave",
  "leave.contractualDays": "Additional Leave Days Payable",
  "leave.contractualDailyRate": "Contractual Daily Rate (HKD)",
  "leave.guidanceSummary":
    "HR Guidance: Statutory Annual Leave, Pro-rata Rules, Common Leave Year & Days Handling",
  "leave.guidanceItem1Title": "Statutory Annual Leave & Pro-rata Entitlement:",
  "leave.guidanceItem1Body":
    "Verify continuous contract status and service length. Pro-rata statutory annual leave in the current leave year generally requires at least 3 months' service in that leave year and does not apply on lawful summary dismissal (Cap. 57 s.41D).",
  "leave.guidanceItem2Title": "Common Leave Year & Fractional Days:",
  "leave.guidanceItem2Body":
    "If the employer elects a Common Leave Year, verify the transitional pro-rata calculation separately. Confirm statutory rounding-up or contractual day-handling rules—this app preserves verified fractional days as entered without automatic day rounding.",
  "leave.guidanceItem3Title": "Average Daily Wages (ADW):",
  "leave.guidanceItem3Body":
    "Statutory annual leave uses the Employment Termination Date as the reference date (BR021), applying Cap. 57 statutory wages and disregarding provisions. Additional contractual annual leave is calculated separately using verified contract terms.",
  "verify.leaveEntitlement": "Statutory annual leave entitlement and days verified",
  "verify.leaveWages": "Applicable average daily wages verified",
  "verify.leaveOverlap":
    "Confirmed accrued and pro-rata statutory annual leave days do not overlap",
  "verify.contractualLeave":
    "Additional contractual annual leave entitlement and days verified",
  "verify.contractualRate": "Applicable contractual daily rate verified",

  // Section 05 — Other Payments
  "otherPayments.heading": "Other Payments",
  "otherPayments.intro":
    "Add other verified gross payments within supported scope without duplication (e.g. verified commission, allowances, or verified End-of-Year Payment not already counted elsewhere).",
  "otherPayments.scopeWarningTitle": "Out-of-Scope Prohibition:",
  "otherPayments.scopeWarningBody":
    "Do not enter Severance Payment (SP), Long Service Payment (LSP), MPF offsetting amounts, deductions, or employee-payable PILON here. The app does not infer legal nature from payment description keywords; HR must confirm every row is within supported gross scope.",
  "otherPayments.descriptionLabel": "Payment Description",
  "otherPayments.amountLabel": "Amount (HKD)",
  "verify.otherPaymentRow":
    "This payment is within supported gross scope and independently verified (not SP/LSP, MPF offsetting, a deduction, or employee-payable PILON)",
  "verify.otherPaymentsCompleteness":
    "All applicable supported gross other payments have been declared (excluding SP/LSP, MPF offsetting, deductions and employee-payable PILON; or none due)",
  "verify.otherPaymentsOverlap":
    "Confirmed other payments do not duplicate amounts calculated in core payment modules",
  "verify.otherPaymentsDuplicates":
    "HR checked the matching rows and confirmed they are separate payments",

  // Section 06 — Review Checklist
  "review.heading": "Review Checklist",
  "review.intro":
    "Review additional entitlements and obligations before completing the calculation.",
  "review.severance": "Severance Payment (SP) requires review",
  "review.severanceHelp":
    "Out of calculation scope (W001). Do not enter SP under Other Payments.",
  "review.longService": "Long Service Payment (LSP) requires review",
  "review.longServiceHelp":
    "Out of calculation scope (W002). Do not enter LSP under Other Payments.",
  "review.endOfYear":
    "Any unincluded End-of-Year Payment entitlement still requires review?",
  "review.endOfYearHelp":
    "Select No if none is due, or if the verified End-of-Year Payment has already been included in Other Payments without duplication.",
  "review.additionalEntitlements":
    "Any other unincluded entitlements still require review?",
  "review.deductions": "Deductions / MPF / Recoveries require review",
  "review.deductionsHelp":
    "Gross amounts only (W008). Do not enter deductions or employee-payable PILON under Other Payments.",
  "review.taxClearance": "Tax Clearance / IR56G Required",
  "review.taxClearanceHelp":
    "Payment Release Review (W010): applies when an employee leaves Hong Kong permanently or for a substantial period (IR56G, withholding & Letter of Release).",
  "review.specialCircumstances": "Special Termination Circumstances",
  "review.specialCircumstancesHelp":
    "E.g. summary dismissal, maternity/sick-leave/work-injury protection, or disputed terms. Conservatively holds all payment items until cleared (W011).",
  "review.guidanceSummary":
    "HR Guidance: SP/LSP (2025-05-01 Transition), MPF Relevant Income, 7-Day Deadline & IRD Tax Obligations",
  "review.guidanceItem1Title": "SP/LSP Eligibility & 1 May 2025 Abolition of MPF Offsetting:",
  "review.guidanceItem1Body":
    "SP generally applies with at least 24 months' continuous service on dismissal (or non-renewal of a fixed-term contract) by reason of redundancy, or on lay-off; LSP generally applies on qualifying dismissal, age 65+ resignation, ill health or death with at least 5 years' continuous service. From 1 May 2025 (transition date), employer mandatory MPF contributions can no longer offset post-transition SP/LSP, while pre-transition portions remain subject to the pre-transition MPF offsetting arrangements (no retrospective effect). Handle SP/LSP and offsetting outside this app.",
  "review.guidanceItem2Title": "MPF Relevant Income vs Gross Final Payment (W005):",
  "review.guidanceItem2Body":
    'MPF "Relevant Income" (Cap. 485) is not identical to Gross Final Payment—statutory SP/LSP are excluded from Relevant Income, and minimum/maximum relevant income levels and caps apply. Calculate MPF separately before determining net pay.',
  "review.guidanceItem3Title": "7-Day Payment Deadline & Exceptions:",
  "review.guidanceItem3Body":
    "Under Cap. 57, termination payments are generally due as soon as practicable and in any case not later than 7 days after termination, subject to specific statutory exceptions (such as certain SP or end-of-year payment timing rules). Verify applicable deadlines independently.",
  "review.guidanceItem4Title":
    "IRD Tax Obligations (IR56F, IR56G, Withholding & Letter of Release):",
  "review.guidanceItem4Body":
    "File IR56F at least 1 month before cessation for ordinary departures. If the employee is leaving Hong Kong permanently or for a substantial period, file IR56G at least 1 month before expected departure, withhold all final monies for 1 month after filing IR56G or until receipt of the IRD Letter of Release (whichever is earlier), and confirm release clearance (W010).",

  // Section 07 — Worksheet & Right Panel Static Headings
  "worksheet.heading": "Final Payment Worksheet",
  "worksheet.employmentSummary": "Employment Summary",
  "worksheet.lengthOfService": "Length of Service",
  "worksheet.paymentBreakdown": "Payment Breakdown",
  "worksheet.scrollHint": "Scroll horizontally to view all worksheet columns →",
  "worksheet.colItem": "Payment Item",
  "worksheet.colStatus": "Status",
  "worksheet.colFormula": "Calculation / Formula",
  "worksheet.colAmount": "Amount (HKD)",
  "worksheet.disclaimer":
    "Reference only — gross amounts before applicable deductions. Verify statutory entitlements, MPF obligations and payment deadlines independently.",
  "worksheet.manualCopyLabel":
    "Manual copy fallback (bound to current calculation revision):",

  "warnings.heading": "Review & Warnings",
  "warnings.disclaimer":
    "Reference only — gross amounts before applicable deductions. Net final payment is not calculated; verify payment deadlines independently.",

  "details.heading": "Calculation Details",
  "details.priorWages": "Prior Wages",
  "details.finalSalary": "Final Salary",
  "details.employerPilon": "Employer PILON",

  // Official Reference Links (F019)
  "links.heading": "Official Reference Links",
  "links.note":
    "Static external links only — no data is transmitted, no external scripts or tracking are loaded, and all calculations work offline.",
  "links.summary": "Hong Kong Official Guidance (Labour Dept, MPFA, IRD)",
  "links.cap57b":
    "Labour Department — Continuous Contract of Employment (Cap. 57 FAQ)",
  "links.cap57c": "Labour Department — Wages & Payment of Wages (Cap. 57 FAQ)",
  "links.cap57d":
    "Labour Department — Termination of Contract of Employment & PILON (Cap. 57 FAQ)",
  "links.avgWagesCalc":
    "Labour Department — 12-Month Average Wages Reference Calculator",
  "links.cap57i":
    "Labour Department — Annual Leave (Cap. 57 FAQ)",
  "links.statutoryCalc":
    "Labour Department — Statutory Employment Entitlements Reference Calculator",
  "links.mpfOffsetting":
    "Labour Department — Abolition of MPF Offsetting Arrangement (SP/LSP Transition)",
  "links.mpfaEmployees":
    "MPFA — Mandatory Contributions & Relevant Income for Employees",
  "links.irdObligations":
    "IRD — Employer's Tax Obligations (IR56F / IR56G / Letter of Release)",
  "links.englishOnlyNote": " (English only)",

  // Stage 8.5 — Dynamic UI: Navigation tooltips, scopes, duplicates, dialogs & banners
  "nav.tooltip.confirmed": "Section confirmed",
  "nav.tooltip.error": "Section has validation errors",
  "nav.tooltip.review": "Section requires input or verification",
  "scope.error": "Error",
  "scope.deduction": "Deduction Review",
  "scope.paymentRelease": "Payment Release Review",
  "scope.informational": "Info",
  "scope.entitlement": "Entitlement Review",
  "otherPayments.duplicate.confirmed":
    "HR confirmed separate payments for matching rows {rows}.",
  "sample.banner.modified":
    "Synthetic Sample Data ({caseId} — modified): Fictional employee data for demonstration and testing only. Use Reset Form to clear the sample marker.",
  "sample.notice.loaded":
    "Synthetic Sample Data ({caseId}) — fictional employee data for demonstration and testing only; not a real payroll case.",
  "sample.notice.modified":
    "Synthetic Sample Data ({caseId} — modified) — fictional employee data for demonstration and testing only; not a real payroll case.",
  "sample.warningTag": "Sample Data",
  "dialog.confirmLoadSample":
    "Load synthetic sample data (UAT001) and overwrite existing form inputs, verifications and calculation results?",
  "dialog.confirmReset":
    "Reset the form and clear all entered data, verifications and calculation results?",
  "warnings.notCompleted": "Calculation has not been completed.",
  "warnings.staleInputsChanged":
    "Inputs changed since last calculation. Click Calculate Final Payment to recalculate.",
  "warnings.staleResultRejected":
    "Result rejected because inputs changed. Click Calculate Final Payment to recalculate.",

  // Stage 8.5 — Dynamic Length of Service & Average Wages Reference Guidance
  "service.lengthSingular":
    "{days} calendar day (informational only; not a statutory service determination)",
  "service.lengthPlural":
    "{days} calendar days (informational only; not a statutory service determination)",
  "reference.dateLabel.noticeDate": "Notice Given Date",
  "reference.dateLabel.terminationBr014": "Employment Termination Date (BR014)",
  "reference.dateLabel.terminationBr021": "Employment Termination Date (BR021)",
  "reference.scope.shorter": "shorter employment period",
  "reference.scope.full12": "12 preceding full calendar months",
  "reference.format.available":
    "Reference Date ({dateLabel}): {referenceDate} · Reference Period: {periodStart} to {periodEnd} ({scopeLabel}). Informational only; verify AMW/ADW and disregarding provisions manually.",
  "reference.format.availableBr014":
    "Reference Date ({dateLabel}): {referenceDate} · Reference Period: {periodStart} to {periodEnd} ({scopeLabel}). Informational only; verify AMW/ADW and disregarding provisions manually. No-notice reference date uses Termination Date (BR014 — HR basis confirmation and legal review required).",
  "reference.format.notApplicable": "Average wages reference: {reasonText}",
  "reference.format.manualReview":
    "Average wages reference (Manual Review): {reasonText}",
  "reference.format.manualReviewWithDate":
    "Average wages reference (Manual Review): {dateLabel}: {referenceDate} · {reasonText}",
  "reference.reason.invalidReferenceDate":
    "Valid reference date required to determine the 12-month average wages reference period. Verify manually.",
  "reference.reason.missingStartDate":
    "Employment start date is required to determine the average wages reference period. Verify manually.",
  "reference.reason.invalidStartDate":
    "Valid employment start date is required to determine the average wages reference period. Verify manually.",
  "reference.reason.referenceDateBeforeStartDate":
    "Reference date precedes employment start date. Resolve date discrepancy and verify manually.",
  "reference.reason.unsupportedYearRange":
    "Reference period falls outside supported calendar years. Verify manually.",
  "reference.reason.noPrecedingCalendarMonthPeriod":
    "No preceding full calendar-month period exists (employment started in the same month as the reference date). Verify shorter-period average wages manually.",
  "reference.reason.pilonEmployee":
    "Not applicable to employer-payable PILON (employee-payable notice is flagged for deduction review).",
  "reference.reason.pilonNone": "Not applicable (no employer-payable PILON).",
  "reference.reason.payingPartyUnconfirmed":
    "Confirm paying party before determining the PILON average wages reference period.",
  "reference.reason.invalidNoticeDate":
    "Enter a valid Notice Date to display the PILON reference period. Verify manually.",
  "reference.reason.noticeDateAfterTerminationDate":
    "Notice Date cannot be after Termination Date. Resolve the date error and verify manually.",
  "reference.reason.invalidTerminationDateBr014":
    "Enter a valid Termination Date to display the no-notice PILON reference period (BR014). Verify manually.",
  "reference.reason.noticeGivenUnconfirmed":
    "Confirm whether notice was given to determine the PILON reference date and period.",
  "reference.reason.zeroStatutoryLeaveDays":
    "Not required for verified zero statutory annual leave days.",
  "reference.reason.invalidTerminationDateBr021":
    "Enter a valid Termination Date to display the Statutory Annual Leave reference period (BR021). Verify manually.",

  // Stage 8.5 — Validation Helpers (ERR001–ERR004)
  "validation.common.dateMissing": "Date has not been provided.",
  "validation.common.dateInvalid": "Invalid date.",
  "validation.common.selectionRequired": "Selection is required.",
  "validation.common.selectionUnsupported": "Unsupported selection.",
  "validation.common.valueMissing": "Value has not been provided.",
  "validation.common.valueNonNegative": "Value must be a non-negative number.",
  "validation.common.valuePrecisionExceeded":
    "Entered value exceeds the exact numeric precision supported by the calculator.",
  "validation.common.currencyInvalid":
    "Enter an amount within the supported range with at most two decimal places.",

  // Stage 8.5 — Employment & Salary Validation
  "validation.employment.terminationBeforeStart":
    "Termination date cannot precede employment start date.",
  "validation.employment.specialCircumstances":
    "Special termination circumstances require manual review.",
  "validation.employment.probationUnsure": "Probation status requires verification.",
  "validation.employment.continuousContractUnsure":
    "Continuous contract status requires verification.",
  "validation.employment.unverified": "Employment information has not been verified.",
  "validation.salary.payrollMonthMissing": "Final payroll month is required.",
  "validation.salary.payrollMonthInvalid":
    "Invalid payroll month. Use YYYY-MM format (e.g. 2026-12).",
  "validation.salary.payrollMonthDiffers":
    "Payroll month differs from termination month.",
  "validation.salary.fullMonthNotCovered":
    "Employment dates do not cover the selected full payroll month. Manual review required.",
  "validation.salary.unverified": "Salary information has not been verified.",
  "validation.salary.divisorPositive": "Proration divisor must be greater than zero.",
  "validation.salary.payableDaysExceedDivisor":
    "Payable days cannot exceed the divisor.",
  "validation.salary.fixed30Divisor": "Fixed 30 Days requires a divisor of 30.",
  "validation.salary.calendarDivisor":
    "Calendar Days requires a divisor of {calendarDays} for the selected payroll month.",
  "validation.salary.payableDaysExceedEmployed":
    "Payable days cannot exceed the {employedDays} employed calendar day(s) in {payrollMonth}.",
  "validation.salary.customBasisMissing": "Custom calculation basis is required.",
  "validation.salary.customBasisInvalid": "Invalid custom calculation basis.",
  "validation.salary.prorationUnverified":
    "Verify the proration method and its basis, including company policy for Fixed 30 or HR-confirmed counts for Working Days.",
  "validation.salary.combinedOverflow":
    "Combined salary amounts exceed the supported calculation range.",

  // Stage 8.5 — Notice / PILON Validation
  "validation.notice.payingPartyUnconfirmed":
    "Confirm whether payment in lieu of notice applies.",
  "validation.notice.unverified": "Verify the notice entitlement and paying party.",
  "validation.notice.employeePayable":
    "Employee-payable notice requires deduction review. No automatic deduction is made.",
  "validation.notice.dateAfterTermination":
    "Notice date cannot be after the termination date.",
  "validation.notice.dateBeforeStart":
    "Notice date is before employment start date. Manual entitlement review required.",
  "validation.notice.noNoticeBasisUnverified":
    "HR must verify the applicable calculation basis when no notice was given.",
  "validation.notice.noticeGivenUnconfirmed": "Confirm whether notice was given.",
  "validation.notice.monthsPositive":
    "Outstanding notice months must be greater than zero.",
  "validation.notice.unsupportedQuantity":
    "Fractional or unsupported notice quantities require manual review.",
  "validation.notice.zeroWagesForPositiveQuantity":
    "Verify the applicable average wages for the positive notice quantity.",
  "validation.notice.wagesUnverified": "Verify the applicable average wages.",

  // Stage 8.5 — Annual Leave Validation
  "validation.leave.entitlementUnverified":
    "Verify the annual leave entitlement and days.",
  "validation.leave.zeroRateForPositiveDays":
    "Verify the applicable rate for the positive leave days.",
  "validation.leave.rateUnverified": "Verify the applicable daily rate.",

  // Stage 8.5 — Other Payments Validation
  "validation.otherPayments.invalidRow": "Invalid payment row.",
  "validation.otherPayments.descriptionRequired": "Payment description is required.",
  "validation.otherPayments.descriptionInvalid": "Invalid payment description.",
  "validation.otherPayments.invalidList": "Invalid other payments list.",
  "validation.otherPayments.confirmNoneDue":
    "Confirm that no other supported gross payments are due (excluding SP/LSP, MPF offsetting, deductions and employee-payable PILON).",
  "validation.otherPayments.duplicateReview":
    "HR must verify this matching payment as a separate entitlement.",
  "validation.otherPayments.rowUnverified":
    "Verify that this payment is within supported gross scope (not SP/LSP, MPF offsetting, a deduction, or employee-payable PILON) before including it.",
  "validation.otherPayments.totalOverflow":
    "Total other payments exceed the supported calculation range.",
  "validation.otherPayments.confirmAllDeclared":
    "Confirm that all applicable supported gross other payments have been declared (excluding SP/LSP, MPF offsetting, deductions and employee-payable PILON).",

  // Stage 8.5 — Review Checklist Validation (W001, W002, W007, W008, W010, W011)
  "validation.review.severance.yes":
    "Review severance payment (out of calculation scope).",
  "validation.review.severance.confirm":
    "Confirm whether severance payment (out of calculation scope) requires review.",
  "validation.review.longService.yes":
    "Review long service payment (out of calculation scope).",
  "validation.review.longService.confirm":
    "Confirm whether long service payment (out of calculation scope) requires review.",
  "validation.review.endOfYear.yes":
    "Review any unincluded end-of-year payment entitlement.",
  "validation.review.endOfYear.confirm":
    "Confirm whether any unincluded end-of-year payment entitlement requires review.",
  "validation.review.otherEntitlements.yes": "Review other unincluded entitlements.",
  "validation.review.otherEntitlements.confirm":
    "Confirm whether other unincluded entitlements requires review.",
  "validation.review.specialCircumstances.yes":
    "Review special termination circumstances.",
  "validation.review.specialCircumstances.confirm":
    "Confirm whether special termination circumstances requires review.",
  "validation.review.deductions.yes": "Review outstanding deductions.",
  "validation.review.deductions.confirm":
    "Confirm whether outstanding deductions requires review.",
  "validation.review.taxClearance.yes":
    "Review tax clearance (IR56G / withholding / Letter of Release).",
  "validation.review.taxClearance.confirm":
    "Confirm whether tax clearance (IR56G / withholding / Letter of Release) requires review.",

  // Stage 8.5 — Cross-Module Overlaps (W015–W017)
  "validation.overlap.salary":
    "Confirm that previous outstanding wages (F001) do not include final-period basic salary (F002).",
  "validation.overlap.statutoryLeave":
    "Confirm that accrued statutory annual leave and pro-rata statutory annual leave days do not overlap.",
  "validation.overlap.otherPayments":
    "Confirm that other payments do not duplicate amounts already calculated in core payment modules.",

  // Stage 8.5 — Domain Errors, Informational Notices, Result Headlines & Technical Errors
  "domain.salary.overpayment":
    "Salary already paid exceeds entitlement. Manual review required.",
  "domain.money.exceedsPrecision": "Amount exceeds the supported precision.",
  "domain.money.centPrecisionOverflow":
    "Amount cannot be represented at cent precision.",
  "domain.money.divisorPositive": "Divisor must be greater than zero.",
  "domain.notice.unsupportedQuantity":
    "Fractional or unsupported notice period requires manual review.",
  "domain.notice.unsupportedUnit": "Unsupported notice period unit.",
  "domain.leave.statutoryRatePositive":
    "Positive statutory leave days require a verified positive daily rate. Manual review required.",
  "domain.leave.contractualRatePositive":
    "Positive contractual leave days require a verified positive daily rate. Manual review required.",
  "domain.otherPayments.exceedsRange": "Total payments exceed the supported range.",
  "domain.finalPayment.exceedsRange": "Final payment exceeds the supported range.",
  "domain.calculation.rangeError":
    "Calculation value is outside the supported range.",
  "notice.mpfScope":
    "MPF contributions are not calculated automatically. Verify applicable MPF obligations separately before net payment.",
  "notice.paymentDeadline":
    "Gross amounts only (before deductions). Verify applicable statutory payment deadlines and legal eligibility independently.",
  "notice.initialReferenceOnly":
    "Reference only — gross amounts before applicable deductions. Verify statutory entitlements and payment deadlines independently.",
  "notice.staleReferenceOnly":
    "Reference only. Verify statutory entitlements, MPF obligations and payment deadlines independently.",
  "result.headline.error":
    "Resolve validation or calculation errors before a payment total can be shown.",
  "result.headline.allNotApplicable":
    "All payment items are Not Applicable. Re-verify applicability before completing.",
  "result.headline.noCalculable": "No amount can be calculated yet.",
  "result.headline.subtotal":
    "Calculated Subtotal includes independently verified items only. Resolve remaining entitlement reviews for a complete Gross Final Payment.",
  "result.headline.grossWithReview":
    "Gross Final Payment before deductions. Complete deduction or payment release reviews before releasing funds.",
  "result.headline.completed":
    "Gross Final Payment before applicable deductions. Verify statutory rules and payment deadlines independently.",
  "result.headline.invalidRevision": "Invalid input revision.",
  "result.headline.staleRevision":
    "Input snapshot is stale. Recalculate from the latest inputs.",
  "result.headline.validationError":
    "Unexpected technical error while validating inputs.",
  "error.technical.calculationItemFailed":
    "Unexpected technical error while calculating {label}.",
  "error.technical.validationFailed":
    "Unexpected technical error while validating inputs.",
  "error.technical.invalidRevision":
    "Input revision must be a non-negative safe integer.",
  "error.technical.staleRevision":
    "Submitted inputRevision does not match the current revision.",
  "error.technical.unexpected":
    "An unexpected error occurred during calculation. No payment total is shown.",
  "error.technical.calculationFailed":
    "Calculation failed unexpectedly. No payment total is shown.",

  // Stage 8.6 — Result Panel, Calculation Details, Formulas, Steps & Worksheet
  "status.pending": "Pending",
  "status.recalculationRequired": "Recalculation Required",
  "worksheet.total": "Total",
  "worksheet.totalSuppressedError": "Total Suppressed (Error)",
  "worksheet.awaitingCalculationLower": "Awaiting calculation",
  "worksheet.statusLine": "{status} — {message}",
  "payment.otherFallbackLabel": "Other Payment #{index}",
  "result.totalType.blockedError": "Calculation Blocked (Error)",
  "result.totalType.noCalculable": "No Calculable Amount",
  "result.lineValue.error": "Error (—)",
  "result.lineValue.reviewRequired": "Review Required (—)",
  "result.rollup.suppressed": "— (Suppressed)",
  "result.rollup.display": "{amount} (Display roll-up)",
  "result.rollup.partial": "{amount} (Partial roll-up)",
  "detail.lineHeading": "{label} — {status} · Amount: {amount}",
  "detail.formulaPrefix": "Formula: {formula}",
  "detail.inputsPrefix": "Inputs: {inputs}",
  "detail.stepsPrefix": "Steps: {steps}",
  "detail.reasonPrefix": "Reason: {reason}",
  "detail.notePrefix": "Note: {note}",
  "detail.confirmedNotApplicable": "Confirmed not applicable.",
  "detail.pendingReviewOrCorrection": "Pending review or correction.",
  "detail.notAvailable": "Not available.",
  "detail.notRequiredBlank": "Not required / blank",
  "detail.rollupNote": "Display roll-up (not counted again in total): {amount}",
  "inputLabel.previousOutstandingWages": "Previous outstanding wages",
  "inputLabel.monthlyBasicSalary": "Monthly basic salary",
  "inputLabel.isFullMonth": "Full month",
  "inputLabel.prorationMethod": "Proration method",
  "inputLabel.prorationBasis": "Custom calculation basis",
  "inputLabel.payableDays": "Payable days",
  "inputLabel.prorationDivisor": "Proration divisor",
  "inputLabel.salaryAlreadyPaid": "Salary already paid",
  "inputLabel.noticePeriodUnit": "Notice period unit",
  "inputLabel.outstandingNoticePeriod": "Outstanding notice period",
  "inputLabel.averageWages": "Average wages",
  "inputLabel.accruedStatutoryDays": "Accrued statutory days",
  "inputLabel.proRataStatutoryDays": "Pro-rata statutory days",
  "inputLabel.statutoryDailyRate": "Statutory daily rate",
  "inputLabel.contractualLeaveDays": "Contractual leave days",
  "inputLabel.contractualDailyRate": "Contractual daily rate",
  "inputLabel.name": "Description",
  "inputLabel.amount": "Amount",
  "formula.priorWages": "Verified prior-period outstanding wages",
  "formula.finalSalaryFull": "Monthly basic salary − Salary already paid",
  "formula.finalSalaryPartial":
    "RoundHalfUp(Monthly basic salary × Payable days ÷ Proration divisor) − Salary already paid",
  "formula.pilonMonthly": "Average monthly wages × Outstanding notice months",
  "formula.pilonDaily": "Average daily wages × Normally payable days",
  "formula.statutoryLeave":
    "(Accrued statutory days + Pro-rata statutory days) × Average daily wages",
  "formula.contractualLeave":
    "Additional contractual leave days × Contractual daily rate",
  "formula.otherPayment": "Verified individual other payment amount",
  "step.priorWages": "{input} = {amount}",
  "step.finalSalaryFull": "{salary} − {paid} = {amount}",
  "step.finalSalaryProrateRound":
    "RoundHalfUp({salary} × {days} ÷ {divisor}) = {entitlement}",
  "step.finalSalarySubtractPaid": "{entitlement} − {paid} = {amount}",
  "step.pilonMultiply": "{wages} × {quantity} = {amount}",
  "step.statutoryLeaveZero":
    "(0 + 0) days = 0.00 (daily rate not required for verified zero days)",
  "step.statutoryLeaveCalc": "({accrued} + {proRata}) × {rate} = {amount}",
  "step.contractualLeaveZero":
    "0 days = 0.00 (daily rate not required for verified zero days)",
  "step.contractualLeaveCalc": "{days} × {rate} = {amount}",
  "step.otherPayment": "{name}: {input} = {amount}",
  "result.reason.overpayment":
    "Final salary overpayment requires manual review; no automatic recovery.",
  "result.reason.specialCircumstancesHold":
    "Held for manual review while special termination circumstances (W011) remain unresolved.",
  "result.reason.pilonEmploymentUnresolved":
    "Employment qualification or verification must be resolved before PILON can be finalized.",
  "result.reason.pilonEmployeeNotApplicable":
    "Employee-payable PILON is flagged for deduction review and is not automatically deducted.",
  "result.reason.pilonNoneConfirmed": "No employer-payable PILON confirmed.",
  "result.reason.statutoryLeaveEmploymentUnresolved":
    "Employment qualification or verification must be resolved before statutory annual leave can be finalized.",
  "result.reason.contractualLeaveEmploymentUnresolved":
    "Employment qualification or verification must be resolved before contractual annual leave can be finalized.",
  "result.reason.otherPaymentsNoneConfirmed": "No other payments confirmed.",
  "result.reason.otherPaymentsEmploymentUnresolved":
    "Employment verification or scope must be resolved before including other payments.",

  // Stage 8.7 — Copy Payment Summary & Clipboard Feedback
  "copySummary.title": "FinalPay HK — Final Payment Summary ({version})",
  "copySummary.dataSource": "Data Source: {notice}",
  "copySummary.sampleNoticeDefault":
    "Synthetic Sample Data — fictional employee data for demonstration and testing only; not a real payroll case.",
  "copySummary.sampleNoticeCase":
    "Synthetic Sample Data ({caseId}) — fictional employee data for demonstration and testing only; not a real payroll case.",
  "copySummary.sampleNoticeModified":
    "Synthetic Sample Data ({caseId} — modified) — fictional employee data for demonstration and testing only; not a real payroll case.",
  "copySummary.sampleTag": "[Sample Data]",
  "copySummary.section.employment": "Employment Summary",
  "copySummary.section.calculation": "Calculation Summary",
  "copySummary.section.breakdown":
    "Payment Breakdown (leaf items contributing to total)",
  "copySummary.section.rollups":
    "Group Display Roll-ups (for reference only — already included in leaf items above)",
  "copySummary.section.averageWages":
    "Average Wages Reference Guidance (Informational Only)",
  "copySummary.section.warnings": "Review Issues & Warnings",
  "copySummary.section.notices": "Notices & Disclaimers",
  "copySummary.field.startDate": "- Employment Start Date: {value}",
  "copySummary.field.terminationDate": "- Termination Date: {value}",
  "copySummary.field.lengthOfService": "- Length of Service: {value}",
  "copySummary.field.terminationReason": "- Termination Reason: {value}",
  "copySummary.field.probationStatus": "- Probation Status: {value}",
  "copySummary.field.monthlyBasicSalary": "- Monthly Basic Salary: {value}",
  "copySummary.field.finalPayrollMonth": "- Final Payroll Month: {value}",
  "copySummary.field.calculationStatus": "- Calculation Status: {value}",
  "copySummary.total.subtotal":
    "- Calculated Subtotal: {amount} (incomplete — unresolved entitlements remain)",
  "copySummary.total.gross":
    "- Gross Final Payment: {amount} (before applicable deductions)",
  "copySummary.note.subtotal":
    "- Note: Entitlements are not fully confirmed. This Calculated Subtotal includes independently verified items only and is not a complete Gross Final Payment or Net Payment.",
  "copySummary.note.gross":
    "- Note: Gross Final Payment is before applicable deductions. It is not Net Payment and does not constitute payment release approval.",
  "copySummary.line.calculated": "- {label}: {amount} [{status}]",
  "copySummary.line.notApplicable": "- {label}: {status}",
  "copySummary.line.notApplicableWithReason": "- {label}: {status} ({reason})",
  "copySummary.line.unresolved": "- {label}: — [{status}]",
  "copySummary.rollup.complete": "Display roll-up",
  "copySummary.rollup.partial": "Partial display roll-up",
  "copySummary.rollup.annualLeave": "Annual Leave",
  "copySummary.rollup.line":
    "- {label} ({tag}, not added again to total): {amount}",
  "copySummary.avgWages.pilon": "- Employer PILON: {text}",
  "copySummary.avgWages.statutoryLeave": "- Statutory Annual Leave: {text}",
  "copySummary.warnings.none": "- None",
  "copySummary.deadlineReminder":
    "- Payment Deadline Reminder: Verify applicable statutory termination-payment deadlines (commonly 7 days with statutory exceptions) independently.",
  "copySummary.referenceDisclaimer":
    "- Reference Only Disclaimer: Educational and demonstration prototype only. Not legal advice, net pay, or payroll processing approval. Verify all statutory entitlements, contract terms, MPF, deductions and tax clearance obligations independently.",
  "clipboard.noEligibleResult":
    "Cannot copy summary: no current eligible calculation result.",
  "clipboard.staleInvalidated":
    "Cannot copy summary: calculation result is outdated. Please recalculate first.",
  "clipboard.inProgress":
    "Copying payment summary… Form actions are temporarily paused.",
  "clipboard.copied": "Payment summary copied to clipboard.",
  "clipboard.timeout":
    "Clipboard request timed out. Form actions have been restored. Copy manually below (an in-flight browser clipboard write cannot be cancelled once initiated).",
  "clipboard.permissionDenied":
    "Clipboard permission denied. Copy the summary manually from the box below.",
  "clipboard.failed":
    "Clipboard copy failed. Copy the summary manually from the box below.",
  "clipboard.unavailable":
    "Clipboard API is unavailable. Select and copy the summary manually from the box below.",
});
