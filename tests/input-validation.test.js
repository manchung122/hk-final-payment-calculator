import {
    getCalendarDays,
    getEmployedCalendarDaysInMonth,
    validateEmploymentAndSalary
} from "../application/input-validation.js";

import { runTests } from "./test-utils.js";

function makeData(employment = {}, salary = {}) {
    return {
        employment: {
            startDate: "2024-01-01",
            terminationDate: "2026-12-31",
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

function calculateIssues(data) {
    return validateEmploymentAndSalary(data, { mode: "calculate" });
}

function hasCalculateIssue(data, field, severity, code) {
    return calculateIssues(data).some(issue =>
        issue.field === field && issue.severity === severity &&
        (code === undefined || code === issue.code)
    );
}

function calendarData(month, divisor, payableDays = 15) {
    return makeData({
        startDate: "0001-01-01",
        terminationDate: `${month}-15`
    }, {
        ...partialSalary,
        finalPayrollMonth: month,
        prorationMethod: "calendar",
        prorationDivisor: divisor,
        payableDays
    });
}

const customSalary = {
    ...partialSalary,
    prorationMethod: "custom",
    prorationBasis: "Verified two-day payroll fixture",
    monthlyBasicSalary: 20.15,
    payableDays: 1,
    prorationDivisor: 2
};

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
        }), "payroll-period", "error")],

    ["AV023", () => {
        const data = makeData({ startDate: null }, {
            monthlyBasicSalary: null, previousOutstandingWages: null,
            salaryAlreadyPaid: null, finalPayrollMonth: null, payrollPeriod: null
        });
        return [
            "employment-start", "monthly-basic-salary", "previous-outstanding-wages",
            "salary-already-paid", "final-payroll-month", "payroll-period"
        ].every(field => hasCalculateIssue(data, field, "error", "ERR002"));
    }],
    ["AV024", () => hasCalculateIssue(makeData({}, {
        ...partialSalary, payableDays: null
    }), "payable-days", "error", "ERR002")],
    ["AV025", () => hasCalculateIssue(makeData({}, {
        ...partialSalary, prorationDivisor: null
    }), "proration-divisor", "error", "ERR002")],
    ["AV026", () => {
        const values = [[null, "ERR002"], [NaN, "ERR003"], [-1, "ERR003"], [Infinity, "ERR003"]];
        return values.every(([monthlyBasicSalary, code]) =>
            hasCalculateIssue(makeData({}, { monthlyBasicSalary }), "monthly-basic-salary", "error", code)
        ) && calculateIssues(makeData({}, {
            monthlyBasicSalary: 0, previousOutstandingWages: 0, salaryAlreadyPaid: 0
        })).length === 0;
    }],
    ["AV027", () => calculateIssues(makeData({}, {
        prorationBasis: null, prorationDivisor: 0, payableDays: NaN
    })).length === 0],
    ["AV028", () => [
        ["2026-02", 28], ["2028-02", 29], ["2026-04", 30],
        ["2026-01", 31], ["1900-02", 28], ["2000-02", 29], ["0004-02", 29]
    ].every(([month, days]) => getCalendarDays(month) === days &&
        calculateIssues(makeData({
            startDate: "0001-01-01",
            terminationDate: `${month}-${days}`
        }, {
            ...partialSalary,
            finalPayrollMonth: month,
            prorationMethod: "calendar",
            prorationDivisor: days,
            payableDays: days
        })).length === 0)],
    ["AV029", () => hasCalculateIssue(calendarData("2026-02", 31),
        "proration-divisor", "error", "ERR004")],
    ["AV030", () => hasCalculateIssue(calendarData("2028-02", 0),
        "proration-divisor", "error", "ERR004")],
    ["AV031", () => hasCalculateIssue(calendarData("2028-02", null, 30),
        "payable-days", "error", "ERR004")],
    ["AV032", () => calculateIssues(calendarData("2028-02", null)).length === 0],
    ["AV033", () => hasCalculateIssue(calendarData("2028-02", NaN),
        "proration-divisor", "error", "ERR004")],
    ["AV034", () => {
        const employment = { terminationDate: "2026-02-15" };
        const salary = { ...partialSalary, finalPayrollMonth: "2026-02" };
        return calculateIssues(makeData(employment, salary)).length === 0 &&
            hasCalculateIssue(makeData(employment, { ...salary, prorationVerified: false }),
                "proration-verified", "review") &&
            hasCalculateIssue(makeData(employment, { ...salary, prorationDivisor: 28 }),
                "proration-divisor", "error", "ERR004");
    }],
    ["AV035", () => {
        const working = { ...partialSalary, prorationMethod: "working", prorationDivisor: 22 };
        return calculateIssues(makeData({}, working)).length === 0 &&
            hasCalculateIssue(makeData({}, { ...working, prorationVerified: false }),
                "proration-verified", "review");
    }],
    ["AV036", () => {
        const blankBasis = makeData({}, { ...customSalary, prorationBasis: "  " });
        return hasIssue(blankBasis, "proration-basis", "review") &&
            hasCalculateIssue(blankBasis, "proration-basis", "error", "ERR002") &&
            hasCalculateIssue(makeData({}, { ...customSalary, prorationBasis: 42 }),
                "proration-basis", "error") &&
            hasCalculateIssue(makeData({}, { ...customSalary, prorationVerified: false }),
                "proration-verified", "review") &&
            calculateIssues(makeData({}, customSalary)).length === 0;
    }],
    ["AV037", () => [
        { startDate: "2026-12-02" }, { terminationDate: "2026-12-30" }
    ].every(employment => hasCalculateIssue(makeData(employment), "payroll-period", "review")) &&
        calculateIssues(makeData({ startDate: "2026-12-01" })).length === 0],
    ["AV038", () => hasCalculateIssue(makeData({}, { finalPayrollMonth: "2026-11" }),
        "final-payroll-month", "review")],
    ["AV039", () => [
        ["monthlyBasicSalary", "monthly-basic-salary"],
        ["salaryAlreadyPaid", "salary-already-paid"],
        ["previousOutstandingWages", "previous-outstanding-wages"]
    ].every(([key, field]) => hasCalculateIssue(makeData({}, { [key]: 10.001 }),
        field, "error", "ERR003"))],
    ["AV040", () => hasCalculateIssue(makeData({}, {
        monthlyBasicSalary: 10, currencyInputText: { monthlyBasicSalary: "10.0000000000000001" }
    }), "monthly-basic-salary", "error", "ERR003")],
    ["AV041", () => calculateIssues({
        ...makeData({}, {
            monthlyBasicSalary: 0.01,
            currencyInputText: { monthlyBasicSalary: "1e-2" }
        }),
        notice: { averageDailyWages: 700.1234 }
    }).length === 0],
    ["AV042", () => [10.07, 10.08].every(salaryAlreadyPaid =>
        calculateIssues(makeData({}, { ...customSalary, salaryAlreadyPaid })).length === 0
    ) && calculateIssues(makeData({}, {
        ...customSalary, salaryAlreadyPaid: 10.09
    })).some(issue => issue.item === "proratedSalary" && issue.field === "salary-already-paid" &&
        issue.severity === "review" && issue.scope === "entitlement" && issue.reason === "salaryOverpayment")],
    ["AV043", () => {
        const data = makeData({}, { monthlyBasicSalary: 20000, salaryAlreadyPaid: 20000.01 });
        const issues = calculateIssues(data);
        return issues.length === 1 && issues[0].reason === "salaryOverpayment";
    }],
    ["AV044", () => {
        const issues = calculateIssues(makeData({}, {
            ...customSalary, salaryAlreadyPaid: 10.084
        }));
        return issues.some(issue => issue.code === "ERR003") &&
            issues.every(issue => issue.reason !== "salaryOverpayment");
    }],
    ["AV045", () => hasCalculateIssue(makeData({}, {
        monthlyBasicSalary: 90071992547409.9,
        currencyInputText: { monthlyBasicSalary: "90071992547409.91" }
    }), "monthly-basic-salary", "error", "ERR003")],
    ["AV046", () =>
        getEmployedCalendarDaysInMonth("2026-12-10", "2026-12-20", "2026-12") === 11 &&
        getEmployedCalendarDaysInMonth("2026-12-15", "2026-12-15", "2026-12") === 1 &&
        getEmployedCalendarDaysInMonth("2028-02-01", "2028-02-29", "2028-02") === 29 &&
        getEmployedCalendarDaysInMonth("2026-02-10", "2026-02-28", "2026-02") === 19 &&
        getEmployedCalendarDaysInMonth("2026-01-01", "2026-01-31", "2026-02") === 0 &&
        getEmployedCalendarDaysInMonth("2026-12-20", "2026-12-10", "2026-12") === null
    ],
    ["AV047", () => {
        const atLimit = makeData(
            { startDate: "2026-12-10", terminationDate: "2026-12-20" },
            { ...partialSalary, finalPayrollMonth: "2026-12", prorationMethod: "calendar", prorationDivisor: 31, payableDays: 11 }
        );
        const overLimit = makeData(
            { startDate: "2026-12-10", terminationDate: "2026-12-20" },
            { ...partialSalary, finalPayrollMonth: "2026-12", prorationMethod: "calendar", prorationDivisor: 31, payableDays: 12 }
        );
        return calculateIssues(atLimit).length === 0 &&
            hasCalculateIssue(overLimit, "payable-days", "error", "ERR004") &&
            overLimit.salary.payableDays === 12;
    }],
    ["AV048", () => {
        const singleDayOk = makeData(
            { startDate: "2026-12-15", terminationDate: "2026-12-15" },
            { ...partialSalary, finalPayrollMonth: "2026-12", prorationMethod: "calendar", prorationDivisor: null, payableDays: 1 }
        );
        const singleDayZero = makeData(
            { startDate: "2026-12-15", terminationDate: "2026-12-15" },
            { ...partialSalary, finalPayrollMonth: "2026-12", prorationMethod: "calendar", prorationDivisor: null, payableDays: 0 }
        );
        const singleDayOver = makeData(
            { startDate: "2026-12-15", terminationDate: "2026-12-15" },
            { ...partialSalary, finalPayrollMonth: "2026-12", prorationMethod: "calendar", prorationDivisor: null, payableDays: 2 }
        );
        return calculateIssues(singleDayOk).length === 0 &&
            calculateIssues(singleDayZero).length === 0 &&
            hasCalculateIssue(singleDayOver, "payable-days", "error", "ERR004");
    }],
    ["AV049", () => {
        const mismatch = makeData(
            { startDate: "2024-01-01", terminationDate: "2026-12-15" },
            { ...partialSalary, finalPayrollMonth: "2026-11", prorationMethod: "calendar", prorationDivisor: 30, payableDays: 20 }
        );
        const issues = calculateIssues(mismatch);
        return issues.some(i => i.field === "final-payroll-month" && i.severity === "review") &&
            issues.every(i => i.code !== "ERR004");
    }],
    ["AV050", () => [
        { prorationMethod: "fixed-30", prorationDivisor: 30, payableDays: 15 },
        { prorationMethod: "working", prorationDivisor: 22, payableDays: 15 },
        { prorationMethod: "custom", prorationBasis: "Special policy fixture", prorationDivisor: 20, payableDays: 15 }
    ].every(salaryOverrides => calculateIssues(makeData(
        { startDate: "2024-01-01", terminationDate: "2026-12-10" },
        { ...partialSalary, finalPayrollMonth: "2026-12", ...salaryOverrides }
    )).length === 0)],
    ["AV051", () => {
        const lostPayable = makeData({}, {
            ...partialSalary,
            payableDays: 15,
            numericInputText: { payableDays: "15.0000000000000001", prorationDivisor: "30" }
        });
        const underflowPayable = makeData({}, {
            ...partialSalary,
            payableDays: 0,
            numericInputText: { payableDays: "1e-325", prorationDivisor: "30" }
        });
        const lostDivisor = makeData({}, {
            ...partialSalary,
            prorationMethod: "working",
            prorationDivisor: 22,
            numericInputText: { payableDays: "15", prorationDivisor: "22.000000000000001" }
        });
        return hasIssue(lostPayable, "payable-days", "error") &&
            hasCalculateIssue(lostPayable, "payable-days", "error", "ERR004") &&
            hasCalculateIssue(underflowPayable, "payable-days", "error", "ERR004") &&
            hasCalculateIssue(lostDivisor, "proration-divisor", "error", "ERR004");
    }],
    ["AV052", () => {
        const overflow = makeData({}, {
            monthlyBasicSalary: 50000000000000,
            salaryAlreadyPaid: 0,
            previousOutstandingWages: 50000000000000
        });
        return hasIssue(overflow, "previous-outstanding-wages", "error") &&
            hasCalculateIssue(overflow, "previous-outstanding-wages", "error", "ERR003");
    }],
    ["AV053", () => {
        const validOk =
            getCalendarDays("2026-12") === 31 &&
            getCalendarDays("2028-02") === 29 &&
            calculateIssues(makeData({}, { finalPayrollMonth: "2026-12" })).length === 0;
        const badValues = ["12/2026", "2026-2", "2026/12", "abc", "2026-00", "2026-13", "0000-01"];
        const invalidRejected = badValues.every(finalPayrollMonth => {
            const issues = calculateIssues(makeData({}, { finalPayrollMonth }));
            return getCalendarDays(finalPayrollMonth) === null &&
                issues.some(i =>
                    i.field === "final-payroll-month" &&
                    i.severity === "error" &&
                    i.message.includes("YYYY-MM"));
        });
        return validOk && invalidRejected;
    }]
];

runTests(cases.map(([id, calculate]) => ({
    id,
    calculate,
    expected: true
})));
