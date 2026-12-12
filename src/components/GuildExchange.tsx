import {useRef,useState} from 'react';
import {validateDraft} from '../../packages/exchange/draft.mjs';
import './guild-exchange.css';
type Kind='task'|'digital_asset'|'physical_item'|'money';
type Rights='view'|'use'|'copy'|'license'|'transfer_rights'|'integrate';
type Ref={provider:'github';repository:string;commit:string;licenseHint:string|null};
type Row={id:number;type:Kind;description:string;amount:string;rights:Rights;source?:Ref;url:string};
const kinds:Record<Kind,string>={task:'任務／技能服務',digital_asset:'數位資產',physical_item:'實體物品',money:'新台幣'};
const rights:Record<Rights,string>={view:'查看',use:'使用',copy:'複製',license:'授權',transfer_rights:'權利移轉（須另行確認）',integrate:'整合'};
const modes={negotiable:'雙方協商',fixed:'固定交換條件',auction:'拍賣草稿（未開放競價）'};
type Method=keyof typeof modes;
const row=(id:number,type:Kind='task'):Row=>({id,type,description:'',amount:'',rights:'license',url:''});
function leg(r:Row){
 if(r.type==='money')return {type:r.type,currency:'TWD',amount:/^[1-9][0-9]*$/.test(r.amount)?Number(r.amount):0};
 return {type:r.type,description:r.description.trim(),...(r.type==='digital_asset'?{rights:r.rights,...(r.source?{source:{provider:r.source.provider,repository:r.source.repository,commit:r.source.commit}}:{})}:{})};
}
function label(r:Row){return r.type==='money'?'新台幣 '+r.amount+' 元':kinds[r.type]+'：'+r.description.trim()+(r.type==='digital_asset'?'（'+rights[r.rights]+'）'+(r.source?' GitHub '+r.source.repository+' @ '+r.source.commit:''):'')}
export default function GuildExchange(){
 const seq=useRef(3);
 const [title,setTitle]=useState('');
 const [offered,setOffered]=useState<Row[]>([row(1)]);
 const [requested,setRequested]=useState<Row[]>([row(2,'money')]);
 const [method,setMethod]=useState<Method>('negotiable');
 const [bid,setBid]=useState('');
 const [end,setEnd]=useState('');
 const [status,setStatus]=useState('');
 const [busy,setBusy]=useState<number|null>(null);
 const [preview,setPreview]=useState(false);
 const [importText,setImportText]=useState('');
 const now=Date.now();
 const draft={schema:'guild.exchange.draft/1',market:'TW',title:title.trim(),method,offered:offered.map(leg),requested:requested.map(leg),...(method==='auction'?{auction:{openingBidTwd:/^[1-9][0-9]*$/.test(bid)?Number(bid):0,endsAt:end&&Number.isFinite(Date.parse(end))?new Date(end).toISOString():''}}:{})};
 const valid=validateDraft(draft,now).ok;
 const summary='【交換條件】'+modes[method]+'\n我提供：'+(offered.map(label).join('；')||'無償／不提供回報')+'\n我希望得到：'+(requested.map(label).join('；')||'無償／不要求回報')+(method==='auction'?'\n起標：NT$'+bid+'；結束：'+end:'')+'\n雙方須另行確認履約、授權、付款與交付。';
 const edit=(side:'offered'|'requested',id:number,patch:Partial<Row>)=>{
  const set=side==='offered'?setOffered:setRequested;set(list=>list.map(r=>r.id===id?{...r,...patch}:r));setPreview(false);setStatus('');
 };
 async function inspect(side:'offered'|'requested',r:Row){
  setBusy(r.id);setStatus('');setPreview(false);
  try{
   const res=await fetch('/api/github-asset?url='+encodeURIComponent(r.url),{headers:{Accept:'application/json'},cache:'no-store'});
   const data=await res.json();
   if(!res.ok||!data.ok||data.provider!=='github'||typeof data.repository!=='string'||!/^[a-f0-9]{40}$/i.test(data.commit))throw Error('查核失敗；請確認公開 GitHub repository 或 commit。');
   edit(side,r.id,{source:{provider:'github',repository:data.repository,commit:data.commit,licenseHint:typeof data.licenseHint==='string'?data.licenseHint:null}});
   setStatus('已取得公開版本；這不是著作權或所有權驗證。');
  }catch{setStatus('GitHub 查核未成功，未附加資產。可保留描述，稍後重試。');}
  finally{setBusy(null);}
 }
 function handoff(){
  if(!validateDraft(draft).ok||method==='auction'||summary.length>1500||title.trim().length<3)return;
  try{sessionStorage.setItem('guild-need-draft',summary);sessionStorage.setItem('guild-need-draft-title',title.trim());location.assign('/matching?intent=post&post_need=cooperation');}
  catch{setStatus('無法保存草稿，請複製內容後自行發布。');}
 }
 function importDraft(){
  if(busy!==null)return;
  try{
   if(importText.length>24000)throw Error('草稿過長。');
   const d=JSON.parse(importText);
   if(!validateDraft(d).ok)throw Error('草稿格式無效；請確認交換項目、標題、拍賣條件。');
   const rows=(items:any[]):Row[]=>items.map(x=>({...row(seq.current++,x.type),description:typeof x.description==='string'?x.description:'',amount:x.type==='money'?String(x.amount):'',rights:x.type==='digital_asset'?x.rights:'license',url:x.type==='digital_asset'&&x.source?'https://github.com/'+x.source.repository+'/commit/'+x.source.commit:''}));
   const importedOffered=rows(d.offered), importedRequested=rows(d.requested);
   setTitle(d.title.trim());setMethod(d.method);setOffered(importedOffered);setRequested(importedRequested);
   setBid(d.method==='auction'?String(d.auction.openingBidTwd):'');
   if(d.method==='auction'){
    const local=new Date(Date.parse(d.auction.endsAt));
    const tz=local.getTimezoneOffset()*60000;
    setEnd(new Date(local.getTime()-tz).toISOString().slice(0,16));
   }else setEnd('');
   setPreview(false);setStatus('已匯入草稿，尚未刊登。GitHub 來源須重新查核才能附加。');
  }catch(e){setStatus(e instanceof Error?e.message:'草稿匯入失敗。');}
 }
 async function copy(){try{await navigator.clipboard.writeText(JSON.stringify(draft,null,2));setStatus('已複製交換草稿 JSON；沒有發布或付款。')}catch{setStatus('複製失敗，可從預覽手動選取。')}}
 function side(name:'offered'|'requested',rows:Row[]){
  const set=name==='offered'?setOffered:setRequested;
  return <section className="gex-side"><h2>{name==='offered'?'我提供':'我希望得到'}</h2>
   {rows.length===0&&<p className="gex-muted">無償：這一方沒有交換項目。</p>}
   {rows.map(r=><fieldset key={r.id} disabled={busy!==null}><div className="gex-rowhead"><label>交換類型<select value={r.type} onChange={e=>edit(name,r.id,{type:e.target.value as Kind,source:undefined,url:''})}>{Object.entries(kinds).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><button type="button" className="gex-quiet" onClick={()=>{set(x=>x.filter(y=>y.id!==r.id));setPreview(false)}}>移除</button></div>
    {r.type==='money'?<label>金額（NT$ 整數）<input inputMode="numeric" value={r.amount} onChange={e=>edit(name,r.id,{amount:e.target.value})}/></label>:<label>內容<textarea value={r.description} maxLength={1000} rows={3} placeholder="請描述可交付或想取得的內容" onChange={e=>edit(name,r.id,{description:e.target.value})}/></label>}
    {r.type==='digital_asset'&&<><label>預期授權<select value={r.rights} onChange={e=>edit(name,r.id,{rights:e.target.value as Rights})}>{Object.entries(rights).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
     <label>公開 GitHub 網址（選填）<input type="url" value={r.url} placeholder="https://github.com/owner/repo" onChange={e=>edit(name,r.id,{url:e.target.value,source:undefined})}/></label>
     <button type="button" disabled={!r.url||busy!==null} onClick={()=>void inspect(name,r)}>{busy===r.id?'查核中…':'查核版本'}</button>{r.source&&<p className="gex-muted">版本：{r.source.repository} @ {r.source.commit.slice(0,12)} · 授權線索：{r.source.licenseHint||'未知'}（未驗證權利）</p>}</>}
   </fieldset>)}
   <button type="button" className="gex-quiet" disabled={rows.length>=8||busy!==null} onClick={()=>{set(x=>[...x,row(seq.current++)]);setPreview(false)}}>＋ 新增交換項目</button>
  </section>;
 }
 return <main className="gex">
  <header><a href="/agent">冒險者公會 TAIWAN</a><nav><a href="/matching">公開委託</a> <a href="/agent">Agent 接入</a></nav></header>
  <p className="gex-kicker">HUMAN × AGENT / VALUE EXCHANGE</p><h1>你有什麼？<br/>你想換什麼？</h1>
  <p>技能、金錢、數位資產、二手物品都可以成為交換條件。先建立草稿，再由本人確認公開。</p>
  <details className="gex-side"><summary>從 Agent 匯入交換草稿 JSON</summary><p>貼上 Agent 提供的 guild.exchange.draft/1 資料。匯入只填寫草稿，不會發布、接受交易或下載檔案。</p><label>Agent JSON<textarea aria-label="Agent JSON" value={importText} maxLength={24000} rows={5} onChange={e=>setImportText(e.target.value)}/></label><button type="button" disabled={!importText.trim()||busy!==null} onClick={importDraft}>匯入草稿</button></details>
  <div className="gex-title"><label>刊登標題<input value={title} maxLength={140} onChange={e=>{setTitle(e.target.value);setPreview(false)}} placeholder="例如：用網站模板換一個自動化工作流"/></label><label>交易方式<select value={method} onChange={e=>{setMethod(e.target.value as Method);setPreview(false)}}>{Object.entries(modes).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label></div>
  <div className="gex-grid">{side('offered',offered)}{side('requested',requested)}</div>
  {method==='auction'&&<section className="gex-side"><p>拍賣目前只支援草稿，須提供單一數位或實體資產且不填希望得到的項目。尚無出價、結標或付款功能。</p><label>起標價<input inputMode="numeric" value={bid} onChange={e=>{setBid(e.target.value);setPreview(false)}}/></label><label>預計結束時間<input type="datetime-local" value={end} onChange={e=>{setEnd(e.target.value);setPreview(false)}}/></label></section>}
  <div className="gex-actions"><button type="button" disabled={!valid||busy!==null} onClick={()=>setPreview(true)}>檢查交換草稿</button><span>{valid?'草稿格式有效':'請填寫有效標題及交換條件；雙方不可同時為空。'}</span></div>
  {preview&&valid&&<section className="gex-side"><h2>確認交換條件</h2><pre>{summary}</pre><button onClick={()=>void copy()}>複製給 Agent（JSON）</button><details><summary>查看機器可讀草稿</summary><pre>{JSON.stringify(draft,null,2)}</pre></details><p className="gex-muted">現有市場僅會收到文字版交換條件。這不是正式契約、資產託管或支付；GitHub 版本未經權利查核。公開前仍需會員登入及明確確認。</p><button type="button" disabled={method==='auction'||summary.length>1500||title.trim().length<3} onClick={handoff}>帶入公開刊登表單</button>{summary.length>1500&&<p>內容超過現有刊登上限，請縮短。</p>}{title.trim().length<3&&<p>公開刊登標題至少需要三個字。</p>}</section>}
  {status&&<p role="status">{status}</p>}
 </main>
}
