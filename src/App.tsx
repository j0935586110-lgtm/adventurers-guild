import { GuildProvider } from './components/GuildProvider';
import GuildChatHome from './components/GuildChatHome';
import OAuthConsent from './components/OAuthConsent';
import GuildMemberHub from './components/GuildMemberHub';
import GuildCommunity from './components/GuildCommunity';
import GuildAiHub from './components/GuildAiHub';
import GuildAgentConnect from './components/GuildAgentConnect';
import GuildEarn from './components/GuildEarn';
import GuildMatching from './components/GuildMatching';
import GuildAgentMarket from './components/GuildAgentMarket';
import GuildImport from './components/GuildImport';
import GuildDesk from './components/GuildDesk';

export default function App() {
  return <GuildProvider>
    {(window.location.pathname === '/' || window.location.pathname === '/desk') ? <GuildDesk /> : window.location.pathname === '/agent' ? <GuildAgentMarket /> : window.location.pathname === '/import' ? <GuildImport /> : window.location.pathname === '/oauth/consent' ? <OAuthConsent /> : window.location.pathname.startsWith('/community') ? <GuildCommunity /> : window.location.pathname === '/earn' ? <GuildEarn /> : window.location.pathname === '/ai' ? <GuildAiHub /> : window.location.pathname === '/connect' ? <GuildAgentConnect /> : (window.location.pathname === '/me' || window.location.pathname.startsWith('/adventurers/')) ? <GuildMemberHub /> : window.location.pathname === '/legacy' ? <GuildChatHome /> : <GuildMatching />}
  </GuildProvider>;
}
