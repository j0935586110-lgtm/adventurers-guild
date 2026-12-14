import test from 'node:test';
import assert from 'node:assert/strict';
import handler,{marketQuery,decodeMarket} from '../api/market.js';
const rpc=(v)=>JSON.stringify({result:{content:[{type:'text',text:JSON.stringify(v)}]}});
test('read-only views map to existing public tools',()=>{
 assert.equal(marketQuery({view:'resources'}).args.kind,'resources');
 assert.equal(marketQuery({view:'tasks',kind:'hiring',city:'台北市',limit:'5'}).tool,'list_public_needs');
 assert.equal(marketQuery({view:'services',keyword:'Excel'}).tool,'search_services');
});
test('rejects writes, unknown query, invalid limit and ambiguous inputs',()=>{
 for(const q of [{view:'publish_need'},{tool:'my_profile'},{limit:'31'},{kind:'dating'},{city:['a','b']},{view:'tasks',keyword:'a'},{view:'resources',kind:'jobs'}])assert.throws(()=>marketQuery(q));
});
test('empty result differs from upstream error, strips private extra fields',()=>{
 assert.deepEqual(decodeMarket(rpc({public_needs:[]}), 'public_needs',20),{items:[],returned:0});
 assert.throws(()=>decodeMarket(JSON.stringify({result:{isError:true,content:[{type:'text',text:'error'}]}}),'public_needs',20));
 const v=decodeMarket(rpc({public_needs:[{id:'a',title:'Public',status:'published',owner_email:'secret',token:'secret'}]}),'public_needs',20);
 assert.equal(v.returned,1);assert.equal(v.items[0].owner_email,undefined);assert.equal(v.items[0].token,undefined);
 assert.throws(()=>decodeMarket(rpc({public_needs:[{id:'a',title:'Private',status:'draft'}]}),'public_needs',20));
});
test('GET adapter never forwards caller auth or allows write methods',async()=>{
 const original=global.fetch;let calls=0;
 global.fetch=async(url,opts)=>{calls++;assert.equal(opts.redirect,'manual');assert.equal(opts.headers.Authorization,undefined);assert.equal(opts.headers.Cookie,undefined);assert.equal(JSON.parse(opts.body).params.name,'list_public_needs');return {ok:true,text:async()=>rpc({public_needs:[]})};};
 try{
  const res={setHeader(){},status(n){this.code=n;return this;},json(v){this.body=v;return this;}};
  await handler({method:'POST',query:{}},res);assert.equal(res.code,405);assert.equal(calls,0);
  await handler({method:'GET',query:{view:'resources'},headers:{authorization:'not forwarded',cookie:'not forwarded'}},res);assert.equal(res.code,200);assert.equal(calls,1);assert.equal(res.body.returned,0);
  global.fetch=async()=>({ok:false,status:302});await handler({method:'GET',query:{}},res);assert.equal(res.code,502);assert.equal(res.body.items,undefined);
 }finally{global.fetch=original;}
});
