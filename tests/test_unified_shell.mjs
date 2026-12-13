import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {guildRoute,categoryAliases} from '../src/lib/guild-routes.mjs';
const routes=JSON.parse(read('vercel.json','utf8'));
test('one canonical home, explicit aliases and no unknown route silently becomes market',()=>{
 assert.deepEqual(guildRoute('/'),guildRoute('/desk'));assert.deepEqual(guildRoute('/agent'),guildRoute('/ai'));
 assert.equal(guildRoute('/legacy').page,'services');assert.equal(guildRoute('/community/topic/7').page,'community');assert.equal(guildRoute('/missing').page,'notfound');
 assert.equal(guildRoute('/oauth/consent').page,'consent');
 for(const k of categoryAliases)assert.ok(routes.redirects.some(r=>r.source==='/'+k+'.html'&&r.destination==='/matching?kind='+k));
});
test('all active business views have one common chrome and shared login; consent stays isolated',()=>{
 const app=read('src/App.tsx','utf8');assert.match(app,/<GuildShell section=\{route.section\}>/);assert.match(app,/route.page==='consent'\?<OAuthConsent/);
 for(const name of ['Desk','Matching','Community','AgentMarket','Import','MemberHub','AgentConnect','Earn','ChatHome']){
  const s=read('src/components/Guild'+name+'.tsx','utf8');
  assert.doesNotMatch(s,/<header className="(?:gdesk-header|gmatch-header|gc-header|gam-header|gm-topbar|ca-header|earn-header|ch-header)"/,name);
  assert.doesNotMatch(s,/<GuildBottomNav/,name);
  assert.doesNotMatch(s,/<GuildAuthDialog/,name);
 }
});
test('legacy details only select explicit safe fields and reject invalid ids',()=>{
 const s=read('src/components/GuildTaskDetail.tsx','utf8');
 assert.match(s,/idPattern\.test\(id\)/);assert.match(s,/neq\('client_id',LEGACY_DEMO_CLIENT_ID\)/);assert.match(s,/status\.eq\.posted,client_id\.eq\./);assert.doesNotMatch(s,/select\('\*'\)|balance_g_coin|\.rpc\(/);
});

test('services does not refer to removed local auth state',()=>{
 const source=read('src/components/GuildChatHome.tsx','utf8');assert.doesNotMatch(source,/user&&auth|user\?\.id,auth/);assert.match(source,/const setAuth=useGuildShellLogin\(\)/);
});
