import {
    validateEmploymentAndSalary
} from "../application/input-validation.js";

import { runTests } from "./test-utils.js";

function makeData(employment = {}, salary = {}) {
    return {
        employment: {
            startDate: "2024-01-01",
            terminationDate: "2026-12-15",
            terminationReason: "resignation",
            probationStatus: "no",
            continuousContractStatus: "yes",
            verified: true,
            ...employment
        },
        salary: {
            monthlyBasicSalary: 20000,
            finalPayrollMonth: "2026-12",
            payrollPeriod: "full",
            prorationMethod: null,
            payableDays: null,
            prorationDivisor: null,
            salaryAlreadyPaid: 0,
            previousOutstandingWages: 1000,
            prorationVerified: false,
            verified: true,
            ...salary
        }
    };
}

const partialSalary = {
    payrollPeriod: "partial",
    prorationMethod: "fixed-30",
    payableDays: 15,
    prorationDivisor: 30,
    prorationVerified: true
};

function hasIssue(data, field, severity) {
    return validateEmploymentAndSalary(data).some(
        issue =>
            issue.field === field &&
            issue.severity === severity
    );
}

const cases = [
    ["AV001", () =>
        validateEmploymentAndSalary(makeData()).length === 0],

    ["AV002", () =>
        hasIssue(makeData({ startDate: null }),
            "employment-start", "review")],

    ["AV003", () =>
        hasIssue(makeData({ startDate: "2024-02-30" }),
            "employment-start", "error")],

    ["AV004", () =>
        hasIssue(makeData({ terminationDate: "2023-12-31" }),
            "termination-date", "error")],

    ["AV005", () =>
        hasIssue(makeData({ verified: false }),
            "employment-verified", "review")],

    ["AV006", () =>
        hasIssue(makeData({ terminationReason: "other" }),
            "termination-reason", "review")],

    ["AV007", () =>
        hasIssue(makeData({ continuousContractStatus: "unsure" }),
            "continuous-contract", "review")],

    ["AV008", () =>
        hasIssue(makeData({}, { monthlyBasicSalary: null }),
            "monthly-basic-salary", "review")],

    ["AV009", () =>
        validateEmploymentAndSalary(
            makeData({}, {
                monthlyBasicSalary: 0,
                previousOutstandingWages: 0
            })
        ).length === 0],

    ["AV010", () =>
        hasIssue(makeData({}, { monthlyBasicSalary: -5000 }),
            "monthly-basic-salary", "error")],

    ["AV011", () =>
        hasIssue(makeData({}, { monthlyBasicSalary: NaN }),
            "monthly-basic-salary", "error")],

    ["AV012", () =>
        hasIssue(makeData({}, { previousOutstandingWages: null }),
            "previous-outstanding-wages", "review")],

    ["AV013", () =>
        hasIssue(makeData({}, { verified: false }),
            "salary-verified", "review")],

    ["AV014", () =>
        validateEmploymentAndSalary(
            makeData({}, partialSalary)
        ).length === 0],

    ["AV015", () =>
        hasIssue(makeData({}, {
            ...partialSalary,
            prorationDivisor: 0
        }), "proration-divisor", "error")],

    ["AV016", () =>
        hasIssue(makeData({}, {
            ...partialSalary,
            payableDays: 31
        }), "payable-days", "error")],

    ["AV017", () =>
        hasIssue(makeData({}, {
            ...partialSalary,
            prorationDivisor: 31
        }), "proration-divisor", "error")],

    ["AV018", () =>
        hasIssue(makeData({}, {
            ...partialSalary,
            prorationVerified: false
        }), "proration-verified", "review")],

    ["AV019", () =>
        validateEmploymentAndSalary(makeData({}, {
            payrollPeriod: "full",
            payableDays: 99,
            prorationDivisor: 0
        })).length === 0],

    ["AV020", () =>
        hasIssue(makeData({}, {
            finalPayrollMonth: "2026-13"
        }), "final-payroll-month", "error")],

    ["AV021", () =>
        hasIssue(makeData({}, {
            finalPayrollMonth: "2026-11"
        }), "final-payroll-month", "review")],

    ["AV022", () =>
        hasIssue(makeData({}, {
            payrollPeriod: "invalid"
        }), "payroll-period", "error")]
];

runTests(cases.map(([id, calculate]) => ({
    id,
    calculate,
    expected: true
})));
