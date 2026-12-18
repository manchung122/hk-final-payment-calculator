// Hong Kong Traditional Chinese dictionary — Stage 8.4 static UI localization.
// Must maintain 100% key and interpolation-parameter parity with i18n/en-hk.js.
export const zhHantHK = Object.freeze({
  // Application shell & accessibility
  "app.pageTitle": "FinalPay HK | 香港離職薪酬計算器",
  "app.subtitle": "香港離職薪酬計算器",
  "app.version": "v1.2.0 作品集版本",
  "app.footerBrand": "FinalPay HK — v1.2.0 作品集版本",
  "app.footerDisclaimer": "僅供學習及作品集展示用途，並非正式薪酬計算系統。",
  "a11y.languageSwitcher": "語言選擇",
  "a11y.workspaceNav": "工作區導航",
  "a11y.worksheetTable": "離職薪酬明細表",

  // Mobile navigation and presentation controls
  "mobile.menu.open": "開啟導覽選單",
  "mobile.menu.close": "關閉導覽選單",
  "mobile.quickActions": "快捷操作",
  "mobile.actionsHeading": "操作",
  "mobile.languageHeading": "語言",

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
    "付款發放條件覆核（W010）：適用於永久或長期離開香港的僱員（IR56G、扣存離職款項及同意釋款書）。",
  "review.specialCircumstances": "是否涉及特殊終止僱傭情況",
  "review.specialCircumstancesHelp":
    "例如即時解僱、懷孕／病假／工傷保障期或條款爭議。解除覆核前將保守暫緩全部付款項目（W011）。",
  "review.guidanceSummary":
    "HR 指引：遣散費／長期服務金（2025-05-01 轉制）、強積金有關入息、7 日付款期限及稅務責任",
  "review.guidanceItem1Title":
    "遣散費／長期服務金資格及 2025 年 5 月 1 日取消強積金「對沖」：",
  "review.guidanceItem1Body":
    "遣散費一般適用於按連續性合約受僱滿 24 個月，並因裁員而被解僱（或固定期限合約期滿後因裁員不獲續約），或遭停工的僱員；長期服務金一般適用於受僱滿 5 年連續性合約之合資格解僱、年滿 65 歲辭職、健康理由或身故。由 2025 年 5 月 1 日（轉制日）起，僱主強積金強制性供款不可再對沖轉制後之遣散費／長期服務金，惟取消「對沖」安排不具追溯力，轉制前部分仍適用轉制前的強積金「對沖」安排。請於本系統外處理遣散費／長期服務金及對沖計算。",
  "review.guidanceItem2Title":
    "強積金有關入息 vs 離職應付款項總額（扣減前）（W005）：",
  "review.guidanceItem2Body":
    "《強制性公積金計劃條例》（第 485 章）下的「強積金有關入息」並不等同離職應付款項總額（扣減前）——法定遣散費／長期服務金不屬有關入息，且須受最低／最高有關入息水平及供款上限限制。釐定實發淨額前請另行計算強積金。",
  "review.guidanceItem3Title": "7 日付款期限及例外情況：",
  "review.guidanceItem3Body":
    "根據第 57 章，離職款項一般須在切實可行範圍內盡快支付，無論如何不得遲於終止僱傭合約後 7 日，惟受特定法定例外規限（例如部分遣散費或年終酬金之支付期限）。請獨立核實適用期限。",
  "review.guidanceItem4Title":
    "稅務局申報責任（IR56F、IR56G、扣存款項及同意釋款書）：",
  "review.guidanceItem4Body":
    "一般離職個案須於停止受僱前至少 1 個月提交 IR56F。如僱員將永久或長期離開香港，須於預計離港前至少 1 個月提交 IR56G，並自提交 IR56G 起計 1 個月內或直至收到稅務局「同意釋款書」為止（以較早者為準）扣存所有離職款項，並確認付款發放條件覆核（W010）。",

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
  "links.cap57d": "勞工處 — 終止僱傭合約及代通知金（第 57 章常見問題）",
  "links.avgWagesCalc": "勞工處 — 12 個月平均工資參考計算機",
  "links.cap57i": "勞工處 — 年假（第 57 章常見問題）",
  "links.statutoryCalc": "勞工處 — 法定僱傭權益參考計算機",
  "links.mpfOffsetting": "勞工處 — 取消強積金「對沖」安排（遣散費／長期服務金轉制）",
  "links.mpfaEmployees": "積金局 — 僱員強制性供款及有關入息",
  "links.irdObligations": "稅務局 — 僱主稅務責任（IR56F／IR56G／同意釋款書）",
  "links.englishOnlyNote": "（僅提供英文版本）",

  // Stage 8.5 — Dynamic UI: Navigation tooltips, scopes, duplicates, dialogs & banners
  "nav.tooltip.confirmed": "此部分已確認",
  "nav.tooltip.error": "此部分存在驗證錯誤",
  "nav.tooltip.review": "此部分尚須輸入或核實",
  "scope.error": "錯誤",
  "scope.deduction": "扣減項目覆核",
  "scope.paymentRelease": "付款發放條件覆核",
  "scope.informational": "資訊",
  "scope.entitlement": "權益覆核",
  "otherPayments.duplicate.confirmed": "HR 已確認第 {rows} 列相符項目屬獨立款項。",
  "sample.banner.modified":
    "虛構示範資料（{caseId} — 已修改）：僅供示範及測試用途的虛構僱員資料。請使用「重設表格」清除示範標記。",
  "sample.notice.loaded":
    "虛構示範資料（{caseId}）——僅供示範及測試用途的虛構僱員資料，並非真實薪酬個案。",
  "sample.notice.modified":
    "虛構示範資料（{caseId} — 已修改）——僅供示範及測試用途的虛構僱員資料，並非真實薪酬個案。",
  "sample.warningTag": "虛構示範資料",
  "dialog.confirmLoadSample":
    "確定載入虛構示範資料（UAT001）並覆蓋現有表單輸入、核實狀態及計算結果？",
  "dialog.confirmReset":
    "確定重設表格並清除所有已輸入資料、核實狀態及計算結果？",
  "warnings.notCompleted": "尚未完成計算。",
  "warnings.staleInputsChanged":
    "自上次計算後輸入資料已更改。請按「計算離職薪酬」重新計算。",
  "warnings.staleResultRejected":
    "因輸入資料已更改，舊計算結果已作廢。請按「計算離職薪酬」重新計算。",

  // Stage 8.5 — Dynamic Length of Service & Average Wages Reference Guidance
  "service.lengthSingular": "{days} 個公曆日（僅供參考；不構成法定服務年期判定）",
  "service.lengthPlural": "{days} 個公曆日（僅供參考；不構成法定服務年期判定）",
  "reference.dateLabel.noticeDate": "發出通知日期",
  "reference.dateLabel.terminationBr014": "離職日期（BR014）",
  "reference.dateLabel.terminationBr021": "離職日期（BR021）",
  "reference.scope.shorter": "較短受僱期間",
  "reference.scope.full12": "指明日期月份之前 12 個完整公曆月",
  "reference.format.available":
    "參考日期（{dateLabel}）：{referenceDate} · 參考期間：{periodStart} 至 {periodEnd}（{scopeLabel}）。僅供參考；請人工核實每月／每日平均工資及不予計算在內的期間及工資（剔除規定）。",
  "reference.format.availableBr014":
    "參考日期（{dateLabel}）：{referenceDate} · 參考期間：{periodStart} 至 {periodEnd}（{scopeLabel}）。僅供參考；請人工核實每月／每日平均工資及不予計算在內的期間及工資（剔除規定）。無預先通知情況以離職日期作參考日期（BR014 — 仍須 HR 確認計算依據及法律覆核）。",
  "reference.format.notApplicable": "平均工資參考期間：{reasonText}",
  "reference.format.manualReview": "平均工資參考期間（須人工覆核）：{reasonText}",
  "reference.format.manualReviewWithDate":
    "平均工資參考期間（須人工覆核）：{dateLabel}：{referenceDate} · {reasonText}",
  "reference.reason.invalidReferenceDate":
    "須輸入有效參考日期以顯示 12 個月平均工資參考期間，請人工核實。",
  "reference.reason.missingStartDate":
    "須輸入入職日期以顯示平均工資參考期間，請人工核實。",
  "reference.reason.invalidStartDate":
    "須輸入有效入職日期以顯示平均工資參考期間，請人工核實。",
  "reference.reason.referenceDateBeforeStartDate":
    "參考日期早於入職日期。請修正日期差異並人工核實。",
  "reference.reason.unsupportedYearRange":
    "參考期間超出支援的公曆年份範圍，請人工核實。",
  "reference.reason.noPrecedingCalendarMonthPeriod":
    "不存在先前完整公曆月期間（入職與參考日期屬同一月份），請人工核實較短受僱期間的平均工資。",
  "reference.reason.pilonEmployee":
    "不適用於僱主應付代通知金（僱員應付代通知金已標示作扣減項目覆核）。",
  "reference.reason.pilonNone": "不適用（並無僱主應付代通知金）。",
  "reference.reason.payingPartyUnconfirmed":
    "決定代通知金平均工資參考期間前，請先確認支付方。",
  "reference.reason.invalidNoticeDate":
    "請輸入有效的發出通知日期以顯示代通知金參考期間，並人工核實。",
  "reference.reason.noticeDateAfterTerminationDate":
    "發出通知日期不可遲於離職日期。請修正日期錯誤並人工核實。",
  "reference.reason.invalidTerminationDateBr014":
    "請輸入有效的離職日期以顯示無預先通知之代通知金參考期間（BR014），並人工核實。",
  "reference.reason.noticeGivenUnconfirmed":
    "請先確認有否預先給予通知，以決定代通知金參考日期及期間。",
  "reference.reason.zeroStatutoryLeaveDays":
    "已核實法定年假應付日數為零，無須參考期間。",
  "reference.reason.invalidTerminationDateBr021":
    "請輸入有效的離職日期以顯示法定年假平均工資參考期間（BR021），並人工核實。",

  // Stage 8.5 — Validation Helpers (ERR001–ERR004)
  "validation.common.dateMissing": "尚未輸入日期。",
  "validation.common.dateInvalid": "日期格式無效。",
  "validation.common.selectionRequired": "必須選擇一個選項。",
  "validation.common.selectionUnsupported": "不支援此選項。",
  "validation.common.valueMissing": "尚未輸入數值。",
  "validation.common.valueNonNegative": "數值必須為非負數。",
  "validation.common.valuePrecisionExceeded":
    "輸入的數值超出本計算器支援的精確數值精度。",
  "validation.common.currencyInvalid":
    "請輸入支援範圍內且最多兩位小數的金額。",

  // Stage 8.5 — Employment & Salary Validation
  "validation.employment.terminationBeforeStart": "離職日期不可早於入職日期。",
  "validation.employment.specialCircumstances":
    "特殊終止僱傭情況須進行人工覆核。",
  "validation.employment.probationUnsure": "試用期狀態須要核實。",
  "validation.employment.continuousContractUnsure": "連續性合約狀態須要核實。",
  "validation.employment.unverified": "僱傭資料尚未核實。",
  "validation.salary.payrollMonthMissing": "必須輸入最後工資月份。",
  "validation.salary.payrollMonthInvalid":
    "工資月份格式無效。請使用 YYYY-MM 格式（例如 2026-12）。",
  "validation.salary.payrollMonthDiffers": "最後工資月份與離職月份不一致。",
  "validation.salary.fullMonthNotCovered":
    "受僱日期未涵蓋所選的完整工資月份，須進行人工覆核。",
  "validation.salary.unverified": "薪金資料尚未核實。",
  "validation.salary.divisorPositive": "按比例計算分母必須大於零。",
  "validation.salary.payableDaysExceedDivisor": "應付日數不可超出計算分母。",
  "validation.salary.fixed30Divisor": "「固定 30 日」的計算分母必須為 30。",
  "validation.salary.calendarDivisor":
    "「公曆日數」在所選工資月份的計算分母必須為 {calendarDays}。",
  "validation.salary.payableDaysExceedEmployed":
    "應付日數不可超出 {payrollMonth} 內的 {employedDays} 個受僱公曆日。",
  "validation.salary.customBasisMissing": "必須填寫自訂計算依據。",
  "validation.salary.customBasisInvalid": "自訂計算依據無效。",
  "validation.salary.prorationUnverified":
    "請核實按比例計算方法及依據，包括「固定 30 日」的公司政策或「工作日數」的 HR 確認日數。",
  "validation.salary.combinedOverflow": "合併薪金金額超出本系統支援的計算範圍。",

  // Stage 8.5 — Notice / PILON Validation
  "validation.notice.payingPartyUnconfirmed": "請確認是否適用代通知金。",
  "validation.notice.unverified": "請核實通知期權益及支付方。",
  "validation.notice.employeePayable":
    "僱員應付代通知金須進行扣減項目覆核，本系統不會自動扣減。",
  "validation.notice.dateAfterTermination": "發出通知日期不可遲於離職日期。",
  "validation.notice.dateBeforeStart":
    "發出通知日期早於入職日期，須進行人工權益覆核。",
  "validation.notice.noNoticeBasisUnverified":
    "在無預先通知情況下，HR 必須核實適用的計算依據。",
  "validation.notice.noticeGivenUnconfirmed": "請確認有否預先給予通知。",
  "validation.notice.monthsPositive": "未履行通知月數必須大於零。",
  "validation.notice.unsupportedQuantity":
    "非整數或不支援的通知期數值須進行人工覆核。",
  "validation.notice.zeroWagesForPositiveQuantity":
    "通知期數值大於零，請核實適用的平均工資。",
  "validation.notice.wagesUnverified": "請核實適用的平均工資。",

  // Stage 8.5 — Annual Leave Validation
  "validation.leave.entitlementUnverified": "請核實年假權益及日數。",
  "validation.leave.zeroRateForPositiveDays":
    "應付年假日數大於零，請核實適用的日薪率。",
  "validation.leave.rateUnverified": "請核實適用的日薪率。",

  // Stage 8.5 — Other Payments Validation
  "validation.otherPayments.invalidRow": "付款項目列無效。",
  "validation.otherPayments.descriptionRequired": "必須填寫款項說明。",
  "validation.otherPayments.descriptionInvalid": "款項說明無效。",
  "validation.otherPayments.invalidList": "其他款項清單無效。",
  "validation.otherPayments.confirmNoneDue":
    "請確認並無其他屬支援範圍的扣減前款項應付（不包括遣散費／長期服務金、強積金對沖、扣減及僱員應付代通知金）。",
  "validation.otherPayments.duplicateReview":
    "HR 必須核實此相符款項確屬獨立權益。",
  "validation.otherPayments.rowUnverified":
    "納入計算前，請核實此款項屬支援的扣減前總額範圍（非遣散費／長期服務金、強積金對沖、扣減或僱員應付代通知金）。",
  "validation.otherPayments.totalOverflow":
    "其他款項總額超出本系統支援的計算範圍。",
  "validation.otherPayments.confirmAllDeclared":
    "請確認所有適用且屬支援範圍的扣減前其他款項均已申報（不包括遣散費／長期服務金、強積金對沖、扣減及僱員應付代通知金）。",

  // Stage 8.5 — Review Checklist Validation (W001, W002, W007, W008, W010, W011)
  "validation.review.severance.yes": "請覆核遣散費（超出本系統計算範圍）。",
  "validation.review.severance.confirm":
    "請確認遣散費（超出本系統計算範圍）是否須要覆核。",
  "validation.review.longService.yes": "請覆核長期服務金（超出本系統計算範圍）。",
  "validation.review.longService.confirm":
    "請確認長期服務金（超出本系統計算範圍）是否須要覆核。",
  "validation.review.endOfYear.yes": "請覆核尚未納入計算的年終酬金權益。",
  "validation.review.endOfYear.confirm":
    "請確認是否仍有未納入計算的年終酬金權益須要覆核。",
  "validation.review.otherEntitlements.yes": "請覆核其他尚未納入計算的權益。",
  "validation.review.otherEntitlements.confirm":
    "請確認是否仍有其他未納入計算的權益須要覆核。",
  "validation.review.specialCircumstances.yes": "請覆核特殊終止僱傭情況。",
  "validation.review.specialCircumstances.confirm":
    "請確認是否涉及特殊終止僱傭情況並須要覆核。",
  "validation.review.deductions.yes": "請覆核尚未處理的扣減項目。",
  "validation.review.deductions.confirm":
    "請確認是否有尚未處理的扣減項目須要覆核。",
  "validation.review.taxClearance.yes":
    "請覆核清稅安排（IR56G／扣存離職款項／同意釋款書）。",
  "validation.review.taxClearance.confirm":
    "請確認是否須辦理清稅安排（IR56G／扣存離職款項／同意釋款書）。",

  // Stage 8.5 — Cross-Module Overlaps (W015–W017)
  "validation.overlap.salary":
    "請確認前期未付工資（F001）不包含最後工資期基本薪金（F002）。",
  "validation.overlap.statutoryLeave":
    "請確認已累積法定年假與按比例法定年假日數並無重疊。",
  "validation.overlap.otherPayments":
    "請確認其他款項沒有重複包含核心薪酬模組已計算之金額。",

  // Stage 8.5 — Domain Errors, Informational Notices, Result Headlines & Technical Errors
  "domain.salary.overpayment":
    "本期已支付薪金超出應得薪金，須進行人工覆核。",
  "domain.money.exceedsPrecision": "金額超出本系統支援的精度範圍。",
  "domain.money.centPrecisionOverflow": "金額無法以港仙精度準確表示。",
  "domain.money.divisorPositive": "計算分母必須大於零。",
  "domain.notice.unsupportedQuantity":
    "非整數或不支援的通知期須進行人工覆核。",
  "domain.notice.unsupportedUnit": "不支援此通知期單位。",
  "domain.leave.statutoryRatePositive":
    "法定年假日數大於零，須提供已核實且大於零的每日平均工資，請進行人工覆核。",
  "domain.leave.contractualRatePositive":
    "額外合約年假日數大於零，須提供已核實且大於零的合約日薪率，請進行人工覆核。",
  "domain.otherPayments.exceedsRange": "款項總額超出本系統支援的計算範圍。",
  "domain.finalPayment.exceedsRange": "離職總金額超出本系統支援的計算範圍。",
  "domain.calculation.rangeError": "計算數值超出本系統支援範圍。",
  "notice.mpfScope":
    "本系統不會自動計算強積金供款。在發放實發淨額前，請另行核實適用的強積金責任。",
  "notice.paymentDeadline":
    "僅為扣減前總額。請獨立核實適用的法定付款期限及法律資格。",
  "notice.initialReferenceOnly":
    "僅供參考——所列為未扣除適用扣減前之總額。請獨立核實法定權益及付款期限。",
  "notice.staleReferenceOnly":
    "僅供參考。請獨立核實法定權益、強積金責任及付款期限。",
  "result.headline.error": "請先修正驗證或計算錯誤，方可顯示付款總額。",
  "result.headline.allNotApplicable":
    "所有付款項目均標示為「不適用」。完成前請重新核實適用性。",
  "result.headline.noCalculable": "目前尚未有任何可計算金額。",
  "result.headline.subtotal":
    "已計算小計僅包含已獨立核實的項目。請先處理其餘權益覆核，以得出完整的離職應付款項總額（扣減前）。",
  "result.headline.grossWithReview":
    "此為扣減前之離職應付款項總額。發放款項前，請先完成扣減項目覆核或付款發放條件覆核。",
  "result.headline.completed":
    "此為未扣除適用扣減前之離職應付款項總額。請獨立核實法定規則及付款期限。",
  "result.headline.invalidRevision": "輸入版本編號無效。",
  "result.headline.staleRevision": "輸入資料已過時，請根據最新輸入重新計算。",
  "result.headline.validationError": "驗證輸入資料時發生非預期技術錯誤。",
  "error.technical.calculationItemFailed": "計算「{label}」時發生非預期技術錯誤。",
  "error.technical.validationFailed": "驗證輸入資料時發生非預期技術錯誤。",
  "error.technical.invalidRevision": "輸入版本編號必須為非負安全整數。",
  "error.technical.staleRevision": "提交的輸入版本與當前版本不符。",
  "error.technical.unexpected": "計算期間發生非預期錯誤，因此不顯示任何付款總額。",
  "error.technical.calculationFailed": "計算意外失敗，因此不顯示任何付款總額。",

  // Stage 8.6 — Result Panel, Calculation Details, Formulas, Steps & Worksheet
  "status.pending": "待計算",
  "status.recalculationRequired": "須重新計算",
  "worksheet.total": "總計",
  "worksheet.totalSuppressedError": "總額已隱藏（錯誤）",
  "worksheet.awaitingCalculationLower": "等待計算",
  "worksheet.statusLine": "{status} — {message}",
  "payment.otherFallbackLabel": "其他款項 #{index}",
  "result.totalType.blockedError": "計算已暫停（錯誤）",
  "result.totalType.noCalculable": "暫無可計算金額",
  "result.lineValue.error": "錯誤（—）",
  "result.lineValue.reviewRequired": "須人工覆核（—）",
  "result.rollup.suppressed": "—（已隱藏）",
  "result.rollup.display": "{amount}（僅供顯示彙總）",
  "result.rollup.partial": "{amount}（部分彙總）",
  "detail.lineHeading": "{label} — {status} · 金額：{amount}",
  "detail.formulaPrefix": "公式：{formula}",
  "detail.inputsPrefix": "輸入資料：{inputs}",
  "detail.stepsPrefix": "計算步驟：{steps}",
  "detail.reasonPrefix": "原因：{reason}",
  "detail.notePrefix": "備註：{note}",
  "detail.confirmedNotApplicable": "已確認不適用。",
  "detail.pendingReviewOrCorrection": "尚待覆核或修正。",
  "detail.notAvailable": "不適用或暫無資料。",
  "detail.notRequiredBlank": "無須填寫／空白",
  "detail.rollupNote": "僅供顯示彙總（不會重複計入總額）：{amount}",
  "inputLabel.previousOutstandingWages": "前期未付工資",
  "inputLabel.monthlyBasicSalary": "每月基本薪金",
  "inputLabel.isFullMonth": "完整月份",
  "inputLabel.prorationMethod": "按比例計算方法",
  "inputLabel.prorationBasis": "自訂計算依據",
  "inputLabel.payableDays": "應付日數",
  "inputLabel.prorationDivisor": "按比例計算分母",
  "inputLabel.salaryAlreadyPaid": "本期已支付薪金",
  "inputLabel.noticePeriodUnit": "通知期單位",
  "inputLabel.outstandingNoticePeriod": "未履行通知期",
  "inputLabel.averageWages": "平均工資",
  "inputLabel.accruedStatutoryDays": "已累積法定年假日數",
  "inputLabel.proRataStatutoryDays": "按比例法定年假日數",
  "inputLabel.statutoryDailyRate": "法定每日平均工資",
  "inputLabel.contractualLeaveDays": "額外合約年假日數",
  "inputLabel.contractualDailyRate": "合約日薪率",
  "inputLabel.name": "款項說明",
  "inputLabel.amount": "金額",
  "formula.priorWages": "已核實之前期未付工資",
  "formula.finalSalaryFull": "每月基本薪金 − 本期已支付薪金",
  "formula.finalSalaryPartial":
    "四捨五入（半入）(每月基本薪金 × 應付日數 ÷ 按比例計算分母) − 本期已支付薪金",
  "formula.pilonMonthly": "每月平均工資 × 未履行通知月數",
  "formula.pilonDaily": "每日平均工資 × 通常須付給僱員工資的日數",
  "formula.statutoryLeave":
    "（已累積法定年假日數 + 按比例法定年假日數）× 每日平均工資",
  "formula.contractualLeave": "額外合約年假日數 × 合約日薪率",
  "formula.otherPayment": "已獨立核實之個別其他款項金額",
  "step.priorWages": "{input} = {amount}",
  "step.finalSalaryFull": "{salary} − {paid} = {amount}",
  "step.finalSalaryProrateRound":
    "四捨五入（半入）({salary} × {days} ÷ {divisor}) = {entitlement}",
  "step.finalSalarySubtractPaid": "{entitlement} − {paid} = {amount}",
  "step.pilonMultiply": "{wages} × {quantity} = {amount}",
  "step.statutoryLeaveZero":
    "(0 + 0) 日 = 0.00（已核實零日無須每日平均工資）",
  "step.statutoryLeaveCalc": "({accrued} + {proRata}) × {rate} = {amount}",
  "step.contractualLeaveZero":
    "0 日 = 0.00（已核實零日無須合約日薪率）",
  "step.contractualLeaveCalc": "{days} × {rate} = {amount}",
  "step.otherPayment": "{name}：{input} = {amount}",
  "result.reason.overpayment":
    "最後工資期薪金出現超付，須進行人工覆核；本系統不會自動追收或扣減。",
  "result.reason.specialCircumstancesHold":
    "特殊終止僱傭情況（W011）尚未解決，此項目暫緩作人工覆核。",
  "result.reason.pilonEmploymentUnresolved":
    "須先解決僱傭資格或核實問題，方可確定代通知金。",
  "result.reason.pilonEmployeeNotApplicable":
    "僱員應付代通知金已標示作扣減項目覆核，本系統不會自動扣減。",
  "result.reason.pilonNoneConfirmed": "已確認並無僱主應付代通知金。",
  "result.reason.statutoryLeaveEmploymentUnresolved":
    "須先解決僱傭資格或核實問題，方可確定法定年假薪酬。",
  "result.reason.contractualLeaveEmploymentUnresolved":
    "須先解決僱傭資格或核實問題，方可確定額外合約年假薪酬。",
  "result.reason.otherPaymentsNoneConfirmed": "已確認並無其他應付款項。",
  "result.reason.otherPaymentsEmploymentUnresolved":
    "須先解決僱傭核實或適用範圍問題，方可納入其他款項。",

  // Stage 8.7 — Copy Payment Summary & Clipboard Feedback
  "copySummary.title": "FinalPay HK — 離職薪酬摘要（{version}）",
  "copySummary.dataSource": "資料來源：{notice}",
  "copySummary.sampleNoticeDefault":
    "虛構示範資料 — 僅供示範及測試之虛構僱員資料；並非真實薪酬個案。",
  "copySummary.sampleNoticeCase":
    "虛構示範資料（{caseId}）— 僅供示範及測試之虛構僱員資料；並非真實薪酬個案。",
  "copySummary.sampleNoticeModified":
    "虛構示範資料（{caseId} — 已修改）— 僅供示範及測試之虛構僱員資料；並非真實薪酬個案。",
  "copySummary.sampleTag": "[示範資料]",
  "copySummary.section.employment": "僱傭摘要",
  "copySummary.section.calculation": "計算摘要",
  "copySummary.section.breakdown": "款項明細（計入總額之個別項目）",
  "copySummary.section.rollups":
    "分組顯示彙總（僅供參考 — 已計入上述個別項目，切勿重複加總）",
  "copySummary.section.averageWages": "平均工資參考指引（僅供參考）",
  "copySummary.section.warnings": "覆核項目及警告",
  "copySummary.section.notices": "提示及免責聲明",
  "copySummary.field.startDate": "- 入職日期：{value}",
  "copySummary.field.terminationDate": "- 離職日期：{value}",
  "copySummary.field.lengthOfService": "- 服務日數：{value}",
  "copySummary.field.terminationReason": "- 離職原因：{value}",
  "copySummary.field.probationStatus": "- 試用期狀態：{value}",
  "copySummary.field.monthlyBasicSalary": "- 每月基本薪金：{value}",
  "copySummary.field.finalPayrollMonth": "- 最後工資月份：{value}",
  "copySummary.field.calculationStatus": "- 計算狀態：{value}",
  "copySummary.total.subtotal":
    "- 已計算小計：{amount}（未完整 — 尚有未解決的付款權益）",
  "copySummary.total.gross":
    "- 離職應付款項總額（扣減前）：{amount}（扣減前金額）",
  "copySummary.note.subtotal":
    "- 備註：付款權益尚未完全確認。此「已計算小計」僅包含已獨立核實的項目，並非完整的離職應付款項總額（扣減前）或實發淨額。",
  "copySummary.note.gross":
    "- 備註：離職應付款項總額（扣減前）尚未扣除適用扣減項目，並非實發淨額，亦不構成付款發放批准。",
  "copySummary.line.calculated": "- {label}：{amount} [{status}]",
  "copySummary.line.notApplicable": "- {label}：{status}",
  "copySummary.line.notApplicableWithReason": "- {label}：{status}（{reason}）",
  "copySummary.line.unresolved": "- {label}：— [{status}]",
  "copySummary.rollup.complete": "僅供顯示彙總",
  "copySummary.rollup.partial": "部分顯示彙總",
  "copySummary.rollup.annualLeave": "年假薪酬",
  "copySummary.rollup.line":
    "- {label}（{tag}，不重複計入總額）：{amount}",
  "copySummary.avgWages.pilon": "- 僱主應付代通知金：{text}",
  "copySummary.avgWages.statutoryLeave": "- 法定年假：{text}",
  "copySummary.warnings.none": "- 無",
  "copySummary.deadlineReminder":
    "- 付款期限提示：請獨立核實適用的法定離職付款期限（一般為終止合約後 7 日內，惟受法定例外規限）。",
  "copySummary.referenceDisclaimer":
    "- 僅供參考免責聲明：本系統僅供學習及作品集示範用途，並非法律意見、實發淨額或正式薪酬發放批准。請獨立核實所有法定權益、僱傭合約條款、強積金、扣減項目及清稅責任。",
  "clipboard.noEligibleResult":
    "無法複製摘要：目前沒有合資格的計算結果。",
  "clipboard.staleInvalidated":
    "無法複製摘要：計算結果已過時，請先重新計算。",
  "clipboard.inProgress":
    "正在複製薪酬摘要… 表單操作已暫時鎖定。",
  "clipboard.copied": "已將薪酬摘要複製至剪貼簿。",
  "clipboard.timeout":
    "剪貼簿請求已逾時，表單操作已恢復。請於下方手動複製（瀏覽器已啟動的剪貼簿寫入無法中途撤回）。",
  "clipboard.permissionDenied":
    "剪貼簿權限被拒。請於下方文字方塊手動複製摘要。",
  "clipboard.failed":
    "剪貼簿複製失敗。請於下方文字方塊手動複製摘要。",
  "clipboard.unavailable":
    "此瀏覽器不支援 Clipboard API。請於下方文字方塊選取並手動複製摘要。",
});
