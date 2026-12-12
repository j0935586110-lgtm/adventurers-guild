import {inspectGithubReference} from '../packages/exchange/github.mjs';
export default async function handler(req,res){
 res.setHeader('Content-Type','application/json; charset=utf-8');
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({ok:false,error:'method_not_allowed'})}
 const data=await inspectGithubReference(req.query?.url);
 return res.status(data.ok?200:data.error==='invalid_github_reference'?400:502).json(data);
}
