import works from '../content/guild-works.html?raw';
import about from '../content/guild-about.html?raw';
import {useEffect} from 'react';
// Only reviewed, checked-in editorial HTML; not remote or member content.
export default function GuildLibrary({mode}:{mode:'works'|'about'}){
 useEffect(()=>{const id=location.hash.slice(1);if(id)document.getElementById(id)?.scrollIntoView({block:'start'})},[]);
 return <main className="guild-document">
 {mode==='works'&&<><h1>作品與技能</h1><p>保留原本的實戰技能書、開源作品與操作方法。</p></>}
 <div className="guild-library-content" dangerouslySetInnerHTML={{__html:mode==='works'?works:about}}/>
 </main>
}
