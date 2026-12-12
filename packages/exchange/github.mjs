// Only public GitHub repository metadata and a pinned commit reference.
// Metadata is untrusted; not an ownership or license verification.
const ownerPattern=/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const repoPattern=/^[A-Za-z0-9_.-]{1,100}$/;
const commitPattern=/^[a-f0-9]{40}$/i;
export function parseGithubReference(value){
 if(typeof value!=='string'||value.length>350)return null;
 let u;try{u=new URL(value)}catch{return null}
 if(u.protocol!=='https:'||u.hostname!=='github.com'||u.username||u.password||u.port||u.search||u.hash)return null;
 const m=u.pathname.match(/^\/([^/]+)\/([^/]+?)(?:\/commit\/([a-fA-F0-9]{40}))?\/?$/);
 if(!m||!ownerPattern.test(m[1])||!repoPattern.test(m[2])||['.','..'].includes(m[2])||m[2].endsWith('.git'))return null;
 return {owner:m[1],repo:m[2],commit:m[3]?.toLowerCase()??null};
}
const safe=(x,n)=>typeof x==='string'?x.slice(0,n):null;
export async function inspectGithubReference(value,request=fetch){
 const ref=parseGithubReference(value);
 if(!ref)return {ok:false,error:'invalid_github_reference'};
 const base='https://api.github.com/repos/'+ref.owner+'/'+ref.repo;
 async function get(url){
  const r=await request(url,{headers:{Accept:'application/vnd.github+json','User-Agent':'adventurers-guild-public-assets'},redirect:'error',signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw Error('github_unavailable');
  return r.json();
 }
 try{
  const repo=await get(base);
  if(repo.private!==false||String(repo.full_name).toLowerCase()!==(ref.owner+'/'+ref.repo).toLowerCase())return {ok:false,error:'not_public_repository'};
  const requestedCommit=ref.commit||repo.default_branch;
  if(typeof requestedCommit!=='string'||!requestedCommit||requestedCommit.length>250)return {ok:false,error:'missing_commit'};
  const commit=await get(base+'/commits/'+encodeURIComponent(requestedCommit));
  if(!commitPattern.test(commit.sha||'')||(ref.commit&&commit.sha.toLowerCase()!==ref.commit))return {ok:false,error:'unverified_commit'};
  const spdx=safe(repo.license?.spdx_id,100);
  return {ok:true,provider:'github',repository:repo.full_name,commit:commit.sha.toLowerCase(),
   url:'https://github.com/'+repo.full_name+'/commit/'+commit.sha.toLowerCase(),
   licenseHint:spdx&&spdx!=='NOASSERTION'?spdx:null,licenseVerified:false,ownershipVerified:false,
   custody:'external_reference',transferAuthorized:false};
 }catch{return {ok:false,error:'github_unavailable'}}
}
