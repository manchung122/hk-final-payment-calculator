// Hong Kong Traditional Chinese dictionary — Stage 8.4 static UI localization.
// Must maintain 100% key and interpolation-parameter parity with i18n/en-hk.js.
export const zhHantHK = Object.freeze({
  // Application shell & accessibility
  "app.pageTitle": "FinalPay HK | 香港離職薪酬計算器",
  "app.subtitle": "香港離職薪酬計算器",
  "app.version": "v1.0.0 作品集版本",
  "app.footerBrand": "FinalPay HK — v1.0.0 作品集版本",
  "app.footerDisclaimer": "僅供學習及作品集展示用途，並非正式薪酬計算系統。",
  "a11y.languageSwitcher": "語言選擇",
  "a11y.workspaceNav": "工作區導航",
  "a11y.worksheetTable": "離職薪酬明細表",

  // Sidebar navigation & progress
  "nav.workspaceHeading": "工作區",
  "nav.employment": "01. 僱傭資料",
  "nav.salary": "02. 薪金資料",
  "nav.notice": "03. 代通知金",
  "nav.annualLeave": "04. 年假薪酬",
  "nav.otherPayments": "05. 其他款項",
  "nav.review": "06. 覆核清單",
  "nav.finalSummary": "07. 離職薪酬總表",
  "progress.label": "核實進度",

  // Common labels & choices
  "common.choice.selectStatus": "請選擇狀態",
  "common.choice.yes": "是",
  "common.choice.no": "否",
  "common.choice.unsure": "未能確定",

  // Actions
  "action.calculateFinalPayment": "計算離職薪酬",
  "action.loadSampleData": "載入示範資料 (UAT001)",
  "action.resetForm": "重設表格",
  "action.copyPaymentSummary": "複製付款摘要",
  "action.addPayment": "+ 新增款項",
  "action.remove": "移除",

  // Calculation statuses & summary labels
  "summary.heading": "付款摘要",
  "summary.grossFinalPayment": "離職應付款項總額（扣減前）",
  "summary.calculatedSubtotal": "已計算小計",
  "summary.outstandingSalary": "前期未付工資",
  "summary.salaryProration": "最後工資期薪金",
  "summary.pilon": "代通知金",
  "summary.statutoryLeave": "法定年假",
  "summary.contractualLeave": "額外合約年假",
  "summary.annualLeaveRollup": "年假薪酬（彙總）",
  "summary.otherPaymentsRollup": "其他款項（彙總）",
  "status.notCalculated": "尚未計算",
  "status.awaitingCalculation": "等待計算",
  "status.calculated": "已計算",
  "status.completed": "計算完成",
  "status.reviewRequired": "須人工覆核",
  "status.notApplicable": "不適用",
  "status.error": "錯誤",

  // Parameterized messages (Stage 8.3 core + Stage 8.4 terminology alignment)
  "progress.sectionsConfirmed": "已確認 {confirmed} / {total} 個部分",
  "otherPayments.duplicate.pending":
    "第 {rows} 列可能存在重複付款項目，須由人力資源部確認。",
  "sample.banner.loaded":
    "虛構示範資料（{caseId}）：僅供示範及測試用途的虛構僱員資料。請使用「重設表格」清除。",

  // Section 01 — Employment
  "employment.heading": "僱傭資料",
  "employment.intro": "請輸入僱員的僱傭資料。",
  "employment.startDate": "入職日期",
  "employment.terminationDate": "離職日期",
  "employment.terminationReason": "離職原因",
  "employment.selectReason": "請選擇原因",
  "employment.reason.resignation": "僱員辭職",
  "employment.reason.termination": "僱主終止僱傭合約",
  "employment.reason.contractExpiry": "合約期滿",
  "employment.reason.probationTermination": "試用期內終止",
  "employment.reason.other": "其他／特殊終止情況",
  "employment.probationStatus": "試用期狀態",
  "employment.probation.yes": "試用期內",
  "employment.probation.no": "非試用期內",
  "employment.probationHelp":
    "請核實試用期條款及法定／合約通知期規則（例如試用期首月與其後月份之分別）。",
  "employment.continuousContract": "連續性合約狀態",
  "employment.continuousContractHelp":
    "自 2026 年 1 月 18 日起適用修訂後的「468」門檻（連續 4 星期每星期工作 17 小時，或 4 星期合計 68 小時）。2026 年 1 月 18 日前之受僱期沿用舊「418」門檻（連續 4 星期每星期 18 小時）。",
  "employment.guidanceSummary": "HR 指引：連續性合約及試用期規則（僅供參考）",
  "employment.guidanceItem1Title": "連續性合約（《僱傭條例》第 57 章）：",
  "employment.guidanceItem1Body":
    "由 2026 年 1 月 18 日起，連續性合約門檻改為「468」規定（連續 4 星期每星期至少工作 17 小時，或連續 4 星期合計至少 68 小時）。2026 年 1 月 18 日之前的受僱期間，須按舊「418」規定（連續 4 星期每星期至少 18 小時）核實適用情況。",
  "employment.guidanceItem2Title": "試用期及通知期條件：",
  "employment.guidanceItem2Body":
    "根據第 57 章，於試用期首月內終止合約一般無須通知期或代通知金；試用期首月後則須按合約通知期（不少於 7 天）或至少 7 天通知。請人工核實合約條款及日期。",
  "employment.guidanceItem3Body":
    "本系統不會自動判定法定資格。如試用期或連續性合約狀態為「未能確定」（W012），代通知金及年假薪酬會保留作人工覆核，而已獨立核實的薪金項目仍可計入「已計算小計」。",
  "verify.employment": "已核實僱傭資料",

  // Section 02 — Salary
  "salary.heading": "薪金資料",
  "salary.intro": "請輸入已核實的薪酬資料。",
  "salary.monthlyBasicSalary": "每月基本薪金（港元）",
  "salary.monthlyBasicSalaryShort": "每月基本薪金",
  "salary.finalPayrollMonth": "最後工資月份",
  "salary.finalPayrollMonthPlaceholder": "YYYY-MM",
  "salary.finalPayrollMonthHelp":
    "格式：YYYY-MM（例如 2026-12），適用於不支援原生月份選擇器的瀏覽器。",
  "salary.payrollPeriod": "工資期",
  "salary.selectPeriod": "請選擇工資期",
  "salary.period.full": "完整月份",
  "salary.period.partial": "不足完整月份（按比例計算）",
  "salary.prorationMethod": "薪金按比例計算方法",
  "salary.selectMethod": "請選擇計算方法",
  "salary.method.calendar": "公曆日數",
  "salary.method.fixed30": "固定 30 日",
  "salary.method.working": "工作日數",
  "salary.method.custom": "自訂方法",
  "salary.payableDays": "應付日數",
  "salary.prorationDivisor": "按比例計算分母",
  "salary.prorationDivisorHelp":
    "選擇「公曆日數」並留空時，將自動採用所選工資月份之公曆總日數。",
  "salary.prorationBasis": "自訂計算依據",
  "salary.salaryAlreadyPaid": "本期已支付薪金（港元）",
  "salary.previousOutstandingWages": "前期未付工資（港元）",
  "salary.previousOutstandingWagesHelp":
    "僅限過往工資期欠薪（不包括最後工資期薪金）。如有逾期工資法定利息，請另行核實。",
  "salary.guidanceSummary":
    "HR 指引：薪金按比例計算、最低工資、有薪假期及逾期工資利息",
  "salary.guidanceItem1Title": "薪金按比例政策及有薪假期：",
  "salary.guidanceItem1Body":
    "香港第 57 章並無規定單一按比例計算分母。請確認僱傭合約或公司政策，確保符合《最低工資條例》（第 608 章），並核實最後工資期內之有薪法定假日、休息日及疾病津貼。",
  "salary.guidanceItem2Title": "逾期工資利息：",
  "salary.guidanceItem2Body":
    "如前期工資逾期支付，或超過法定支付期限（一般為工資期屆滿後 7 天內）仍未支付，請另行核實是否須支付逾期工資法定利息（本系統不會自動計算）。",
  "verify.proration":
    "已核實按比例計算依據（包括固定 30 日之公司政策或工作日數之適用計算）",
  "verify.salary": "已核實薪金金額及已付款紀錄",
  "verify.salaryOverlap":
    "確認前期未付工資（F001）不包含最後工資期基本薪金（F002）",

  // Section 03 — PILON
  "notice.heading": "代通知金",
  "notice.intro": "請輸入適用的通知期資料。",
  "notice.payingParty": "支付方",
  "notice.selectPayingParty": "請選擇支付方",
  "notice.party.employer": "僱主支付",
  "notice.party.employee": "僱員支付",
  "notice.noticeGiven": "有否預先給予通知",
  "notice.noticeDate": "發出通知日期",
  "notice.periodUnit": "通知期單位",
  "notice.selectUnit": "請選擇單位",
  "notice.unit.months": "月",
  "notice.unit.days": "日",
  "notice.unit.weeks": "星期",
  "notice.outstandingMonths": "未履行通知月數",
  "notice.normallyPayableDays": "通常須付給僱員工資的日數",
  "notice.normallyPayableDaysHelp":
    "通常須付給僱員工資的日數不一定等於工作日數（請核實通知期內之休息日或法定假日是否屬有薪日）。",
  "notice.averageMonthlyWages": "每月平均工資（港元）",
  "notice.averageDailyWages": "每日平均工資（港元）",
  "notice.guidanceSummary":
    "HR 指引：法定工資定義、不予計算在內的期間及工資（剔除規定）及參考期間",
  "notice.guidanceItem1Title":
    "法定工資及不予計算在內的期間及工資（剔除規定）（第 57 章）：",
  "notice.guidanceItem1Body":
    "計算 12 個月每月／每日平均工資（AMW／ADW）之法定工資可包括佣金、津貼、勤工獎及其他合約工資成分，並不只限基本薪金。凡僱員未獲發全部工資的期間（如未獲全薪之法定假期或休息日）及其相應工資，須按不予計算在內的期間及工資（剔除規定）予以剔除。",
  "notice.guidanceItem2Title": "參考日期及期間：",
  "notice.guidanceItem2Body":
    "有預先通知時以「發出通知日期」作參考日期；無預先通知時以「離職日期」作參考日期（BR014 — 獲勞工處指引支持，但仍須 HR 確認計算依據及法律覆核）。如受僱不足 12 個月，請人工核實實際較短受僱期間之截數日。",
  "notice.guidanceItem3Title": "通常須付給僱員工資的日數 vs 工作日數：",
  "notice.guidanceItem3Body":
    "以日或星期計算通知期時，須點算通知期內通常須付給僱員工資的日數，當中可能包括有薪休息日或法定假日，故不一定等同排班工作日數。",
  "notice.guidanceItem4Body":
    "本系統不會由薪酬紀錄自動計算每月／每日平均工資；HR 必須輸入經獨立核實之數值。",
  "verify.notice": "已核實通知期權益及支付方",
  "verify.noticeBasis": "HR 已核實無預先通知情況下所適用之計算依據",
  "verify.noticeWages": "已核實適用之平均工資",

  // Section 04 — Annual Leave
  "leave.heading": "年假薪酬",
  "leave.intro": "請輸入已核實的未放年假權益。",
  "leave.statutoryLegend": "法定年假",
  "leave.accruedStatutoryDays": "已累積未放日數",
  "leave.proRataStatutoryDays": "按比例應付日數",
  "leave.contractualLegend": "額外合約年假",
  "leave.contractualDays": "額外合約年假應付日數",
  "leave.contractualDailyRate": "合約日薪率（港元）",
  "leave.guidanceSummary":
    "HR 指引：法定年假、按比例規則、共同假期年及零碎日數處理",
  "leave.guidanceItem1Title": "法定年假及按比例權益：",
  "leave.guidanceItem1Body":
    "請核實連續性合約狀態及服務年期。現有假期年之按比例法定年假一般須受僱滿 3 個月，且不適用於合法即時解僱（第 57 章第 41D 條）。",
  "leave.guidanceItem2Title": "共同假期年及零碎日數：",
  "leave.guidanceItem2Body":
    "如僱主採用共同假期年，請另行核實過渡期按比例計算。請確認法定進位或合約日數處理規則——本系統會保留已核實的輸入小數日數，不會自動進位。",
  "leave.guidanceItem3Title": "每日平均工資（ADW）：",
  "leave.guidanceItem3Body":
    "法定年假以「離職日期」為參考日期（BR021），並適用第 57 章法定工資定義及不予計算在內的期間及工資（剔除規定）。額外合約年假則按已核實合約條款獨立計算。",
  "verify.leaveEntitlement": "已核實法定年假權益及日數",
  "verify.leaveWages": "已核實適用之每日平均工資",
  "verify.leaveOverlap": "確認已累積及按比例法定年假日數並無重疊",
  "verify.contractualLeave": "已核實額外合約年假權益及日數",
  "verify.contractualRate": "已核實適用之合約日薪率",

  // Section 05 — Other Payments
  "otherPayments.heading": "其他款項",
  "otherPayments.intro":
    "請新增屬本系統支援範圍且已核實、無重複之總額款項（例如已核實佣金、津貼，或尚未計入其他項目的已核實年終酬金）。",
  "otherPayments.scopeWarningTitle": "不適用範圍禁止事項：",
  "otherPayments.scopeWarningBody":
    "切勿在此輸入遣散費（SP）、長期服務金（LSP）、強積金對沖金額、扣減項目或僱員應付代通知金。本系統不會根據款項名稱關鍵字推斷法律性質；HR 必須確認每一列均屬支援的扣減前總額範圍。",
  "otherPayments.descriptionLabel": "款項說明",
  "otherPayments.amountLabel": "金額（港元）",
  "verify.otherPaymentRow":
    "此款項屬支援的扣減前總額範圍並已獨立核實（非遣散費／長期服務金、強積金對沖、扣減或僱員應付代通知金）",
  "verify.otherPaymentsCompleteness":
    "已申報所有適用且屬支援範圍之其他款項（不包括遣散費／長期服務金、強積金對沖、扣減及僱員應付代通知金；或確認並無應付款項）",
  "verify.otherPaymentsOverlap":
    "確認其他款項沒有重複包含核心薪酬模組已計算之金額",
  "verify.otherPaymentsDuplicates":
    "HR 已查核金額／名稱相符的項目，確認屬獨立款項",

  // Section 06 — Review Checklist
  "review.heading": "覆核清單",
  "review.intro": "完成計算前，請覆核以下額外權益及法定義務。",
  "review.severance": "遣散費（SP）是否須要覆核",
  "review.severanceHelp":
    "超出計算範圍（W001）。切勿將遣散費輸入於「其他款項」。",
  "review.longService": "長期服務金（LSP）是否須要覆核",
  "review.longServiceHelp":
    "超出計算範圍（W002）。切勿將長期服務金輸入於「其他款項」。",
  "review.endOfYear": "是否仍有未納入計算的年終酬金權益須要覆核？",
  "review.endOfYearHelp":
    "如無應付年終酬金，或已核實的年終酬金已無重複地納入「其他款項」，請選擇「否」。",
  "review.additionalEntitlements": "是否仍有其他未納入計算的權益須要覆核？",
  "review.deductions": "扣減項目／強積金／追收款項是否須要覆核",
  "review.deductionsHelp":
    "僅限扣減前總額（W008）。切勿於「其他款項」輸入扣減項目或僱員應付代通知金。",
  "review.taxClearance": "是否須辦理清稅／提交 IR56G",
  "review.taxClearanceHelp":
    "款項發放覆核（W010）：適用於永久或長期離開香港的僱員（IR56G、扣存離職款項及同意釋款書）。",
  "review.specialCircumstances": "是否涉及特殊終止僱傭情況",
  "review.specialCircumstancesHelp":
    "例如即時解僱、懷孕／病假／工傷保障期或條款爭議。解除覆核前將保守暫緩全部付款項目（W011）。",
  "review.guidanceSummary":
    "HR 指引：遣散費／長期服務金（2025-05-01 轉制）、強積金有關入息、7 日付款期限及稅務責任",
  "review.guidanceItem1Title":
    "遣散費／長期服務金資格及 2025 年 5 月 1 日取消強積金對沖：",
  "review.guidanceItem1Body":
    "遣散費一般適用於按連續性合約受僱滿 24 個月，並因裁員而被解僱（或固定期限合約期滿後因裁員不獲續約），或遭停工的僱員；長期服務金一般適用於受僱滿 5 年連續性合約之合資格解僱、年滿 65 歲辭職、健康理由或身故。由 2025 年 5 月 1 日（轉制日）起，僱主強積金強制性供款不可再對沖轉制後之遣散費／長期服務金，惟取消「對沖」安排不具追溯力，轉制前部分仍適用轉制前的強積金「對沖」安排。請於本系統外處理遣散費／長期服務金及對沖計算。",
  "review.guidanceItem2Title":
    "強積金有關入息 vs 離職應付款項總額（扣減前）（W005）：",
  "review.guidanceItem2Body":
    "《強制性公積金計劃條例》（第 485 章）下的「強積金有關入息」並不等同離職應付款項總額（扣減前）——法定遣散費／長期服務金不屬有關入息，且須受最低／最高有關入息水平及供款上限限制。釐定實發淨額前請另行計算強積金。",
  "review.guidanceItem3Title": "7 日付款期限及例外情況：",
  "review.guidanceItem3Body":
    "根據第 57 章，離職款項一般須在切實可行範圍內盡快支付，無論如何不得遲於終止僱傭合約後 7 天，惟受特定法定例外規限（例如部分遣散費或年終酬金之支付期限）。請獨立核實適用期限。",
  "review.guidanceItem4Title":
    "稅務局申報責任（IR56F、IR56G、扣存款項及同意釋款書）：",
  "review.guidanceItem4Body":
    "一般離職個案須於停止受僱前至少 1 個月提交 IR56F。如僱員將永久或長期離開香港，須於預計離港前至少 1 個月提交 IR56G，並自提交 IR56G 起計 1 個月內或直至收到稅務局「同意釋款書」為止（以較早者為準）扣存所有離職款項，並確認放款覆核（W010）。",

  // Section 07 — Worksheet & Right Panel Static Headings
  "worksheet.heading": "離職薪酬工作表",
  "worksheet.employmentSummary": "僱傭摘要",
  "worksheet.lengthOfService": "服務日數",
  "worksheet.paymentBreakdown": "款項明細",
  "worksheet.scrollHint": "向右橫向捲動以檢視全部工作表欄位 →",
  "worksheet.colItem": "付款項目",
  "worksheet.colStatus": "狀態",
  "worksheet.colFormula": "計算／公式",
  "worksheet.colAmount": "金額（港元）",
  "worksheet.disclaimer":
    "僅供參考——所列為未扣除適用扣減前之總額。請獨立核實法定權益、強積金責任及付款期限。",
  "worksheet.manualCopyLabel": "手動複製備援（已綁定至當前計算版本）：",

  "warnings.heading": "覆核及警告",
  "warnings.disclaimer":
    "僅供參考——所列為未扣除適用扣減前之總額。本系統不計算實發淨額；請獨立核實付款期限。",

  "details.heading": "計算明細",
  "details.priorWages": "前期未付工資",
  "details.finalSalary": "最後工資期薪金",
  "details.employerPilon": "僱主應付代通知金",

  // Official Reference Links (F019)
  "links.heading": "官方參考連結",
  "links.note":
    "僅為靜態外部連結——不會傳送任何資料、不會載入外部腳本或追蹤程式，所有計算均可離線運作。",
  "links.summary": "香港官方指引（勞工處、積金局、稅務局）",
  "links.cap57b": "勞工處 — 連續性僱傭合約（第 57 章常見問題）",
  "links.cap57c": "勞工處 — 工資及工資支付（第 57 章常見問題）",
  "links.cap57d": "勞工處 — 休息日、法定假日及有薪年假（第 57 章常見問題）",
  "links.avgWagesCalc": "勞工處 — 12 個月平均工資參考計算機",
  "links.cap57i": "勞工處 — 終止僱傭合約及代通知金（第 57 章常見問題）",
  "links.statutoryCalc": "勞工處 — 法定僱傭權益參考計算機",
  "links.mpfOffsetting": "勞工處 — 取消強積金「對沖」安排（遣散費／長期服務金轉制）",
  "links.mpfaEmployees": "積金局 — 僱員強制性供款及有關入息",
  "links.irdObligations": "稅務局 — 僱主稅務責任（IR56F／IR56G／同意釋款書）",
});
