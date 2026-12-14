import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {BriefcaseBusiness,Plus,ChevronDown} from 'lucide-react';
import {useGuild} from './GuildProvider';
import {GuildAuthDialog} from './GuildAuthDialog';
import './guild-workspace-theme.css';
import './guild-shell.css';

const LoginContext=createContext<(open:boolean)=>void>(()=>{});
export const useGuildShellLogin=()=>useContext(LoginContext);
export default function GuildShell({children,section}:{children:ReactNode;section:string}){
 const {user,loading,signOut}=useGuild();
 const [authOpen,setAuthOpen]=useState(()=>new URLSearchParams(location.search).get('auth')==='1');
 const [moreOpen,setMoreOpen]=useState(false);
 useEffect(()=>{if(user)setAuthOpen(false)},[user?.id]);
 const links=[{key:'home',href:'/',label:'工作台'},{key:'market',href:'/matching',label:'找任務'},{key:'community',href:'/community',label:'論壇'}];
 return <LoginContext.Provider value={setAuthOpen}><div className="guild-app">
  <a className="guild-skip" href="#guild-content">跳至內容</a>
  <header className="guild-shell-header"><div className="guild-shell-bar">
   <a className="guild-shell-brand" href="/" aria-label="冒險者公會首頁"><BriefcaseBusiness size={22} aria-hidden="true"/><span>冒險者公會</span></a>
   <nav className="guild-shell-nav" aria-label="主要導覽">
    {links.map(x=><a key={x.key} href={x.href} aria-current={section===x.key?'page':undefined}>{x.label}</a>)}
    <div className="guild-more"><button type="button" aria-expanded={moreOpen} aria-controls="guild-more-menu" onClick={()=>setMoreOpen(!moreOpen)}>更多 <ChevronDown size={15} aria-hidden="true"/></button>
     {moreOpen&&<div id="guild-more-menu" className="guild-more-menu"><a href="/services">服務與合作</a><a href="/exchange">交換與買賣草稿</a><a href="/earn">工作機會與服務上架</a><a href="/import">免費搬家</a><a href="/agent">連接我的 AI</a><a href="/works">作品與技能</a><a href="/about">關於公會</a><a href="/me">帳號設定</a>{user&&<button type="button" onClick={()=>{setMoreOpen(false);void signOut()}}>登出</button>}</div>}
    </div>
   </nav>
   <div className="guild-shell-account">{!loading&&(user?<a className="guild-shell-account-link" href="/me">帳號</a>:<button type="button" className="guild-shell-account-link" onClick={()=>setAuthOpen(true)}>登入</button>)}<a className="guild-shell-primary" href="/matching?intent=post"><Plus size={17} aria-hidden="true"/>發任務</a></div>
  </div></header>
  <div id="guild-content" className="guild-shell-content">{children}</div>
  <footer className="guild-shell-footer"><span>冒險者公會 · 台灣</span><a href="/about">關於</a><a href="/agent">Agent</a><a href="/works">技能與作品</a></footer>
  {authOpen&&<GuildAuthDialog onClose={()=>setAuthOpen(false)}/>}
 </div></LoginContext.Provider>
}
