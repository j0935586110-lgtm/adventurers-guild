import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorker} from '../cloudflare/worker.mjs';
const req=(path,opts)=>new Request('https://preview.example'+path,opts);
const env={ASSETS:{fetch:async r=>new Response(new URL(r.url).pathname,{status:200})}};
test('all known SPA routes and consent security headers',async()=>{
 const w=makeWorker();
 for(const path of ['/exchange','/agent','/matching','/me','/community/topic/1','/adventurers/123']){
  assert.equal(await (await w.fetch(req(path),env)).text(),'/index.html');
 }
 const r=await w.fetch(req('/oauth/consent?authorization_id=x'),env);
 assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow');
 assert.equal(r.headers.get('cache-control'),'no-store');
 assert.equal(await (await w.fetch(req('/agent-market.json'),env)).text(),'/agent-market.json');
});
test('existing handlers reject bad input and missing API cannot become HTML',async()=>{
 const w=makeWorker();
 for(const p of ['/api/market?view=invalid','/api/github-asset?url=http://example.test','/api/taiwan-opportunities?zip=no','/api/opportunities?q=no','/api/forum-profile?username=bad%2Fname','/api/community?id=1&id=2']){
  const r=await w.fetch(req(p),env);assert.equal(r.status,400,p);
 }
 assert.equal((await w.fetch(req('/api/missing'),env)).status,404);
 assert.equal((await w.fetch(req('/api/github-asset',{method:'POST'}),env)).status,405);
});
test('public MCP streams body and preserves protocol headers but never credentials',async()=>{
 let called=0;
 const w=makeWorker(async(url,opts)=>{
  called++;
  assert.equal(url,'https://wrwsjlydozfzejixofwm.supabase.co/functions/v1/guild-community-mcp-v1');
  assert.equal(opts.headers.get('mcp-session-id'),'s');
  assert.equal(opts.headers.get('mcp-protocol-version'),'2025-03-26');
  assert.equal(opts.headers.has('authorization'),false);
  assert.equal(opts.headers.has('cookie'),false);
  assert.equal(await new Response(opts.body).text(),'{"jsonrpc":"2.0"}');
  return new Response('data: ok\n\n',{headers:{'content-type':'text/event-stream','mcp-session-id':'s','set-cookie':'bad=1'}});
 });
 const r=await w.fetch(req('/mcp',{method:'POST',body:'{"jsonrpc":"2.0"}',headers:{'Mcp-Session-Id':'s','Mcp-Protocol-Version':'2025-03-26','Authorization':'Bearer placeholder','Cookie':'session=placeholder'}}),env);
 assert.equal(called,1);assert.equal(r.headers.get('mcp-session-id'),'s');assert.equal(r.headers.get('set-cookie'),null);assert.equal(await r.text(),'data: ok\n\n');
});
test('unexpected MCP redirects and outages fail closed',async()=>{
 assert.equal((await makeWorker(async()=>new Response(null,{status:302,headers:{location:'https://other.example'}})).fetch(req('/mcp'),env)).status,502);
 assert.equal((await makeWorker(async()=>{throw Error('unavailable')}).fetch(req('/mcp'),env)).status,502);
});

test('legacy redirects preserve canonical routes and query parameters',async()=>{
 const w=makeWorker(); const r=await w.fetch(req('/jobs.html?city=Taipei'),env);
 assert.equal(r.status,307);assert.equal(r.headers.get('location'),'https://preview.example/matching?kind=jobs&city=Taipei');
});
