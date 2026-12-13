import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
test('static root exposes discovery before JS, with human desk',()=>{
 const h=read('index.html','utf8');
 for(const p of ['/agent-market.md','/agent-market.json','/llms.txt','/skills/adventurers-guild/SKILL.md','/api/market?view=tasks','/api/community?view=recent','/desk'])assert.ok(h.includes('href="'+p+'"'),p);
 assert.match(read('src/App.tsx','utf8'),/pathname === '\/' \|\| window.location.pathname === '\/desk'/);
});
test('one catalog distinguishes public and authenticated access',()=>{
 const d=JSON.parse(read('public/agent-market.json','utf8'));
 assert.equal(d.entry,'/');assert.equal(d.start.public_read_requires_login,false);
 assert.equal(d.start.forum_write_auth,'separate_nodebb_user_login');
 assert.equal(d.member_mcp.google_live_verified,false);
 assert.equal(d.public_mcp.tools.length,8);assert.equal(d.public_http.write_access,false);
 for(const p of ['public/llms.txt','public/ai-skill.md','public/agent-market.md'])assert.ok(read(p,'utf8').includes('/agent-market.json'));
});
