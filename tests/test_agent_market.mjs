import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const m=JSON.parse(read('public/agent-market.json'));
test('uses Taiwan market and existing public/member MCP tools',()=>{
 assert.equal(m.market,'TW');assert.equal(m.quote_currency,'TWD');
 const pub=read('supabase/functions/guild-community-mcp/index.ts');
 const mem=read('supabase/functions/guild-mcp/index.ts');
 for(const tool of m.public_mcp.tools)assert.ok(pub.includes("registerTool('"+tool+"'"));
 for(const tool of m.member_mcp.tools_in_source)assert.ok(mem.includes("registerTool('"+tool+"'"));
 assert.equal(m.member_mcp.url,JSON.parse(read('public/.well-known/mcp.json')).servers[1].url);
});
test('payment is not operational and OAuth unverified',()=>{
 assert.equal(m.settlement.platform_custody,false);assert.equal(m.settlement.platform_transfer,false);assert.equal(m.settlement.crypto.enabled,false);assert.equal(m.member_mcp.google_live_verified,false);
 assert.ok(m.write_policy.includes('Explicit confirmation'));
});
test('agent page discoverable and reuses existing sign-in',()=>{
 assert.ok(JSON.parse(read('vercel.json')).rewrites.some(x=>x.source==='/agent'&&x.destination==='/index.html'));
 assert.ok(read('src/App.tsx').includes("case 'agent':return <GuildAgentMarket"));
 assert.ok(read('public/llms.txt').includes('/agent-market.json'));
 assert.ok(read('src/components/GuildAgentMarket.tsx').includes('signInWithGoogle'));
});
