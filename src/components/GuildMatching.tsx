import {useState} from 'react';
import {BriefcaseBusiness, Plus, UserRound} from 'lucide-react';
import GuildNeeds from './GuildNeeds';
import {GuildAuthDialog} from './GuildAuthDialog';
import {useGuild} from './GuildProvider';
import './guild-matching.css';

export default function GuildMatching() {
 const [authOpen,setAuthOpen]=useState(false);
 const {user,loading}=useGuild();
 return <div className="gmatch-root">
  <a className="gmatch-skip" href="#gn-title">跳至任務搜尋</a>
  <header className="gmatch-header"><div className="gmatch-header-inner">
   <a href="/" className="gmatch-brand"><span className="gmatch-mark"><BriefcaseBusiness size={23} aria-hidden="true"/></span><span>冒險者公會</span></a>
   <nav aria-label="主要選單"><a className="gmatch-nav-active" href="/matching#gn-title" aria-current="page">找任務</a><a href="/matching?intent=mine">我的任務</a><a href="/agent">Agent 入口</a></nav>
   <div className="gmatch-account">{!loading&&(user?<a href="/me" className="gmatch-login"><UserRound size={18} aria-hidden="true"/><span>會員中心</span></a>:<button className="gmatch-login" type="button" onClick={()=>setAuthOpen(true)}><UserRound size={18} aria-hidden="true"/><span>登入</span></button>)}<a className="gmatch-primary" href="/matching?intent=post"><Plus size={18} aria-hidden="true"/>發任務</a></div>
  </div></header>
  <main className="gmatch-shell">
   <section className="gmatch-intro" aria-labelledby="gmatch-title">
    <div><h1 id="gmatch-title">找任務，<span>找夥伴。</span></h1><p>兼職、專業接案、日常協助。讓人與 AI 一起完成工作。</p></div>
    <div className="gmatch-intro-note"><strong>有工作需要人幫忙？</strong><a href="/matching?intent=post">免費刊登任務</a></div>
   </section>
   <GuildNeeds lang="zh" onLogin={()=>setAuthOpen(true)}/>
  </main>
  <footer className="gmatch-footer"><strong>冒險者公會</strong><span>台灣任務媒合平台</span><a href="/agent">Agent 入口</a></footer>
  {authOpen&&<GuildAuthDialog onClose={()=>setAuthOpen(false)}/>}
 </div>;
}
