// Anonymous read-only HTTP adapter for clients without remote MCP.
const UPSTREAM='https://wrwsjlydozfzejixofwm.supabase.co/functions/v1/guild-community-mcp-v1';
const kinds=new Set(['cooperation','support','resources','events','jobs','hiring','clubs','friends','sports']);
const fields={
 public_needs:['id','kind','title','description','city','status','created_at'],
 services:['id','business_name','title','description','category','city','price_from_twd','created_at']
};
function send(res,status,body){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 return res.status(status).json(body);
}
export function marketQuery(query={}){
 const keys=Object.keys(query);
 if(keys.some(k=>!['view','kind','city','keyword','limit'].includes(k))) throw Error('invalid query');
 for(const k of keys)if(typeof query[k]!=='string')throw Error('invalid query');
 const view=query.view||'tasks',city=(query.city||'').trim(),keyword=(query.keyword||'').trim();
 const limit=query.limit===undefined?20:Number(query.limit);
 if(!['tasks','resources','services'].includes(view)||city.length>80||keyword.length>120||!Number.isInteger(limit)||limit<1||limit>30)throw Error('invalid query');
 if(view==='services'){
  if(query.kind)throw Error('invalid query');
  return {view,tool:'search_services',args:{keyword,city,limit},field:'services'};
 }
 if(keyword)throw Error('keyword is supported for services; use kind and city for tasks');
 const kind=view==='resources'?'resources':query.kind;
 if((view==='resources'&&query.kind&&query.kind!=='resources')||(kind&&!kinds.has(kind)))throw Error('invalid kind');
 return {view,tool:'list_public_needs',args:{...(kind?{kind}:{}),city,limit},field:'public_needs'};
}
export function decodeMarket(raw,field,limit){
 const data=raw.trim().startsWith('{')?JSON.parse(raw):JSON.parse(raw.split(/\r?\n/).filter(x=>x.startsWith('data:')).at(-1)?.slice(5)||'null');
 if(!data||data.error||data.result?.isError||data.result?.content?.length!==1||data.result.content[0].type!=='text')throw Error('upstream error');
 const body=JSON.parse(data.result.content[0].text);
 if(!Array.isArray(body[field]))throw Error('invalid response');
 const items=body[field].slice(0,limit).map(row=>{
  if(!row||typeof row.id!=='string'||typeof row.title!=='string'||(field==='public_needs'&&row.status!=='published'))throw Error('invalid public row');
  return Object.fromEntries(fields[field].filter(k=>typeof row[k]==='string'||typeof row[k]==='number'||row[k]===null).map(k=>[k,row[k]]));
 });
 return {items,returned:items.length};
}
export default async function handler(req,res){
 if(req.method!=='GET'){res.setHeader('Allow','GET');return send(res,405,{error:'method_not_allowed'});}
 let q;
 try{q=marketQuery(req.query);}catch{return send(res,400,{error:'invalid_query',help:'/agent-market.json'});}
 try{
  const response=await fetch(UPSTREAM,{method:'POST',redirect:'manual',headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:q.tool,arguments:q.args}}),signal:AbortSignal.timeout(9000)});
  if(!response.ok)throw Error('upstream error');
  const raw=await response.text();
  if(raw.length>2_000_000)throw Error('oversized response');
  return send(res,200,{schema:'guild.public-market/1',view:q.view,authentication:'none',...decodeMarket(raw,q.field,q.args.limit),next:'/matching',write_access:'/agent'});
 }catch{return send(res,502,{error:'public_market_unavailable',retryable:true});}
}
