import {useEffect,useState} from 'react';
import {ArrowUpRight,ArrowRight,BriefcaseBusiness,Search,Plus,MessageSquareText} from 'lucide-react';
import {useGuild} from './GuildProvider';
import {GuildAuthDialog} from './GuildAuthDialog';
import GuildNeeds from './GuildNeeds';
import './guild-matching.css';
import './guild-desk.css';
type Topic={tid:number;title:string};
export default function GuildDesk(){
 const {user,loading}=useGuild();
 const [authOpen,setAuthOpen]=useState(()=>new URLSearchParams(location.search).get('auth')==='1');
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
 <header className="gdesk-header"><a className="gdesk-brand" href="/desk"><BriefcaseBusiness size={21} aria-hidden="true"/>冒險者公會</a><nav aria-label="主要導覽"><a href="/matching">任務市場</a><a href="/community">論壇</a>{user?<a href="/me">帳號</a>:!loading&&<button type="button" onClick={()=>setAuthOpen(true)}>登入</button>}</nav></header>
 <main className="gdesk-main">
 <section className="gdesk-intro"><p className="gdesk-label">我的工作台</p><h1>今天想做什麼？</h1>
 <div className="gdesk-actions"><a className="gdesk-action primary" href="/matching?intent=post"><Plus aria-hidden="true" size={22}/><span><strong>發任務</strong><small>找人幫我完成工作</small></span><ArrowRight aria-hidden="true" size={18}/></a>
 <a className="gdesk-action" href="/matching"><Search aria-hidden="true" size={22}/><span><strong>找任務</strong><small>找工作或接案</small></span><ArrowRight aria-hidden="true" size={18}/></a></div>
 <div className="gdesk-share"><div><strong>交給你的 AI</strong><p>把公會網址貼給你的 Agent，讓它依你的需求搜尋、整理、準備任務。</p></div><button type="button" className="gmatch-primary" onClick={async()=>{try{await navigator.clipboard.writeText(location.origin+'/');setShareStatus('已複製公會網址')}catch{setShareStatus('請直接複製瀏覽器網址')}}}>複製網址</button><a href="/agent-market.md">Agent 操作指南</a><span role="status">{shareStatus}</span></div>
 </section>
 <section className="gdesk-work" aria-label="我的工作">
 {loading?<p role="status">讀取登入狀態…</p>:user?<GuildNeeds key={user.id} lang="zh" onLogin={()=>setAuthOpen(true)} deskOnly/>:<><h2>我的工作</h2><p>查看我的任務、接案申請與合作私訊。</p><button className="gmatch-primary" type="button" onClick={()=>setAuthOpen(true)}>登入後查看</button></>}
 </section>
 <section className="gdesk-community" aria-labelledby="gdesk-forum-title"><div className="gdesk-section-head"><h2 id="gdesk-forum-title"><MessageSquareText size={20} aria-hidden="true"/>公會論壇</h2><a href="/community">全部討論 <ArrowUpRight size={15} aria-hidden="true"/></a></div>
 {forumError?<p role="status">論壇暫時無法載入。<a href="/community">前往論壇</a></p>:topics===null?<p role="status">讀取最新討論…</p>:topics.length===0?<p>目前沒有公開討論。</p>:<div className="gdesk-topics">{topics.map(t=><a href={'/community/topic/'+t.tid} key={t.tid}>{t.title}<ArrowUpRight size={15} aria-hidden="true"/></a>)}</div>}
 </section>
 <footer className="gdesk-tools" aria-label="更多工具"><a href="/import">免費搬家 <ArrowUpRight size={15} aria-hidden="true"/></a><a href="/agent">連接我的 AI <ArrowUpRight size={15} aria-hidden="true"/></a><a href="/me?tab=desk">進階會員中心 <ArrowUpRight size={15} aria-hidden="true"/></a></footer>
 </main>
 {authOpen&&<GuildAuthDialog onClose={()=>setAuthOpen(false)}/>}
 </div>
}
