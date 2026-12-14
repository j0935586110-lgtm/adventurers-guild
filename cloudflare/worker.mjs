import market from '../api/market.js';
import community from '../api/community.js';
import forumProfile from '../api/forum-profile.js';
import githubAsset from '../api/github-asset.js';
import opportunities from '../api/opportunities.js';
import taiwanOpportunities from '../api/taiwan-opportunities.js';

const handlers=new Map([
 ['/api/market',market],
 ['/api/community',community],['/api/forum-profile',forumProfile],
 ['/api/github-asset',githubAsset],['/api/opportunities',opportunities],
 ['/api/taiwan-opportunities',taiwanOpportunities]
]);
import vercelConfig from '../vercel.json' with { type: 'json' };
const redirects = new Map(vercelConfig.redirects.map(r=>[r.source,r]));
const PUBLIC_MCP='https://wrwsjlydozfzejixofwm.supabase.co/functions/v1/guild-community-mcp-v1';
const routes=/^\/(?:agent|exchange|matching|desk|services|legacy|import|works|about|discover\.html|index\.html|profile(?:\.html)?|task(?:\.html)?|dating(?:\.html)?|works\.html|oauth\/consent|earn|me|community|ai|connect|community\/topic\/[^/]+|adventurers\/[^/]+)\/?$/;
const json=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
async function adapt(handler,request,url){
 let status=200, output;
 const headers=new Headers({'Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff'});
 const query=Object.create(null);
 for(const [k,v] of url.searchParams){
  if(Object.hasOwn(query,k))return json({error:'duplicate_query_parameter'},400);
  query[k]=v;
 }
 const res={status(n){status=n;return this},setHeader(k,v){headers.set(k,v);return this},json(value){output=new Response(JSON.stringify(value),{status,headers});return output}};
 try{await handler({method:request.method,query},res);return output??json({error:'missing_handler_response'},502)}
 catch{return json({error:'upstream_unavailable'},502)}
}
async function mcp(request,upstreamFetch){
 if(!['GET','POST','DELETE','OPTIONS'].includes(request.method))return json({error:'method_not_allowed'},405,{Allow:'GET, POST, DELETE, OPTIONS'});
 const headers=new Headers();
 for(const k of ['accept','content-type','mcp-session-id','mcp-protocol-version','last-event-id','origin','access-control-request-method','access-control-request-headers']){
  const v=request.headers.get(k);if(v!==null)headers.set(k,v);
 }
 // The public MCP is anonymous. Never forward member OAuth, browser cookies or credentials.
 try{
  const upstream=await upstreamFetch(PUBLIC_MCP,{method:request.method,headers,body:request.method==='POST'?request.body:undefined,redirect:'manual'});
  if(upstream.status>=300&&upstream.status<400)return json({error:'unexpected_upstream_redirect'},502);
  const out=new Headers(upstream.headers);
  out.delete('set-cookie');out.delete('location');out.set('Cache-Control','no-store');
  return new Response(upstream.body,{status:upstream.status,headers:out});
 }catch{return json({error:'mcp_upstream_unavailable'},502)}
}
export function makeWorker(upstreamFetch=fetch){
 return {async fetch(request,env){
  const url=new URL(request.url),path=url.pathname;
  if(path==='/mcp'||path==='/mcp/')return mcp(request,upstreamFetch);
  if(path.startsWith('/api/')){
   const handler=handlers.get(path);
   return handler?adapt(handler,request,url):json({error:'unknown_api'},404);
  }
  if(!['GET','HEAD'].includes(request.method))return json({error:'method_not_allowed'},405,{Allow:'GET, HEAD'});
  const redirect=redirects.get(path);
  if(redirect){
   const destination=new URL(redirect.destination,url);
   for(const [k,v] of url.searchParams)if(!destination.searchParams.has(k))destination.searchParams.append(k,v);
   return Response.redirect(destination,redirect.permanent?308:307);
  }
  if(!env?.ASSETS)return json({error:'assets_unavailable'},503);
  const spa=path==='/'||routes.test(path);
  const target=spa?new Request(new URL('/index.html',url),{method:request.method}):request;
  const result=await env.ASSETS.fetch(target);
  if(path.replace(/\/$/,'')==='/oauth/consent'){
   const headers=new Headers(result.headers);headers.set('X-Robots-Tag','noindex, nofollow');headers.set('Cache-Control','no-store');
   return new Response(result.body,{status:result.status,headers});
  }
  return result;
 }};
}
export default makeWorker();
