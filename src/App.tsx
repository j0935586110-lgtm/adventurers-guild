import {GuildProvider} from './components/GuildProvider';
import GuildShell from './components/GuildShell';
import GuildDesk from './components/GuildDesk';
import GuildExchange from './components/GuildExchange';
import GuildMatching from './components/GuildMatching';
import GuildCommunity from './components/GuildCommunity';
import GuildMemberHub from './components/GuildMemberHub';
import GuildAgentMarket from './components/GuildAgentMarket';
import GuildAgentConnect from './components/GuildAgentConnect';
import GuildImport from './components/GuildImport';
import GuildEarn from './components/GuildEarn';
import GuildChatHome from './components/GuildChatHome';
import OAuthConsent from './components/OAuthConsent';
import GuildLibrary from './components/GuildLibrary';
import GuildTaskDetail from './components/GuildTaskDetail';
import {guildRoute} from './lib/guild-routes.mjs';

function Content({page}:{page:string}){
 switch(page){
 case 'home':return <GuildDesk/>;
 case 'market':return <GuildMatching/>;
 case 'exchange':return <GuildExchange/>;
 case 'community':return <GuildCommunity/>;
 case 'member':return <GuildMemberHub/>;
 case 'agent':return <GuildAgentMarket/>;
 case 'connect':return <GuildAgentConnect/>;
 case 'import':return <GuildImport/>;
 case 'earn':return <GuildEarn/>;
 case 'services':return <GuildChatHome/>;
 case 'works':return <GuildLibrary mode="works"/>;
 case 'about':return <GuildLibrary mode="about"/>;
 case 'task':return <GuildTaskDetail/>;
 case 'unavailable':return <main className="guild-document"><h1>此類媒合尚未開放</h1><p>目前提供工作、合作、資源及活動等公開需求。</p><a href="/matching">返回任務市場</a></main>;
 default:return <main className="guild-document"><h1>找不到這個頁面</h1><p>這個網址可能已變更。</p><a href="/">返回工作台</a></main>;
 }
}
export default function App(){
 const rootPost=location.pathname==='/' && (new URLSearchParams(location.search).get('post')==='1' || new URLSearchParams(location.search).get('intent')==='post');
 const route=guildRoute(rootPost?'/matching':location.pathname);
 return <GuildProvider>{route.page==='consent'?<OAuthConsent/>:<GuildShell section={route.section}><Content page={route.page}/></GuildShell>}</GuildProvider>;
}
