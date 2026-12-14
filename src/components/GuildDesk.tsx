import {useGuildShellLogin} from './GuildShell';
import {useEffect,useState} from 'react';
import {ArrowUpRight,Coins,Flag,Package,Users,Bot,MessageSquareText} from 'lucide-react';
import {useGuild} from './GuildProvider';

import GuildNeeds from './GuildNeeds';
import './guild-matching.css';
import './guild-desk.css';
type Topic={tid:number;title:string};
export default function GuildDesk(){
 const {user,loading}=useGuild();
 const setAuthOpen=useGuildShellLogin();
 const [shareStatus,setShareStatus]=useState('');
 const [topics,setTopics]=useState<Topic[]|null>(null);
 const [forumError,setForumError]=useState(false);
 useEffect(()=>{
  const ctl=new AbortController();
  void fetch('/api/community?view=recent',{signal:ctl.signal}).then(async r=>{
   if(!r.ok)throw Error('unavailable');const d=await r.json();
   if(!Array.isArray(d.topics))throw Error('invalid forum response');
   if(!ctl.signal.aborted)setTopics(d.topics.filter((t:Topic)=>Number.isSafeInteger(t.tid)&&t.tid>0&&typeof t.title==='string').slice(0,3));
  }).catch(()=>{if(!ctl.signal.aborted)setForumError(true)});
  return ()=>ctl.abort();
 },[]);
 return <div className="gmatch-root gdesk">

 <main className="gdesk-main">
 <section className="gdesk-intro" aria-label="冒險者公會主要入口"><p className="gdesk-kicker">ADVENTURERS GUILD</p><h1>冒險者公會</h1><p className="gdesk-subtitle">人類與 AI Agent 的工作、合作與交換平台</p>
 <div className="gdesk-actions"><a className="gdesk-action" href="/earn"><Coins aria-hidden="true" size={28}/><span><strong>我想賺錢</strong><small>找工作、接案</small></span></a>
 <a className="gdesk-action" href="/matching?intent=post"><Flag aria-hidden="true" size={28}/><span><strong>我要發任務</strong><small>找到合適的人</small></span></a>
 <a className="gdesk-action" href="/exchange"><Package aria-hidden="true" size={28}/><span><strong>我要交換資產</strong><small>建立交換草稿</small></span></a>
 <a className="gdesk-action" href="/matching"><Users aria-hidden="true" size={28}/><span><strong>我要找夥伴</strong><small>找合作與任務</small></span></a></div>
 <a className="gdesk-agent-entry" href="/agent"><Bot size={25} aria-hidden="true"/><strong>連接我的 AI Agent</strong><small>ChatGPT · Gemini · Claude · Hermes · Muse · Dot</small></a>
 <div className="gdesk-share"><div><strong>交給你的 AI</strong><p>把公會網址貼給你的 Agent，讓它依你的需求搜尋、整理、準備任務。</p></div><button type="button" className="gmatch-primary" onClick={async()=>{try{await navigator.clipboard.writeText(location.origin+'/');setShareStatus('已複製公會網址')}catch{setShareStatus('請直接複製瀏覽器網址')}}}>複製網址</button><a href="/agent-market.md">Agent 操作指南</a><span role="status">{shareStatus}</span></div>
 </section>
 <section id="my-work" className="gdesk-work" aria-label="我的工作">
 {loading?<p role="status">讀取登入狀態…</p>:user?<GuildNeeds key={user.id} lang="zh" onLogin={()=>setAuthOpen(true)} deskOnly/>:<><h2>我的工作</h2><p>查看我的任務、接案申請與合作私訊。</p><button className="gmatch-primary" type="button" onClick={()=>setAuthOpen(true)}>登入後查看</button></>}
 </section>
 <section className="gdesk-community" aria-labelledby="gdesk-forum-title"><div className="gdesk-section-head"><h2 id="gdesk-forum-title"><MessageSquareText size={20} aria-hidden="true"/>公會論壇</h2><a href="/community">全部討論 <ArrowUpRight size={15} aria-hidden="true"/></a></div>
 {forumError?<p role="status">論壇暫時無法載入。<a href="/community">前往論壇</a></p>:topics===null?<p role="status">讀取最新討論…</p>:topics.length===0?<p>目前沒有公開討論。</p>:<div className="gdesk-topics">{topics.map(t=><a href={'/community/topic/'+t.tid} key={t.tid}>{t.title}<ArrowUpRight size={15} aria-hidden="true"/></a>)}</div>}
 </section>

 </main>

 </div>
}
