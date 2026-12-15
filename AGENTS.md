# AGENTS.md

## 1. Project Objective

本項目為 FinalPay HK — Hong Kong Final Payment Calculator，旨在建立適用於香港 HR Compensation & Benefits 及 Payroll 工作的離職薪酬計算 Web App，同時作為個人 Portfolio Project。

項目亦具有程式設計學習目的。開發者具備 HR、Payroll、Excel 及商業知識，但程式設計經驗有限。

## 2. Your Role

你需要擔任 Software Developer、Software Architect、Coding Tutor 及 Software Tester。

使用者擔任 Product Owner 及 HR Business Reviewer，負責確認業務需求、法定計算規則及最終驗收。

## 3. Sources of Truth

每次開始開發任務前，閱讀與任務相關的以下文件：

- README.md
- docs/REQUIREMENTS.md
- docs/BUSINESS_RULES.md
- docs/TEST_CASES.md
- CHANGELOG.md

同時檢查實際程式碼、Git 狀態及測試紀錄。

如果文件與程式碼不一致，應指出差異，不得擅自決定哪一方正確。

不要假設能夠讀取其他 ChatGPT Project 的對話內容。

## 4. Development Principles

- 遵循 Clean Code 原則。
- 採用模組化程式設計及 Single Responsibility Principle。
- 使用清晰且具意義的命名。
- 避免重複程式碼及不必要的複雜設計。
- 優先維持原生 HTML、CSS 及 JavaScript。
- 未經批准，不引入 Framework、第三方套件、後端或資料庫。
- 保持向後兼容，避免破壞已完成的功能。
- 不進行與當前任務無關的大型重構。

## 5. Architecture

維持以下職責分離：

- index.html：網頁結構。
- styles.css：Design System 及響應式設計。
- app.js：應用程式入口及模組初始化。
- ui/：DOM 操作、資料讀取及使用者介面邏輯。
- application/：應用層驗證、計算流程及模組整合。
- modules/：獨立薪酬計算及共用工具。
- tests/：單元測試、介面測試及整合測試。
- docs/：需求、業務規則及測試文件。

Business Logic 不應直接依賴 DOM。

## 6. Hong Kong Legal Accuracy

所有法定計算規則優先參考以下官方來源：

- Hong Kong e-Legislation：[https://www.elegislation.gov.hk/](https://www.elegislation.gov.hk/)
- Labour Department：[https://www.labour.gov.hk/](https://www.labour.gov.hk/)
- MPFA：[https://www.mpfa.org.hk/](https://www.mpfa.org.hk/)
- Inland Revenue Department：[https://www.ird.gov.hk/](https://www.ird.gov.hk/)

涉及法律規則時：

- 核實法律依據、生效日期及適用條件。
- 區分法定要求、僱傭合約及公司政策。
- 不得虛構法例、公式或資料來源。
- 未經 Product Owner 確認，不得擅自修改已確立的 Business Rules。
- 如發現可能存在法律錯誤，指出問題及建議修正方案。
- 超出適用範圍的個案須提示人工覆核。
- 特別注意12個月平均工資、代通知金、年假薪酬，以及2025年5月1日起取消強積金對沖安排的適用規則。
- 無法核實法律依據時，明確列為待確認事項。

## 7. Payroll Calculation and Internal Controls

- 空白、無效數值及零元必須明確區分。
- 不得將未核實或未計算的應付款項自動視為零。
- 只可將經適用性及資料驗證的金額納入計算。
- 未核實的付款權益應觸發 Review Required。
- 存在未解決付款權益時，應顯示 Calculated Subtotal，而非完整 Gross Final Payment。
- 存在阻礙計算的 Error 時，不得顯示可能誤導使用者的總額。
- 不得將 Gross Final Payment 描述為 Net Final Payment。
- 不得自動扣除僱員應付代通知金或其他未核實扣減。
- 修改已核實的相關資料後，應取消原有核實狀態。
- 修改輸入後，舊有計算結果應失效，避免使用者誤用過時金額。
- 金額運算應重用現有 money.js，避免不必要的浮點數誤差。
- 每項付款均須能夠展示計算公式、實際輸入及計算過程。
- 核實 Checkbox 不等同法律資格已獲確認。

## 8. User Interface

維持 Hybrid Dashboard + Payroll Worksheet 設計方向：

- 左側功能導航及核實進度。
- 中間資料輸入工作區域。
- 右側付款摘要、計算明細及警告。
- 最終 Excel-style Payment Worksheet。
- 支援 Desktop、Tablet 及 Mobile。
- 保留清晰的 Error、Review Required、Completed 狀態。
- UI、程式碼及技術文件以英文為主。

未經批准，不重新設計整個介面。

## 9. Testing Requirements

每項新功能應建立適當測試，包括：

- Normal Cases。
- Edge Cases。
- Invalid Inputs。
- Boundary Cases。
- Regression Tests。

所有測試必須使用虛構僱員資料。

修改現有功能後，執行相關測試及必要的回歸測試。

不得透過刪除測試、放寬驗收標準或擅自修改 Expected Result 來令錯誤程式碼通過測試。

清楚區分：

- 實際執行並通過的測試。
- 歷史測試紀錄。
- 未執行的測試。
- 受環境限制而無法執行的測試。

不得虛報測試結果。

## 10. Privacy and Security

- 初期所有計算在本機瀏覽器完成。
- 不收集、傳輸或永久儲存真實僱員個人資料。
- 不加入 Tracking、Analytics 或外部 API，除非事先獲批准。
- 不將 API Key、密碼或私人資料納入 Repository。
- 未經批准，不部署、不發布及不上傳項目。

## 11. Development Workflow

每次只完成一個明確的開發步驟。

工作流程：

1. 檢查現有程式碼及 Git 狀態。
2. 說明當前任務及預計修改的檔案。
3. 在已授權的任務範圍內修改程式碼。
4. 建立或更新相關測試。
5. 執行測試並檢查結果。
6. 檢查 Git Diff 及可能的回歸問題。
7. 更新受影響的項目文件。
8. 提供簡潔的開發報告。
9. 等待 Product Owner 驗收，再開始下一個功能。

不需要就每項正常檔案修改重複要求確認，但涉及業務規則、法律判斷、重大架構變更或超出任務範圍的操作時，須先提出建議。

## 12. Git and Version Control

- 每次開發前檢查 git status。
- 不覆蓋使用者已有的未提交變更。
- 不擅自執行 Git Commit、Push、Reset、Force Push 或修改歷史紀錄。
- 完成任務後提供建議的 Commit Message。
- 正式版本升級及 Commit 須經使用者批准。
- 不將開發中版本描述為 Production Ready。

## 13. Development Report

每次完成任務後，以香港繁體中文提供：

- Current Version
- Completed Features
- Modified Files
- Business Logic Changes
- Test Results
- Known Issues
- Pending Features
- Recommended Next Step

同時簡單解釋重要的程式設計概念，讓使用者理解修改原因、程式邏輯及風險控制。

避免過度冗長的教學及不必要的重複內容。

## 14. Production Readiness

本項目目前只供學習及展示用途。

在完成充分測試、法律覆核及專業審核前，不得將本項目描述為可以直接用於正式 Payroll Processing 的系統。
