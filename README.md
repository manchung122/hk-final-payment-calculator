# HK HR Final Payment Calculator

A portfolio project for Hong Kong HR, Compensation & Benefits and Payroll practitioners. English-language, browser-based, HKD. Target release: v1.0.0. Current state: project setup; no calculation engine yet.

## Scope
Full-time monthly-paid employees, including permanent, fixed-term and probationary staff. Ordinary resignation, termination, contract expiry and probation termination, subject to eligibility checks. Calculates outstanding prior wages, outstanding final-period basic salary, employer-payable PILON, unused annual leave payment, and manually verified other payments. Displays gross payment or a clearly qualified subtotal, not net pay.

Average wages, leave entitlement, notice requirements and other payment eligibility are manually verified inputs. No automatic MPF, deductions, severance, long service, offsetting, tax clearance or annual leave accrual. Special cases must be flagged for manual review.

## Architecture
HTML/CSS presentation, JavaScript application controller, independent calculation and validation modules. No backend, accounts, database or employee-data transmission. Use synthetic data only; do not store actual employee records in this repository.

## Documents
- [Requirements](docs/REQUIREMENTS.md)
- [Business rules](docs/BUSINESS_RULES.md)
- [Test cases](docs/TEST_CASES.md)
- [Changelog](CHANGELOG.md)

## Running the app
Not implemented yet. Local browser setup and module loading will be tested in Stage 2.5; no production use.

## Disclaimer
Educational and portfolio prototype only. Not legal advice or a payroll-ready system. Statutory rules, contract terms, data accuracy and payment deadlines require independent verification. No software tests or professional legal review have been completed.
