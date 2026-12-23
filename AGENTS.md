# AGENTS.md — Gugugaga 專案開發規範

本專案為**四象限任務管理 App（艾森豪矩陣）**，採用 Vite + React + TypeScript + Tailwind CSS + Vitest 建置。所有協助開發的 Agent 與貢獻者皆須遵守以下架構邊界與驗證標準。

## 驗證指令（交付前必跑全綠）

- Lint：`npm run lint`
- Typecheck：`npm run typecheck`
- Unit & Component Tests：`npm test`
- Production Build：`npm run build`

## 架構與目錄邊界

- `src/domain/`：**純 TypeScript 業務邏輯層**。嚴禁 import `react`、`react-dom` 或直接存取 `window` / `localStorage`。所有日期比較、排序、篩選、統計與範例資料邏輯皆須放在此層並維持純函式特性。
- `src/storage/`：**持久化適配層**。集中管理 `localStorage` 讀寫與資料版本（`version`），必須妥善處理損毀 JSON 或無效欄位，不可因儲存資料異常造成畫面白屏。
- `src/hooks/`：**狀態與互動控制層**。封裝任務狀態機、Undo 復原堆疊與主題切換。
- `src/components/`：**UI 元件層**。保持高無障礙標準（語意標籤、鍵盤可操作、清晰焦點狀態），介面文字以繁體中文為主。

## 編碼與防呆規範

- 嚴格開啟 TypeScript `strict` 與 `noUncheckedIndexedAccess`，避免使用 `any`。
- **日期處理**：任務到期日（`dueDate`）一律以本地日曆字串 `YYYY-MM-DD` 儲存與比較，禁止直接用 UTC ISO timestamp 計算「是否逾期」，避免跨時區差一天 Bug。
- **首次初始化**：透過 `initialized` 旗標區分「首次進入（載入範例）」與「使用者主動清空所有任務」，清空後重新整理不可自動復原範例。
- **資料結構變更**：修改 `PersistedBoardState` Schema 或既有 storage key 前，必須先與專案負責人確認並考量向下相容。
- **機密管理**：不可將任何 API Key、Token 或密碼寫入程式碼、`.agents/environment.json` 或設定檔中。

## 交付標準（Done Criteria）

1. **小步交付（Small PRs）**：每支 PR 僅聚焦單一清楚目標，切獨立 feature branch 並開 PR 至 `main`，待 Review 後合併。
2. **測試護欄先行**：新增任何 domain 邏輯、storage 行為或修 Bug，必須同步補上對應 Vitest 單元測試。
3. **自我驗證**：提交與開 PR 前，必須確認 `lint`、`typecheck`、`test`、`build` 全部通過；若涉及 UI 變更，需啟動開發伺服器透過瀏覽器實際驗證互動流程、畫面版面與零 Console Error。
