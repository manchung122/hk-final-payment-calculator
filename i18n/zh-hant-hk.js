// Hong Kong Traditional Chinese dictionary — Stage 8.3 initial representative subset.
// Must maintain 100% key and interpolation-parameter parity with i18n/en-hk.js.
export const zhHantHK = Object.freeze({
  // Common labels
  "common.choice.yes": "是",
  "common.choice.no": "否",
  "common.choice.unsure": "不確定",
  "action.calculateFinalPayment": "計算離職薪酬",
  "action.resetForm": "重設表格",
  "action.copyPaymentSummary": "複製付款摘要",
  "summary.grossFinalPayment": "離職應付款項總額（扣減前）",
  "summary.calculatedSubtotal": "已計算小計",

  // Calculation statuses
  "status.notCalculated": "尚未計算",
  "status.awaitingCalculation": "等待計算",
  "status.calculated": "已計算",
  "status.completed": "已完成",
  "status.reviewRequired": "須人工覆核",
  "status.notApplicable": "不適用",
  "status.error": "錯誤",

  // Parameterized messages
  "progress.sectionsConfirmed": "已確認 {confirmed} / {total} 個部分",
  "otherPayments.duplicate.pending":
    "第 {rows} 列可能存在重複付款項目，須由人力資源部確認。",
  "sample.banner.loaded":
    "模擬示例資料（{caseId}）：僅供示範及測試用途的虛構僱員資料。請使用「重設表格」清除。",
});
