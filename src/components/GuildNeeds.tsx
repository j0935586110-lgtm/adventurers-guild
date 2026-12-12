import React,{useEffect,useRef,useState} from 'react';
import {ArrowRight,Check,MessageCircle,Plus,Search,Send,ShieldAlert,X} from 'lucide-react';
import {useGuild} from './GuildProvider';
import {TAIWAN_CITIES} from '../lib/marketplace';
import {NEED_CATEGORIES,listPublishedNeeds,listMyNeeds,createNeedDraft,publishNeed,closeNeed,
 replyToNeed,listMyReplies,decideReply,reportNeed,listNeedMessages,sendNeedMessage,blockNeedChat,isNeedChatBlocked,type NeedChatMessage,type GuildNeed,type GuildNeedReply,type NeedKind} from '../lib/needs';
import './guild-needs.css';
import {getMatchedLine} from '../lib/line-contact';

type Language='zh'|'en';
const catName=(k:NeedKind,l:Language)=>{const c=NEED_CATEGORIES.find(c=>c.value===k);return l==='en'?(c?.en||k):(c?.zh||k);};
export default function GuildNeeds({lang,onLogin}:{lang:Language;onLogin:()=>void}){
 const t=(zh:string,en:string)=>lang==='en'?en:zh;
 const {user,loading:authLoading}=useGuild();
 const [initialPostPending,setInitialPostPending]=useState(()=>(new URLSearchParams(location.search).get('intent')==='post'||new URLSearchParams(location.search).get('post')==='1'));
 const [items,setItems]=useState<GuildNeed[]>([]);
 const [ownNeeds,setOwnNeeds]=useState<GuildNeed[]>([]);
 const [searchText,setSearchText]=useState(()=>new URLSearchParams(location.search).get('q')?.slice(0,100)||'');
 const [searchCity,setSearchCity]=useState(()=>{const v=new URLSearchParams(location.search).get('city')||'';return TAIWAN_CITIES.includes(v)?v:''});
 const [filterKind,setFilterKind]=useState(()=>{const v=new URLSearchParams(location.search).get('kind')||'';return NEED_CATEGORIES.some(c=>c.value===v)?v:''});
 const [applied,setApplied]=useState({keyword:searchText,city:searchCity});
 const [searchError,setSearchError]=useState('');
 const searchSeq=useRef(0);
 const accountSeq=useRef(0);
 const [replies,setReplies]=useState<GuildNeedReply[]>([]);
 const [kind,setKind]=useState(filterKind);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const [posting,setPosting]=useState(false);
 const [responding,setResponding]=useState<GuildNeed|null>(null);
 const [reporting,setReporting]=useState<GuildNeed|null>(null);
 const [pendingAction,setPendingAction]=useState<'post'|'reply'|null>(null);
 const [pendingReplyNeed,setPendingReplyNeed]=useState<GuildNeed|null>(null);
 const [startingKind]=useState<NeedKind>(()=>{
  const selected=new URLSearchParams(location.search).get('post_need');
  return NEED_CATEGORIES.find(c=>c.value===selected)?.value||'cooperation';
 });
 const [draftTitle,setDraftTitle]=useState(()=>{
  try{return (sessionStorage.getItem('guild-need-draft')||'').slice(0,140);}catch{return '';}
 });
 const [draftDesc,setDraftDesc]=useState(()=>{
  try{return (sessionStorage.getItem('guild-need-draft')||'').slice(0,1500);}catch{return '';}
 });
 const [formKind,setFormKind]=useState<NeedKind>(startingKind);
 const [city,setCity]=useState('線上服務');
 const [agreed,setAgreed]=useState(false);
 const [busy,setBusy]=useState(false);
 const [replyMessage,setReplyMessage]=useState('');
 const [chatReply,setChatReply]=useState<GuildNeedReply|null>(null);
 const [chatMessages,setChatMessages]=useState<NeedChatMessage[]>([]);
 const [chatText,setChatText]=useState('');
 const [chatBlocked,setChatBlocked]=useState(false);
 const [chatLine,setChatLine]=useState<string|null>(null);
 const [chatLineLoaded,setChatLineLoaded]=useState(false);

 const [reportReason,setReportReason]=useState('');
 const [myOpen,setMyOpen]=useState(()=>new URLSearchParams(location.search).get('intent')==='mine');
 const [mineLoginPending,setMineLoginPending]=useState(myOpen);
 useEffect(()=>{if(!authLoading&&mineLoginPending){setMineLoginPending(false);if(!user)onLogin();}},[authLoading,mineLoginPending,user?.id]);
 const selected=items;
 async function refresh(){
  const seq=++searchSeq.current;setLoading(true);setSearchError('');setItems([]);
  try{const data=await listPublishedNeeds({kind,keyword:applied.keyword,city:applied.city});if(seq===searchSeq.current)setItems(data);}
  catch{if(seq===searchSeq.current)setSearchError(t('暫時無法讀取任務，請重新整理。','Unable to load tasks. Try again.'));}
  finally{if(seq===searchSeq.current)setLoading(false);}
 }
 async function refreshReplies(){const seq=++accountSeq.current;if(!user){setReplies([]);setOwnNeeds([]);return;}
  try{const [r,n]=await Promise.all([listMyReplies(),listMyNeeds(user.id)]);if(seq===accountSeq.current){setReplies(r);setOwnNeeds(n);}}catch(e){if(seq===accountSeq.current){setReplies([]);setOwnNeeds([]);setError(e instanceof Error?e.message:'無法讀取我的任務');}}
 }
 useEffect(()=>{void refresh();return()=>{searchSeq.current++;};},[kind,applied]);
 useEffect(()=>{if(!initialPostPending||authLoading)return;
  setInitialPostPending(false);
  if(user)setPosting(true);else {setPendingAction('post');onLogin();}
 },[initialPostPending,authLoading,user?.id]);
 useEffect(()=>{setReplies([]);setOwnNeeds([]);void refreshReplies();return()=>{accountSeq.current++;};},[user?.id]);
 useEffect(()=>{
  if(user&&pendingAction==='post'){setPosting(true);setPendingAction(null);}
  if(user&&pendingAction==='reply'&&pendingReplyNeed){setResponding(pendingReplyNeed);setPendingAction(null);}
 },[user?.id,pendingAction,pendingReplyNeed]);
 function startPost(){if(!user){setPendingAction('post');onLogin();return;}setPosting(true);}
 function startReply(need:GuildNeed){
  if(user&&(need.owner_id===user.id||replies.some(r=>r.need_id===need.id&&r.sender_id===user.id))){setMyOpen(true);return;}
  if(!user){setPendingReplyNeed(need);setPendingAction('reply');onLogin();return;}
  setResponding(need);
 }
 async function submitPost(e:React.FormEvent){
  e.preventDefault();if(!user||busy||!agreed||formKind==='dating')return;
  setBusy(true);setError('');
  try{
   const draft=await createNeedDraft(user.id,{kind:formKind,title:draftTitle.trim(),
     description:draftDesc.trim(),city});
   try{await publishNeed(draft.id);}catch(e){setMyOpen(true);setPosting(false);await refreshReplies();throw new Error(t('草稿已建立但尚未確認公開，請在我的任務中重新發布，避免重複刊登。','Draft saved; publication unconfirmed. Retry from My tasks to avoid duplicates.'));}
   try{sessionStorage.removeItem('guild-need-draft');}catch{}
   setNotice(t('需求已公開刊登。','Your request is now public.'));
   setPosting(false);setAgreed(false);setDraftTitle('');setDraftDesc('');
   setMyOpen(true);await refresh();await refreshReplies();
  }catch(e){setError(e instanceof Error?e.message:'Publish failed');}
  finally{setBusy(false);}
 }
 async function submitReply(e:React.FormEvent){
  e.preventDefault();if(!user||busy||!responding)return;setBusy(true);setError('');
  try{await replyToNeed(user.id,responding.id,replyMessage.trim());
   setResponding(null);setReplyMessage('');setMyOpen(true);
   setNotice(t('已送出合作意願，只有你和需求本人能看見。','Interest sent. Only you and the requester can read it.'));
   await refreshReplies();
  }catch(e){setError(e instanceof Error?e.message:'Could not send');}
  finally{setBusy(false);}
 }
 async function resolve(reply:GuildNeedReply,choice:'accepted'|'declined'){
  if(busy||!ownNeeds.some(n=>n.id===reply.need_id&&n.owner_id===user?.id))return;
  if(choice==='accepted'&&!window.confirm(t('確認接受這位接案者的申請？這代表同意合作洽談，尚非付款或正式合約。','Accept this application for discussion? This is not a payment or contract.')))return;
  setBusy(true);setError('');
  try{await decideReply(reply.id,choice);await refreshReplies();
   setNotice(t('已更新意願狀態。','Interest status updated.'));
  }catch(e){setError(e instanceof Error?e.message:'Could not update');}
  finally{setBusy(false);}
 }
 async function refreshChat(replyId:string){
  try{
   const [messages,blocked,line]=await Promise.all([listNeedMessages(replyId),isNeedChatBlocked(replyId),getMatchedLine(replyId)]);
   setChatMessages(messages);setChatBlocked(blocked);setChatLine(line);setChatLineLoaded(true);
  }catch(e){setError(e instanceof Error?e.message:'Could not load messages');}
 }
 function openChat(reply:GuildNeedReply){
  if(reply.status!=='accepted')return;
  setChatReply(reply);setChatText('');setChatMessages([]);setChatBlocked(false);setChatLine(null);setChatLineLoaded(false);
  void refreshChat(reply.id);
 }
 async function submitChat(e:React.FormEvent){
  e.preventDefault();if(!user||!chatReply||chatBlocked)return;setBusy(true);setError('');
  try{await sendNeedMessage(chatReply.id,user.id,chatText.trim());setChatText('');
   await refreshChat(chatReply.id);
  }catch(e){setError(e instanceof Error?e.message:'Could not send message');}
  finally{setBusy(false);}
 }
 async function stopChat(){
  if(!user||!chatReply)return;
  if(!window.confirm(t('封鎖後雙方都不能再傳新訊息，確定嗎？','Blocking prevents either side from sending more messages. Continue?')))return;
  setBusy(true);setError('');
  try{await blockNeedChat(chatReply.id,user.id);await refreshChat(chatReply.id);}
  catch(e){setError(e instanceof Error?e.message:'Could not block');}
  finally{setBusy(false);}
 }
 async function submitReport(e:React.FormEvent){
  e.preventDefault();if(!reporting||!user)return;setBusy(true);setError('');
  try{await reportNeed(reporting.id,user.id,reportReason.trim());
   setReporting(null);setReportReason('');
   setNotice(t('已收到檢舉，將待人工確認。','Report received for review.'));
  }catch(e){setError(e instanceof Error?e.message:'Could not report');}
  finally{setBusy(false);}
 }
 async function manageNeed(n:GuildNeed){
  if(busy||n.owner_id!==user?.id||n.status==='closed')return;
  if(!window.confirm(n.status==='draft'?t('確認公開此草稿？','Publish this draft?'):t('確認停止接受新申請？','Close this listing to new applications?')))return;
  setBusy(true);setError('');
  try{if(n.status==='draft')await publishNeed(n.id);else await closeNeed(n.id);await refresh();await refreshReplies();setNotice(t('任務狀態已更新。','Task status updated.'));}
  catch(e){setError(e instanceof Error?e.message:String(e));}finally{setBusy(false);}
 }
 function applySearch(keyword:string,city:string,category:string){
  setKind(category);setApplied({keyword,city});
  const url=new URL(location.href);
  for(const [k,v] of [['q',keyword],['city',city],['kind',category]]){if(v)url.searchParams.set(k,v);else url.searchParams.delete(k);}
  history.replaceState(null,'',url.pathname+url.search+url.hash);
 }
 const matchesFor=(id:string)=>replies.filter(r=>r.need_id===id);
 return <section className="gn-section gh-container" aria-labelledby="gn-title">
  <div className="gn-top">
   <div><span className="gh-kicker">{t('公開需求 · 找到人與機會','COMMUNITY REQUESTS')}</span>
    <h2 id="gn-title">{t('探索公開任務','Explore tasks')}</h2>
    <p>{t('依關鍵字、地區或類型找到適合你的工作。','Search by keyword, location or category.')}</p>
   </div>
   <div className="gn-top-actions"><button className="gn-post" type="button" onClick={startPost}><Plus size={18}/>{t('我要發任務','Post a task')}</button>
    {user&&<button type="button" className="gn-inbox-toggle" aria-expanded={myOpen} onClick={()=>{setMyOpen(!myOpen);void refreshReplies();}}>{t('我的任務／申請','My tasks / applications')} ({replies.length})</button>}
   </div>
  </div>
  {notice&&<p className="gn-success" role="status"><Check size={16}/>{notice}<button onClick={()=>setNotice('')} aria-label="Close"><X size={14}/></button></p>}
  {error&&<p className="gn-error" role="alert">{error}</p>}
  {myOpen&&user&&<div className="gn-inbox"><h3>{t('我的任務','My tasks')}</h3>
   {ownNeeds.length===0?<p>{t('尚未發布任務。','No tasks yet.')}</p>:ownNeeds.map(n=><div className="gn-reply-item" key={n.id}><strong>{n.title}</strong><span>{n.status==='draft'?t('草稿','Draft'):n.status==='published'?t('招募中','Open'):t('已停止招募','Closed')} · {matchesFor(n.id).length} {t('筆申請','applications')}</span>{n.status!=='closed'&&<button type="button" className="gn-outline" disabled={busy} onClick={()=>void manageNeed(n)}>{n.status==='draft'?t('公開草稿','Publish draft'):t('停止招募','Close listing')}</button>}</div>)}
   <h3>{t('收到及送出的接案申請','Received and sent applications')}</h3>
   {replies.length===0?<p>{t('目前沒有任何回覆。','No responses yet.')}</p>:replies.map(r=>{
    const need=ownNeeds.find(n=>n.id===r.need_id)||items.find(n=>n.id===r.need_id);
    const own=need?.owner_id===user.id;
    return <div key={r.id} className="gn-reply-item">
     <strong>{need?.title||t('需求紀錄','Request')}</strong>
     <span>{t('狀態：','Status: ')}{r.status==='sent'?t('等待確認','Pending'):r.status==='accepted'?t('申請已接受，可洽談合作','Application accepted; discuss work'):t('已婉拒','Declined')}</span>
     <p>{r.message}</p>
     {r.status==='accepted'&&<button type="button" className="gn-outline" onClick={()=>openChat(r)}>{t('開啟雙方私訊','Open private chat')}</button>}
     {own&&r.status==='sent'&&<div className="gn-inline-actions">
      <button type="button" disabled={busy} onClick={()=>void resolve(r,'accepted')}>{t('接受接案申請','Accept application')}</button>
      <button type="button" disabled={busy} onClick={()=>void resolve(r,'declined')}>{t('婉拒','Decline')}</button>
     </div>}
    </div>;
   })}
   <small>{t('接受合作後可在私人對話中選擇交換 LINE ID。雙方都有權不提供聯絡方式。','After acceptance, members can opt in to LINE exchange in private chat.')}</small>
  </div>}
  <form className="gn-form" role="search" aria-label={t('搜尋任務','Search tasks')} onSubmit={e=>{e.preventDefault();applySearch(searchText.trim(),searchCity,filterKind);}}>
   <label>{t('關鍵字','Keyword')}<input name="q" autoComplete="off" type="search" value={searchText} maxLength={100} onChange={e=>setSearchText(e.target.value)} placeholder={t('網站、Excel、兼職…','Website, Excel, part-time…')}/></label>
   <label>{t('任務類型','Category')}<select name="kind" value={filterKind} onChange={e=>setFilterKind(e.target.value)}><option value="">{t('全部類型','All categories')}</option>{NEED_CATEGORIES.map(c=><option key={c.value} value={c.value}>{t(c.zh,c.en)}</option>)}</select></label>
   <label>{t('地區','Location')}<select name="city" value={searchCity} onChange={e=>setSearchCity(e.target.value)}><option value="">{t('所有地區','All locations')}</option>{TAIWAN_CITIES.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
   <div className="gn-inline-actions gn-search-actions"><button type="submit" className="gn-outline"><Search size={17} aria-hidden="true"/>{t('搜尋任務','Search')}</button><button type="button" className="gn-outline" onClick={()=>{setSearchText('');setSearchCity('');setFilterKind('');applySearch('','','');}}>{t('清除','Reset')}</button></div>
  </form>
  <div className="gn-results-summary" role="status" aria-live="polite"><strong>{kind?catName(kind as NeedKind,lang):t('全部任務','All tasks')}</strong><span>{loading?t('讀取中…','Loading…'):searchError?t('讀取未完成','Unavailable'):t('顯示 '+selected.length+' 筆任務','Showing '+selected.length+' tasks')}</span></div>
  {loading?<p className="gn-empty">{t('正在讀取需求…','Loading requests…')}</p>:
   searchError?<div className="gn-empty" role="alert"><h3>{searchError}</h3><button type="button" onClick={()=>void refresh()}>{t('重新讀取','Try again')}</button></div>:selected.length===0?<div className="gn-empty"><MessageCircle size={31}/><h3>{t('目前沒有符合條件的公開任務','No matching public tasks')}</h3>
    <p>{applied.keyword||applied.city||kind?t('試試其他關鍵字，或清除篩選條件。','Try different keywords or reset filters.'):t('目前尚無公開任務，你可以先刊登需要完成的工作。','Post the first task when you need something done.')}</p>
    <button type="button" onClick={startPost}>{t('我要提出需求','Post a request')} <ArrowRight size={16}/></button>
   </div>:<div className="gn-grid">{selected.map(n=><article className="gn-card" key={n.id}>
    <span className="gn-type">{catName(n.kind,lang)}</span>
    <h3>{n.title}</h3><p className="gn-description">{n.description}</p>
    <div className="gn-meta">{n.city} · {new Date(n.created_at).toLocaleDateString(lang==='en'?'en-US':'zh-TW')}</div>
    <div className="gn-card-actions">{n.owner_id===user?.id?
     <button type="button" className="gn-outline" disabled={busy} onClick={()=>void manageNeed(n)}>{t('結束刊登','Close listing')}</button>:
     <button type="button" className="gn-outline" onClick={()=>startReply(n)}>{replies.some(r=>r.need_id===n.id&&r.sender_id===user?.id)?t('查看我的申請','View my application'):t('申請接任務','Apply for task')} <ArrowRight size={15}/></button>}
     {user&&n.owner_id!==user.id&&<button className="gn-report" aria-label={t('檢舉這項任務','Report task')} title={t('檢舉這項需求','Report request')} type="button" onClick={()=>setReporting(n)}><ShieldAlert size={17}/></button>}
    </div>
   </article>)}</div>}
  {posting&&<div className="gn-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setPosting(false);}}>
   <div className="gn-modal" role="dialog" aria-modal="true" aria-label={t('公開發布需求','Post a request')}>
    <button className="gn-close" type="button" onClick={()=>setPosting(false)} aria-label="Close"><X size={21}/></button>
    <h2>{t('發布你的任務','Post your task')}</h2>
    <p>{t('先寫清楚，再確認公開。任何文字都不會自行被 AI 發布。','Describe your need, then confirm. AI never publishes it without your approval.')}</p>
    <form className="gn-form" onSubmit={submitPost}>
     <label>{t('需求類型','Category')}<select name="task_kind" value={formKind} onChange={e=>setFormKind(e.target.value as NeedKind)}>
      {NEED_CATEGORIES.map(c=><option key={c.value} value={c.value}>{t(c.zh,c.en)}</option>)}
     </select></label>
     <label>{t('一句話標題','One-line title')}<input name="title" autoComplete="off" required minLength={3} maxLength={140} value={draftTitle} onChange={e=>setDraftTitle(e.target.value)} placeholder={t('例如：想找台北一起做網站的伙伴','e.g. Looking for a website project partner')}/></label>
     <label>{t('詳細說明','Details')}<textarea name="description" autoComplete="off" required minLength={6} maxLength={1500} rows={4} value={draftDesc} onChange={e=>setDraftDesc(e.target.value)} placeholder={t('請填寫工作內容、預算或無償合作、截止時間、驗收條件。','Describe work, budget or unpaid cooperation, deadline and acceptance criteria.')}/></label>
     <label>{t('地區','Location')}<select name="task_city" value={city} onChange={e=>setCity(e.target.value)}>{TAIWAN_CITIES.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
     <label className="gn-consent"><input type="checkbox" required checked={agreed} onChange={e=>setAgreed(e.target.checked)}/>
      {t('我確認內容可以公開，不含電話、私人住址、Email 或私人照片。','I approve publishing this text and confirm it contains no personal contact details or private addresses.')}</label>
     <button className="gn-post" type="submit" disabled={busy||!agreed}>{busy?t('刊登中…','Publishing…'):t('確認公開刊登','Confirm and publish')}</button>
    </form>
   </div></div>}
  {responding&&<div className="gn-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setResponding(null);}}>
   <div className="gn-modal" role="dialog" aria-modal="true" aria-label={t('表達合作意願','Express interest')}>
    <button className="gn-close" type="button" onClick={()=>setResponding(null)} aria-label="Close"><X size={21}/></button>
    <h2>{t('申請接任務','Apply for task')}</h2><p>{responding.title}</p>
    <form className="gn-form" onSubmit={submitReply}>
     <label>{t('說明你的能力、預計完成時間與報價','Describe your skills, timeline and quote')}
      <textarea name="application" autoComplete="off" required minLength={6} maxLength={1200} rows={4} value={replyMessage} onChange={e=>setReplyMessage(e.target.value)} placeholder={t('簡單介紹自己與想一起做的事（不需填電話）','Introduce yourself and what you hope to do (no phone number needed)')}/></label>
     <button type="submit" className="gn-post" disabled={busy}>{t('送出接案申請','Send application')} <Send size={16}/></button>
    </form>
   </div></div>}
  {chatReply&&<div className="gn-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setChatReply(null);}}>
   <div className="gn-modal" role="dialog" aria-modal="true" aria-label={t('雙方私訊','Private chat')}>
    <button className="gn-close" type="button" aria-label="Close" onClick={()=>setChatReply(null)}><X size={21}/></button>
    <h2>{t('雙方私訊','Private chat')}</h2>
    <p>{t('只有已互相同意的兩位會員能看見。','Only the two members who agreed can view this conversation.')}</p>
    {!chatBlocked&&<div className="gn-line-exchange"><strong>{t('自願交換 LINE','Optional LINE exchange')}</strong>
      <p>{!chatLineLoaded?t('正在檢查聯絡設定…','Checking contact preferences…'):chatLine?t('對方已自願提供 LINE ID：','The other member opted to share LINE ID: '):t('對方尚未選擇交換 LINE，仍可使用站內私訊。','The other member has not opted in. You may continue chatting here.')}{chatLine&&<span className="gn-line-id"> {chatLine}</span>}</p>
      <a href="/me">{t('到我的會員資料設定是否分享自己的 LINE','Set my LINE sharing preference in profile')}</a>
    </div>}
    <div className="gn-chat-messages" aria-live="polite">
     {chatMessages.length===0?<p>{t('目前還沒有訊息。','No messages yet.')}</p>:
      chatMessages.map(m=><div key={m.id} className={'gn-chat-line '+(m.sender_id===user?.id?'gn-chat-mine':'')}>
       <small>{m.sender_id===user?.id?t('我','Me'):t('對方','Other member')}</small>
       <p>{m.content}</p>
      </div>)}
    </div>
    {chatBlocked?<p className="gn-error">{t('這個對話已封鎖，無法再傳訊息。','This conversation is blocked. New messages are disabled.')}</p>:
    <form className="gn-form" onSubmit={submitChat}>
     <label>{t('輸入私人訊息','Private message')}
      <textarea required minLength={1} maxLength={1500} rows={3} value={chatText} onChange={e=>setChatText(e.target.value)} placeholder={t('請尊重對方意願，不要分享不必要的個資','Be respectful. Avoid unnecessary personal information.')}/></label>
     <button type="submit" className="gn-post" disabled={busy}>{t('傳送訊息','Send message')} <Send size={16}/></button>
    </form>}
    <div className="gn-chat-actions">
     <button type="button" className="gn-outline" onClick={()=>void refreshChat(chatReply.id)}>{t('重新整理訊息','Refresh messages')}</button>
     {!chatBlocked&&<button type="button" className="gn-chat-block" disabled={busy} onClick={()=>void stopChat()}>{t('封鎖對話','Block conversation')}</button>}
    </div>
   </div></div>}
  {reporting&&<div className="gn-overlay"><div className="gn-modal" role="dialog" aria-modal="true" aria-label="Report">
   <button className="gn-close" type="button" onClick={()=>setReporting(null)} aria-label="Close"><X size={21}/></button>
   <h2>{t('檢舉不適當內容','Report inappropriate content')}</h2>
   <form className="gn-form" onSubmit={submitReport}><label>{t('原因','Reason')}
    <textarea required minLength={5} maxLength={300} rows={3} value={reportReason} onChange={e=>setReportReason(e.target.value)}/></label>
    <button type="submit" className="gn-post" disabled={busy}>{t('送出檢舉','Send report')}</button>
   </form>
  </div></div>}
 </section>;
}
