# Test Cases — baseline v1.0

All cases use synthetic data. Expected results only; none executed. Each case will receive actual result, pass/fail and evidence when implemented. Assume valid unrelated inputs unless specified. Dates and eligibility for full UAT must be confirmed independently.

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
