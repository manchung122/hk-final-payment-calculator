// Canonical English (Hong Kong) dictionary — Stage 8.4 static UI localization.
// Dynamic validation, result details, and Copy Summary keys are expanded in later stages.
export const enHK = Object.freeze({
  // Application shell & accessibility
  "app.pageTitle": "FinalPay HK | Final Payment Calculator",
  "app.subtitle": "Hong Kong Final Payment Calculator",
  "app.version": "v1.0.0 Portfolio Release",
  "app.footerBrand": "FinalPay HK — v1.0.0 Portfolio Release",
  "app.footerDisclaimer":
    "Educational and portfolio demonstration only. Not a production payroll system.",
  "a11y.languageSwitcher": "Language selection",
  "a11y.workspaceNav": "Workspace navigation",
  "a11y.worksheetTable": "Final payment breakdown table",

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
    "Labour Department — Rest Days, Holidays & Annual Leave (Cap. 57 FAQ)",
  "links.avgWagesCalc":
    "Labour Department — 12-Month Average Wages Reference Calculator",
  "links.cap57i":
    "Labour Department — Termination of Employment & PILON (Cap. 57 FAQ)",
  "links.statutoryCalc":
    "Labour Department — Statutory Employment Entitlements Reference Calculator",
  "links.mpfOffsetting":
    "Labour Department — Abolition of MPF Offsetting Arrangement (SP/LSP Transition)",
  "links.mpfaEmployees":
    "MPFA — Mandatory Contributions & Relevant Income for Employees",
  "links.irdObligations":
    "IRD — Employer's Tax Obligations (IR56F / IR56G / Letter of Release)",
});
