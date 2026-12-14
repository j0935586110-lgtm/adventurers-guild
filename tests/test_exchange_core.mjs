import test from 'node:test';
import assert from 'node:assert/strict';
import {validateDraft} from '../packages/exchange/draft.mjs';
import {parseGithubReference,inspectGithubReference} from '../packages/exchange/github.mjs';
const draft=(offered,requested,method='negotiable',extra={})=>({schema:'guild.exchange.draft/1',market:'TW',title:'測試交換草稿',offered,requested,method,...extra});
const task={type:'task',description:'製作網站'};
const money={type:'money',currency:'TWD',amount:3000};
const asset={type:'digital_asset',description:'網站模板',rights:'license'};
const item={type:'physical_item',description:'二手顯示卡'};
test('all exchange modes share a draft contract',()=>{
 for(const [a,b] of [[[task],[money]],[[task],[]],[[],[task]],[[task],[task]],[[asset],[asset]],[[task],[asset]],[[item],[money]],[[item],[item]],[[asset,money],[task]]])
 assert.equal(validateDraft(draft(a,b)).status,'draft_only');
});
test('auction is only a draft with an explicit opening price and future close',()=>{
 const now=Date.parse('2026-12-12T00:00:00Z');
 const auction={openingBidTwd:1000,endsAt:'2027-01-01T00:00:00Z'};
 assert.equal(validateDraft(draft([item],[],'auction',{auction}),now).ok,true);
 assert.equal(validateDraft(draft([task],[],'auction',{auction}),now).ok,false);
 assert.equal(validateDraft(draft([item],[],'auction',{auction:{...auction,endsAt:'2020-01-01'}}),now).ok,false);
});
test('reject unsupported financial assets and invalid rights',()=>{
 for(const [a,b] of [[[],[]],[[{...money,currency:'USDC'}],[]],[[{...money,amount:0}],[]],[[{...asset,rights:'anything'}],[]]])
 assert.equal(validateDraft(draft(a,b)).ok,false);
});
test('reject arbitrary URL and ambiguous references before network',async()=>{
 for(const u of ['http://github.com/o/r','https://github.com.evil.test/o/r','https://user@github.com/o/r','https://github.com/o/r/issues/1','https://github.com/o/r/tree/main','https://github.com/o/r?x=y','https://github.com/o/r%2Fbad'])
 assert.equal((await inspectGithubReference(u,()=>{throw Error('must not call')})).error,'invalid_github_reference');
});
test('public reference pins commit without asserting ownership or license',async()=>{
 const urls=[],commit='a'.repeat(40);
 const data=await inspectGithubReference('https://github.com/octocat/Hello-World',async(url,opts)=>{
  urls.push(url);assert.equal(opts.redirect,'error');assert.equal('Authorization' in opts.headers,false);
  return {ok:true,json:async()=>urls.length===1?{private:false,full_name:'octocat/Hello-World',default_branch:'main',license:{spdx_id:'MIT'}}:{sha:commit}};
 });
 assert.equal(data.ok,true);assert.equal(data.commit,commit);assert.equal(data.licenseHint,'MIT');assert.equal(data.licenseVerified,false);assert.equal(data.transferAuthorized,false);assert.equal(data.ownershipVerified,false);
 assert.deepEqual(urls,['https://api.github.com/repos/octocat/Hello-World','https://api.github.com/repos/octocat/Hello-World/commits/main']);
});
test('private and outage never fake successful asset',async()=>{
 assert.equal((await inspectGithubReference('https://github.com/o/r',async()=>({ok:true,json:async()=>({private:true,full_name:'o/r'})}))).ok,false);
 assert.equal((await inspectGithubReference('https://github.com/o/r',async()=>({ok:false,status:403}))).ok,false);
});
