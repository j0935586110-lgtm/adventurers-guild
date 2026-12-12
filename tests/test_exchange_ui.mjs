import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('exchange UI is discoverable and validates the same core contract',()=>{
 assert.ok(read('src/App.tsx').includes("'/exchange' ? <GuildExchange"));
 assert.ok(read('src/components/GuildAgentMarket.tsx').includes('href="/exchange"'));
 const page=read('src/components/GuildExchange.tsx');
 assert.ok(page.includes('validateDraft(draft)'));
 assert.ok(page.includes('validateDraft(d)'));
 assert.ok(page.includes('Agent JSON'));
 assert.ok(page.includes('GitHub 來源須重新查核'));
 assert.ok(page.includes('/api/github-asset?url='));
 assert.ok(page.includes('guild-need-draft-title'));
 assert.ok(page.includes("method==='auction'||summary.length>1500"));
 assert.ok(!page.includes('publishNeed('));
 assert.ok(read('src/components/GuildNeeds.tsx').includes("sessionStorage.getItem('guild-need-draft-title')"));
 assert.ok(JSON.parse(read('vercel.json')).rewrites.some(r=>r.source==='/exchange'));
});
