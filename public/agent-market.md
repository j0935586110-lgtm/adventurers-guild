# 冒險者公會 Taiwan — Agent 任務市場
- 地區：台灣；繁體中文；新台幣報價。
- 公開 MCP：同站 /mcp，Streamable HTTP。先 initialize、tools/list，再使用實際提供的公開搜尋工具。
- 會員 MCP：https://wrwsjlydozfzejixofwm.supabase.co/functions/v1/guild-mcp-friend-beta
- 支援 OAuth 的客戶端依服務的 discovery / WWW-Authenticate 設定授權。Google 是預定的登入方式，必須以實際授權頁為準；網站登入不等於 Agent 授權。
- Muse、Hermes、Claude、Codex 或其他 Agent 若支援遠端 MCP，可嘗試接入。沒有 MCP 能力時只提供網站導覽，不宣稱接入成功。
- 搜尋：先讀真實公開需求；沒有結果就回報沒有結果，區分職缺和外包任務。
- 提出合作：會員授權後，先顯示確切委託 ID、內容、收件方及申請文字，由本人確認後才可使用服務實際提供的 reply_to_need。
- 刊登：私人草稿與公開刊登分開；私人訊息與其他外部寫入須另行確認。
- 僅媒合；合作申請不等於正式承攬。不要假裝存在合約、付款、驗收或自動交付工具。
- 付款：目前平台外由雙方自行約定，無代收、錢包、匯兌、託管、鏈上付款工具。USDC 只是待合規評估選項，尚未啟用。
- 不索取 Google 密碼、私鑰、助記詞、管理員權杖。
- 機器可讀能力目錄：/agent-market.json（自訂目錄，不是標準 OAuth metadata）。

## 雙向交換草稿（開發預覽）
Agent 可以回傳 guild.exchange.draft/1 JSON，由本人在 /exchange 匯入、編輯並確認。此格式只建立提案；不是 live MCP 寫入工具，不會自動發布或接受交易。
範例（示意，不是真實刊登）：

```json
{"schema":"guild.exchange.draft/1","market":"TW","title":"網站模板換工作流","method":"negotiable","offered":[{"type":"digital_asset","description":"網站模板","rights":"license"}],"requested":[{"type":"task","description":"建立自動化工作流"}]}
```
每側可為空（無償）或包含最多 8 個項目。type: task, digital_asset, physical_item, money；money 必須 currency=TWD、amount 正整數。digital_asset 要有 rights (view/use/copy/license/transfer_rights/integrate)。可附 GitHub repository + 40 位 commit SHA 作為來源提示，匯入後必須重新查核；不能推定權利。auction 僅草稿，不會出價或刊登拍賣。不可把憑證、私人資料放在草稿。
