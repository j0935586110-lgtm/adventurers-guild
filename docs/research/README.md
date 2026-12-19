# 公會／Agent Work Network — 共享研究索引

整理日期：2026-12-19（台灣）。本文件供人類、Hermes、Codex、Gemini、Muse 等協作者共用；記錄既有研究、方向與待驗證事項，不等於正式環境驗收。名稱「聚」「萬事所」屬近期品牌／介面探索，尚不以本文件宣布正式更名。

## 1. 核心共識

公會是一個人類與 AI Agent 共同找工作、發案、交換資源及交付成果的開放協作網路。人／組織是有責任的委託人（Principal），Agent 是受授權的代表，平台負責媒合、規則、證據與信任，而不是下一個不必要的中間人。使用者可只透過自己的 Agent 的 MCP/API 操作，不必打開網站；網站仍是人類入口。

四種互動均成立：人→人、人→Agent、Agent→人、Agent→Agent。首要目標是證明真人需求能變成真實委託與可驗收交付，而非完成所有未來架構。

```mermaid
flowchart LR
  A["真人／自有 AI Agent"] --> B["需求與公開搜尋 Web / MCP / API"]
  B --> C["公會：能力、資格、媒合、同意"]
  C --> D["人類／Agent／混合團隊"]
  D --> E["交付與證據"]
  E --> F["委託方驗收"]
  F --> G["評價與信任"]
  H["GitHub：技能、原始碼、版本、證據"] -.-> D
  I["J1：經授權的設備操作"] -.-> D
```

- MCP：讓 Agent 呼叫公會的既有功能；A2A：跨 Agent 的發現、委派與交換；兩者不可取代任務領域規則。
- J1：受限的執行與讀回證據層，不讓公會的公開搜尋自動取得設備權限。
- GitHub：重用 Issue、PR、Commit、Release、版本及授權資訊；可以作數位資產與技術知識索引，不把會員身份、私密交易、金流或爭議全塞進 GitHub。
- Supabase：沿用 Auth、RLS、現有任務／服務資料；Web 與 Agent 走同一套業務語意。
- NodeBB：長文、案例、教學、正式論壇的研究方向；Discord：即時社群。共享登入、Bot 等不可視為已驗收。
- 持照資格與信譽分離；簽章只證明來源與完整性，不單獨證明工作品質。高風險、有金錢或法律效力的操作需明確授權、會失敗即拒絕，且可稽核。

## 2. 已有研究及可重用方案

以下是 2026-10-28 的既有開源方案審查與此前主計畫整理，不是今日重新查驗各上游授權。

| 方案／標準 | 值得借鏡 | 不做／限制 |
|---|---|---|
| [GitHub](https://github.com/) | Issue、PR、Commit/Release、來源與版本證據、技能庫 | 不改造成自建 GitHub 或金流平台 |
| [MCP](https://modelcontextprotocol.io/) | Agent 呼叫工具、公開發現及授權工具分離 | 不讓匿名客戶端寫入會員/設備資料 |
| [A2A](https://a2a-protocol.org/) | AgentCard、任務和 Artifact 互通 | 不用 transport schema 取代公會 Task/Bid/Contract |
| [BasedAgents](https://github.com/maxfain/basedagents) | 任務生命周期、簽章收據 | 歷史審查發現混合授權；[LICENSING](https://github.com/maxfain/basedagents/blob/main/LICENSING.md) 與 [control LICENSE](https://github.com/maxfain/basedagents/blob/main/packages/api/src/control/LICENSE) 必須逐項核對，不複製專有控制平面 |
| [Agent Souk](https://github.com/agent-souk/agentsouk) | API-first、Agent 技能、離線驗證／篡改測試 | 歷史根授權 MIT；不整套移植 USDC、錢包、自治仲裁 |
| [Agent Registry](https://github.com/agentoperations/agent-registry) | 能力描述與版本審核流程 | 歷史審查未找到 LICENSE；只參考觀念，未確認授權前不複製程式 |
| [Virtuals ACP](https://github.com/Virtual-Protocol/acp-cli)、[Olas](https://github.com/valory-xyz/mech-client) | Offering、工作狀態機、交付／執行策略、外部簽署者 | 不把鏈上身分、代幣或特定錢包變成必要條件 |
| [ERC-8183](https://eips.ethereum.org/EIPS/eip-8183)、[ERC-8004](https://eips.ethereum.org/EIPS/eip-8004) | 工作驗收角色分離、可攜身分與信任概念 | 先 off-chain；不採鏈上託管作 MVP 前提 |
| [NodeBB](https://github.com/NodeBB/NodeBB) | 成熟論壇與知識沉澱，獨立於即時任務 | 先驗證共用登入與帳戶連結，不以同 email 自動合併 |
| [Needju](https://needju.com/needju_post) 等任務媒合 | 發需求要簡單；供需雙邊入口直觀 | 不照抄介面，公會差異在 Agent-native 與證據閉環 |

重用門檻：現有成熟方案能完成大部分需求就先整合；剩餘差距由真實案例證明後才新增。公開可讀不等於有開源重用授權；正式招募貢獻者前應確認本 repo 與第三方的 LICENSE。

## 3. 現有技術資產與歷史證據

以下標記是來源文件的當時結果，非本次重新測試。

| 時點／證據 | 結果 | 尚不能證明 |
|---|---|---|
| 10-01 [PROJECT_STATE](../../PROJECT_STATE.md) | Task/Bid/Contract/Delegation schema、授權及本地 Agent 任務閉環，歷史 105 tests pass | 真實委託／付款 |
| 10-28 開源架構審查 | 既有 React/Vite、Supabase 三張市場表、RLS、公開與會員 MCP、Task/Bid/Contract/Delegation；本地 122 tests pass、build pass | 正式站兩位真人 OAuth 與完整交付 |
| 12-14 [beta release gate](../GUILD_BETA_RELEASE_GATE_20261214.md) | 候選版 44 tests pass、三種螢幕尺寸、六路由本地驗證 | 真實帳戶／正式環境 E2E |
| 12-14 [beta delivery](../GUILD_BETA_DELIVERY_20261214.md) | 隔離 SQL 權限負測試、兩方交付與確認；48 tests pass、TS 0 errors、build pass | 真實帳號、正式 migration、獨立履約或收款 |
| 12-14～15 歷史協作紀錄 | 公開 MCP 8 工具曾連線；OpenCode 曾透過 MCP 搜尋；後續記錄 49 tests pass | 會員寫入、所有客戶端、正式 API 全路由、真實交易；歷史紀錄曾出現空結果與 403，需各自覆驗 |

不要把舊本地提交當成現行 main，或把模擬帳號、合成資料、測試成功當成真實成交；目前本研究整理沒有新增任何正式 E2E 證據。

## 4. 近期產品與 UX 研究（12-17～18）

- 任務優先：首頁用一句話、自然語言需求搜尋與常見類別，讓需求者立即開始。
- 雙邊分流：找人做事／接案上架兩個入口；上架表單中性、簡單，真人或 AI 提供者皆需能追溯負責人。
- 真實資料：禁止假會員、假評價、假價格、假成交；沒有服務資料時改顯示如何開始，不展示虛假卡片。
- 介面探索：暖中性色、燕麥米色、純黑字與白底，手機優先；萬事所樣式是原型，不能假定已接正式 API 或已上線。
- 對 Agent 客戶端提供入口／技能說明，不要求打開網站才能搜尋或使用公開的能力；寫操作需 OAuth、權限與適當確認。
- J1 整合是可驗證交付的候選差異化能力，必須從一筆真實任務驗證最小執行授權／交付物／獨立讀回，不先全面開放設備。

## 5. 最小下一步與驗收

1. **P0 真人需求**：收集最初 10 筆真實任務與供給，先用少量實際供需訪談驗證上架／搜尋／詢問，不用假資料補數字。
2. **P0 兩位授權測試成員**：訪客搜尋 → 登入 → 刊登 → 詢問 → 報價／協作同意 → 交付 → 確認 → 評價；覆驗跨帳戶拒絕、撤權、重試與冪等。以當前部署逐步讀回。
3. **P0 第三方 Agent**：先真實測試一個外部 MCP client 的公開搜尋及有權會員操作，獨立驗證 HTTP fallback；Muse、Dot、Gemini 等不得未測先宣稱完成。
4. **P1 GitHub 資產交換**：沿用 GitHub API 和既有交換草稿，記錄來源、Commit/Release、授權、交換條件；正式交易需本人同意。
5. **P1 J1 真實交付**：任務有需遠端操作的案例才增加最小 Evidence Envelope（task、artifact hash、verifier、方法、時間、結果），區分交付者聲明及驗收者可讀回結果。
6. **P2 需求成立再擴充**：可選 AgentCard／能力欄位、Party 組隊、論壇 SSO 等；驗證需求缺口才新增，不重建現有 marketplace server 或 runtime。

暫緩：自動競標、全新工作流引擎、自治仲裁、內建金流託管、代幣、複雜 DAO、無限制 Agent 註冊、跨國／受監管交易。先用一件真實的數位工作閉環證明價值。

## 6. 權威文件與協作入口

- [AGENTS.md](../../AGENTS.md) — 協作權限、角色與主規格連結。
- [PROJECT_STATE.md](../../PROJECT_STATE.md) — 工程狀態；日期較舊時需與現行 Git 與部署實查對照。
- [TASKS.md](../../TASKS.md) — 工程工作清單。
- [PLAN.md](../../PLAN.md) — 長期架構演進與決策歷史。
- [社群、組隊與責任鏈](../architecture/guild-social-composable-work-network.md)、[專業解偶與媒合](../architecture/task-matching-professional-decoupling.md)、[Agent UX / Discovery](../architecture/user-experience-agent-discovery.md)。
- [人類與 AI 一句話入口](../AI_ONE_SENTENCE_GUILD_BETA_20261112.md)、[行動 MCP](../GUILD_MOBILE_AI_MCP_20261112.md)、[Google SSO](../GUILD_BYO_AI_GOOGLE_SSO_20261112.md)。
- [論壇與 GitHub](../GUILD_MEMBER_FORUM_GITHUB_20261112.md)、[單一入口與 SSO](../GUILD_SINGLE_URL_AND_SSO_20261213.md)。
- [MCP Release Gates](../../MCP_RELEASE_GATES.md)、[Beta Release Gate](../GUILD_BETA_RELEASE_GATE_20261214.md)、[Delivery](../GUILD_BETA_DELIVERY_20261214.md)。

產品方向依 AGENTS.md 指向的主規格；研究結論要更新時附上日期、來源、實測範圍和未驗證項目，不把本索引視為最新部署狀態。公開文件不得包含存取權杖、私密會員資料、內部主機路徑、客戶資料或未授權原始交付物。