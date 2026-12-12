# 公會泛用價值交換架構（草案，未部署）
基底：2aa3ca1。保留現有 Google/Supabase OAuth、guild_needs、guild_services、guild_need_replies、guild_inquiries、reviews、NodeBB、GitHub 會員展示；不建立第二套會員或聊天。
## 統一領域模型
- Listing 是公開刊登，方向由作者 offered/requested 兩組交換項決定；單邊空即贈與或免費需求。每組可混合 task、digital_asset、physical_item、money(TWD)。交易方法 negotiable/fixed/auction 正交；拍賣草稿不等於競價服務。
- Offer 是特定刊登版本的雙方完整條件，accept 必須固定版本及雙方同意，不允許作者事後改價。初期適配現有回覆/詢價，不把 accepted reply 當成正式契約。
- Agreement/Delivery/Acceptance：雙方角色、期限、授權種類、成果版本、異議與取消、事件收據。未來資料庫交易內做狀態轉移及重複請求防護；付款、實體運送、R2 檔案與 DB 不屬同一原子交易，使用可重試且可核對的補償流程。
- Asset: 公開程式先引用 GitHub repository + commit SHA 或 release；另保存取得時的 license hint、來源。GitHub 公開不等於能轉售或聲稱所有權。未驗證授權不允許自動釋出。私有檔案未來用 R2 private bucket、隔離掃描、內容雜湊、版本、權限與短期下載連結；只在伺服器核對雙方驗收後以 DB transaction 授予雙方下載權，不能承諾撤回已下載的副本。共同整合必須檢查授權相容性與雙方授權。
- Agent 使用 OAuth 代表會員；公開只讀，寫入權限逐項授予、不可用提示詞當安全控制。尚未有強制逐筆同意的 server-side gate，現有工具的確認文字不是防護，正式擴充必須補齊。
- 二手物品需真實照片、狀況、交付方式、禁止品與爭議規則；拍賣需伺服器時間、原子出價、不可競標自己物件、結束鎖及反作弊，尚未做。
- 金錢僅標示 TWD，平台外協議；不啟用 G 幣、加密貨幣錢包、代收、託管或自動付款。
## 重用與切換
- GitHub public REST API：現有作品展示保留；本輪新增可核對 commit 的唯讀 reference adapter；未引入 GitHub App 私有權限。將來 GitHub App 授權分離於 Google identity，按 repository 與操作授權，Issues/PR/Releases 使用官方 API。
- Cloudflare Workers Static Assets：搬網站與薄 API 轉接，Supabase 保留權威資料；/mcp 對既有公開 MCP 上游，member MCP 保留原 OAuth issuer/resource，不任意代理改寫安全 metadata。cf 尚未部署；Vercel 正式站不改。
- Sharetribe example-processes 參考雙向與狀態機；舊 Go 版本不再積極維護，不移植。無必要新增通用電商引擎或自行開發區塊鏈。
## 本輪可執行範圍
packages/exchange/draft.mjs 是草稿合約驗證；packages/exchange/github.mjs 是唯讀 GitHub 查核；api/github-asset.js 是既有 API 框架的轉接（未部署）。尚無新資料庫表、刊登 UI、雙向履約、資產保管或拍賣執行；不得把草案能力宣稱為 live MCP。
下一步：以同一種既有需求與回覆實際跑兩會員互惠任務，確認資料缺口後再增加 versioned offers / agreements、RLS 和測試；先部署 CF 隔離預覽。
