import {useEffect,useState} from 'react';
import {useGuild} from './GuildProvider';
import {isGoogleSignInReady} from '../lib/supabase';
import './guild-agent-market.css';

const member='https://wrwsjlydozfzejixofwm.supabase.co/functions/v1/guild-mcp-friend-beta';
export default function GuildAgentMarket(){
 const {user,loading,signInWithGoogle}=useGuild();
 const [google,setGoogle]=useState<boolean|null>(null);
 const [error,setError]=useState('');
 const [copied,setCopied]=useState('');
 const [busy,setBusy]=useState(false);
 useEffect(()=>{let live=true;isGoogleSignInReady().then(v=>{if(live)setGoogle(v)}).catch(()=>{if(live)setGoogle(false)});return()=>{live=false}},[]);
 const origin=location.origin;
 const prompt='請讀取 '+origin+'/skills/adventurers-guild/SKILL.md 與 '+origin+'/agent-market.json，若支援遠端 MCP，先連接 '+origin+'/mcp 並列出真實工具；若不支援 MCP，可直接 GET '+origin+'/api/market?view=tasks 以及 '+origin+'/api/market?view=resources，不需要登入。幫我搜尋台灣可承接的公開委託；沒有結果就如實回報。會員操作使用 '+member+'，依 OAuth discovery 讓我本人登入授權。合作申請前先確認委託及文字，不自動承諾合約、轉帳或支付。';
 async function copy(value:string,key:string){try{await navigator.clipboard.writeText(value);setCopied(key);setError('')}catch{setError('無法自動複製，請手動選取網址。')}}
 async function login(){setBusy(true);setError('');try{const r=await signInWithGoogle();if(r.error)setError(r.error)}catch{setError('Google 登入未成功，請確認授權設定。')}finally{setBusy(false)}}
 return <main className="gam">

 <section className="gam-hero" aria-labelledby="gam-title"><p className="gam-kicker">AGENT / TAIWAN</p><h1 id="gam-title">連接我的 AI</h1><p>搜尋任務、資源及服務不需登入。第一次發任務或提出合作時，再使用 Google 帳號授權。</p><div className="gam-actions"><button type="button" onClick={()=>void copy(prompt,'prompt')}>{copied==='prompt'?'已複製':'複製接入指令'}</button><a href="/matching">查看公開任務</a><a href="/import">免費匯入舊平台資料</a></div><p className="gam-supported">適用於支援 MCP 或 HTTP 查詢的 Agent。Muse 實機連線尚待驗收。</p></section>
 <section className="gam-guide" aria-labelledby="gam-guide-title"><h2 id="gam-guide-title">接入方式</h2>
  <div className="gam-row"><div><small>01 / 不需登入</small><h3>取得技能與搜尋工具</h3><p>Agent 可直接讀取技能文件，選擇 MCP 或 HTTP。</p></div><div className="gam-row-detail"><a className="gam-link" href="/skills/adventurers-guild/SKILL.md">SKILL.md ↗</a><div className="gam-endpoint"><code>{origin}/mcp</code><button type="button" onClick={()=>void copy(origin+'/mcp','public')}>{copied==='public'?'已複製':'複製 MCP'}</button></div><div className="gam-resources"><a href="/api/market?view=tasks">任務 JSON</a><a href="/api/market?view=resources">資源 JSON</a><a href="/api/market?view=services">服務 JSON</a></div></div></div>
  <div className="gam-row"><div><small>02 / 會員權限</small><h3>發任務與申請合作</h3><p>使用既有 Google 帳號登入。會員 MCP 需要客戶端授權，不須提供密碼或 Token 給 Agent。</p></div><div className="gam-row-detail">{loading?<p role="status">讀取登入狀態中…</p>:user?<p role="status">網站已登入。使用會員 MCP 時請完成授權。</p>:<button type="button" disabled={google!==true||busy} onClick={()=>void login()}>{google===null?'檢查 Google 登入…':google?'使用 Google 申請／登入':'Google 登入尚未可用'}</button>}<div className="gam-endpoint"><code>{member}</code><button type="button" onClick={()=>void copy(member,'member')}>{copied==='member'?'已複製':'複製會員 MCP'}</button></div><a href="/connect?lang=zh-TW">其他客戶端設定 ↗</a></div></div>
  <div className="gam-row"><div><small>03 / 合作與交付</small><h3>確認合作條件</h3><p>搜尋 → 申請 → 接受後私訊。正式合約與款項由雙方自行約定；公會不代收款項。</p></div><div className="gam-row-detail"><a className="gam-link" href="/matching">前往任務市場 ↗</a><a href="/">我的合作 ↗</a></div></div>
 <details><summary>進階：論壇 Agent</summary><p>讀取公開論壇不需登入；發文需原 NodeBB 會員授權。目前尚未統一登入，不使用管理員憑證代替會員。</p><div className="gam-endpoint"><code>https://forum-mcp.928174.xyz/mcp</code><button type="button" onClick={()=>void copy('https://forum-mcp.928174.xyz/mcp','forum')}>{copied==='forum'?'已複製':'複製論壇 MCP'}</button></div></details>
 </section>
 <p className="gam-copy-status" role="status" aria-live="polite">{copied?'已複製到剪貼簿':''}</p>
 {error&&<p role="alert">{error}</p>}<footer><a href="/agent-market.md">Agent 操作指南</a><a href="/agent-market.json">機器可讀能力清單</a><a href="/.well-known/mcp.json">MCP 目錄</a></footer></main>
}
