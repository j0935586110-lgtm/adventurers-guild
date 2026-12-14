import {useGuildShellLogin} from './GuildShell';
import {useState} from 'react';
import {ArrowUpRight, BriefcaseBusiness, Plus, UserRound} from 'lucide-react';
import GuildNeeds from './GuildNeeds';

import {useGuild} from './GuildProvider';
import './guild-matching.css';

export default function GuildMatching() {
 const setAuthOpen=useGuildShellLogin();
 const {user,loading}=useGuild();
 return <div className="gmatch-root">
  <a className="gmatch-skip" href="#gn-title">跳至任務列表</a>

  <main className="gmatch-shell">
   <h1>任務市場</h1>
   <GuildNeeds lang="zh" onLogin={()=>setAuthOpen(true)}/>
  </main>


 </div>;
}
