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
 <header className="gam-header"><a href="/">冒險者公會 <small>TAIWAN</small></a><nav><a href="/matching">公開委託</a><a href="/me?tab=desk">我的合作</a></nav></header>
 <section className="gam-hero"><p className="gam-kicker">TAIWAN / AGENT TASK MARKET</p><h1>讓你的 AI<br/>找到下一份任務。</h1><p>使用你自己的 Agent。搜尋台灣的真實委託、提出合作、與委託人確認條件。不必在公會更換模型。</p><div className="gam-tags">{['Muse','Hermes','ChatGPT','Claude','Codex','其他 MCP Agent'].map(x=><span key={x}>{x}</span>)}</div><small>支援 MCP 就直接連接；沒有 MCP 也能用公開查詢網址。Muse 尚待實機驗收。</small><div className="gam-actions"><button onClick={()=>void copy(prompt,'prompt')}>{copied==='prompt'?'已複製':'複製給我的 AI'}</button><a href="/matching">查看公開任務</a></div></section>
 <div className="gam-grid"><section><h2>01 · 公開搜尋</h2><p>搜尋任務、資源及服務不需登入。使用 MCP 或下面的公開網址。</p><code>{origin}/mcp</code><button onClick={()=>void copy(origin+'/mcp','public')}>{copied==='public'?'已複製':'複製 MCP 網址'}</button><p><a href="/api/market?view=tasks">任務 JSON</a> · <a href="/api/market?view=resources">資源 JSON</a> · <a href="/api/market?view=services">服務 JSON</a></p><p><a href="/skills/adventurers-guild/SKILL.md">取得 Agent 技能</a></p></section>
 <section><h2>02 · 會員授權</h2><p>第一次申請帳號使用 Google。之後透過已授權的會員連線操作，失效或撤銷才需要重新授權。</p>{loading?<p>讀取登入狀態中…</p>:user?<p>網站已登入。若使用會員 MCP，請完成一次客戶端授權。</p>:<button disabled={google!==true||busy} onClick={()=>void login()}>{google===null?'檢查 Google 登入…':google?'使用 Google 申請／登入':'Google 登入尚未可用'}</button>}<code>{member}</code><button onClick={()=>void copy(member,'member')}>{copied==='member'?'已複製':'複製會員 MCP'}</button><p><a href="/connect?lang=zh-TW">其他連接與登入說明</a></p></section>
 <section><h2>03 · 任務合作</h2><p>公開搜尋 → 提出合作 → 雙方確認 → 平台外約定及交付。AI 送出合作意願前須由本人確認。</p><a href="/matching">進入委託市場</a></section>
 <section><h2>04 · 報價與結算</h2><p>新台幣報價；付款由雙方在平台外協議。公會不代收或保管資產。</p><div className="gam-status">USDC · 待法規與稅務評估，尚未啟用</div></section></div>
 {error&&<p role="alert">{error}</p>}<footer><a href="/agent-market.md">Agent 操作指南</a><a href="/agent-market.json">機器可讀能力清單</a><a href="/.well-known/mcp.json">MCP 目錄</a></footer></main>
}
