import React,{useEffect,useRef,useState} from 'react';
import {ArrowRight,Bell,Check,MessageCircle,Plus,Send,ShieldAlert,ShieldCheck,X} from 'lucide-react';
import {useGuild} from './GuildProvider';
import {TAIWAN_CITIES} from '../lib/marketplace';
import {NEED_CATEGORIES,listPublishedNeeds,listMyNeeds,createNeedDraft,publishNeed,closeNeed,
 replyToNeed,listMyReplies,decideReply,reportNeed,listNeedMessages,sendNeedMessage,blockNeedChat,isNeedChatBlocked,type NeedChatMessage,type GuildNeed,type GuildNeedReply,type NeedKind} from '../lib/needs';
import './guild-needs.css';
import GuildDelivery from './GuildDelivery';
import {decodeDelivery} from '../../packages/exchange/delivery.mjs';
import {readImport,IMPORT_KEY} from '../lib/listing-import.mjs';
import {getMatchedLine} from '../lib/line-contact';
import {fetchTrustProfiles,type TrustProfileSummary} from '../lib/trust-profiles';
import {sortNeedsWithTrustBonus} from '../lib/trust-bonus.mjs';

type Language='zh'|'en';
const catName=(k:NeedKind,l:Language)=>{const c=NEED_CATEGORIES.find(c=>c.value===k);return l==='en'?(c?.en||k):(c?.zh||k);};
export default function GuildNeeds({lang,onLogin,deskOnly=false}:{lang:Language;onLogin:()=>void;deskOnly?:boolean}){
 const t=(zh:string,en:string)=>lang==='en'?en:zh;
 const {user,loading:authLoading}=useGuild();
 const [initialPostPending,setInitialPostPending]=useState(()=>(new URLSearchParams(location.search).get('intent')==='post'||new URLSearchParams(location.search).get('post')==='1'));
 const [items,setItems]=useState<GuildNeed[]>([]);
 const [ownNeeds,setOwnNeeds]=useState<GuildNeed[]>([]);
 const [searchText,setSearchText]=useState('');
 const [searchCity,setSearchCity]=useState('');
 const [applied,setApplied]=useState({keyword:'',city:''});
 const searchSeq=useRef(0);
 const accountSeq=useRef(0);
 const [replies,setReplies]=useState<GuildNeedReply[]>([]);
 const [kind,setKind]=useState(()=>{const k=new URLSearchParams(location.search).get('kind')||'';return NEED_CATEGORIES.some(c=>c.value===k)?k:'';});
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [searchError,setSearchError]=useState('');
 const [initialMinePending,setInitialMinePending]=useState(()=>new URLSearchParams(location.search).get('intent')==='mine');
 const [notice,setNotice]=useState('');
 const [posting,setPosting]=useState(false);
 const [responding,setResponding]=useState<GuildNeed|null>(null);
 const [reporting,setReporting]=useState<GuildNeed|null>(null);
 const [pendingAction,setPendingAction]=useState<'post'|'reply'|null>(null);
 const [pendingReplyNeed,setPendingReplyNeed]=useState<GuildNeed|null>(null);
 const [importDraft]=useState(()=>new URLSearchParams(location.search).get('import')==='1'?readImport(sessionStorage):null);
 const [startingKind]=useState<NeedKind>(()=>{
  if(importDraft)return importDraft.kind as NeedKind;
  const selected=new URLSearchParams(location.search).get('post_need');
  return NEED_CATEGORIES.find(c=>c.value===selected)?.value||'cooperation';
 });
 const [draftTitle,setDraftTitle]=useState(()=>{
  try{return importDraft?.title||(sessionStorage.getItem('guild-need-draft-title')||sessionStorage.getItem('guild-need-draft')||'').slice(0,140);}catch{return '';}
 });
 const [draftDesc,setDraftDesc]=useState(()=>{
  try{return importDraft?.description||(sessionStorage.getItem('guild-need-draft')||'').slice(0,1500);}catch{return '';}
 });
 const [formKind,setFormKind]=useState<NeedKind>(startingKind);
 const [city,setCity]=useState<string>(importDraft?.city||'線上服務');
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
 const [myOpen,setMyOpen]=useState(()=>deskOnly||new URLSearchParams(location.search).get('intent')==='mine');
 const [myLoading,setMyLoading]=useState(true);
 const [myError,setMyError]=useState('');
 const [trustMap,setTrustMap]=useState<Record<string,TrustProfileSummary>>({});
 const [prioritizeRealName,setPrioritizeRealName]=useState(true);
 const [onlyRealName,setOnlyRealName]=useState(false);
 const [notifyOn,setNotifyOn]=useState(()=>{try{return typeof Notification!=='undefined'&&Notification.permission==='granted'&&localStorage.getItem('guild-notify')==='1';}catch{return false;}});
 const seenReplySig=useRef<string>('');
 const selected=sortNeedsWithTrustBonus(items,trustMap,{prioritizeRealName,onlyRealName}) as GuildNeed[];
 const pendingIncoming=user?replies.filter(r=>r.status==='sent'&&ownNeeds.some(n=>n.id===r.need_id)):[];
 const activeMatches=user?replies.filter(r=>r.status==='accepted'):[];
 async function refresh(){
  const seq=++searchSeq.current;setLoading(true);setSearchError('');setItems([]);
  try{const data=await listPublishedNeeds({kind,keyword:applied.keyword,city:applied.city});if(seq===searchSeq.current)setItems(data);}
  catch(e){if(seq===searchSeq.current)setSearchError(e instanceof Error?e.message:'Could not load');}
  finally{if(seq===searchSeq.current)setLoading(false);}
 }
 async function refreshReplies(){const seq=++accountSeq.current;if(!user){setReplies([]);setOwnNeeds([]);setMyLoading(false);return;}
  setMyLoading(true);setMyError('');
  try{const [r,n]=await Promise.all([listMyReplies(),listMyNeeds(user.id)]);if(seq===accountSeq.current){setReplies(r);setOwnNeeds(n);}}catch(e){if(seq===accountSeq.current){setReplies([]);setOwnNeeds([]);setMyError(e instanceof Error?e.message:'無法讀取我的任務');}}finally{if(seq===accountSeq.current)setMyLoading(false);}
 }
 useEffect(()=>{void refresh();return()=>{searchSeq.current++;};},[kind,applied]);
 useEffect(()=>{
  const ids=[...items.map(n=>n.owner_id),...replies.map(r=>r.sender_id),...ownNeeds.map(n=>n.owner_id)];
  if(ids.length===0)return;
  let cancelled=false;
  void fetchTrustProfiles(ids).then(map=>{if(!cancelled)setTrustMap(prev=>({...prev,...map}));}).catch(()=>{});
  return()=>{cancelled=true;};
 },[items,replies,ownNeeds]);
 useEffect(()=>{
  if(!user)return;
  const sig=replies.map(r=>`${r.id}:${r.status}`).sort().join('|');
  if(seenReplySig.current&&sig!==seenReplySig.current&&notifyOn&&typeof Notification!=='undefined'&&Notification.permission==='granted'){
   const incomingCount=replies.filter(r=>r.status==='sent'&&ownNeeds.some(n=>n.id===r.need_id)).length;
   const acceptedCount=replies.filter(r=>r.status==='accepted').length;
   try{
    new Notification(t('冒險者公會：有新的配對動態','Adventurers Guild: Matching update'),{
     body:incomingCount>0
      ?t(`你有 ${incomingCount} 筆待確認的接案申請，點擊開啟查看。`,`You have ${incomingCount} pending application(s).`)
      :t(`目前有 ${acceptedCount} 筆已配對合作，可開啟私訊交換 LINE。`,`You have ${acceptedCount} active match(es).`)
    });
   }catch{}
  }
  seenReplySig.current=sig;
 },[replies,ownNeeds,user?.id,notifyOn]);
 useEffect(()=>{
  if(!user)return;
  const timer=window.setInterval(()=>{if(document.visibilityState==='visible')void refreshReplies();},30000);
  return()=>window.clearInterval(timer);
 },[user?.id]);
 async function toggleNotify(){
  if(typeof Notification==='undefined'){setNotice(t('此瀏覽器不支援桌面通知。','Browser notifications are not supported.'));return;}
  if(notifyOn){setNotifyOn(false);try{localStorage.setItem('guild-notify','0');}catch{}return;}
  const perm=Notification.permission==='granted'?'granted':await Notification.requestPermission();
  if(perm==='granted'){setNotifyOn(true);try{localStorage.setItem('guild-notify','1');}catch{}setNotice(t('已開啟配對即時通知（每 30 秒自動檢查新申請與回覆）。','Live matching notifications enabled.'));}
  else{setError(t('瀏覽器未允許通知權限，仍可透過頁面頂部提醒列查看。','Notification permission denied.'));}
 }
 useEffect(()=>{if(!initialPostPending||authLoading)return;
  setInitialPostPending(false);
  if(user)setPosting(true);else {setPendingAction('post');onLogin();}
 },[initialPostPending,authLoading,user?.id]);
 useEffect(()=>{if(!initialMinePending||authLoading)return;setInitialMinePending(false);if(!user)onLogin();},[initialMinePending,authLoading,user?.id]);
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
   try{sessionStorage.removeItem(IMPORT_KEY);}catch{}
   try{await publishNeed(draft.id);}catch(e){setMyOpen(true);setPosting(false);await refreshReplies();throw new Error(t('草稿已建立但尚未確認公開，請在我的任務中重新發布，避免重複刊登。','Draft saved; publication unconfirmed. Retry from My tasks to avoid duplicates.'));}
   try{sessionStorage.removeItem('guild-need-draft');sessionStorage.removeItem('guild-need-draft-title');}catch{}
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
 const matchesFor=(id:string)=>replies.filter(r=>r.need_id===id);
 return <section className="gn-section gh-container" aria-labelledby="gn-title">
  <div className="gn-top">
   <div><span className="gh-kicker">{t('公開需求 · 找到人與機會','COMMUNITY REQUESTS')}</span>
    <h2 id="gn-title">{deskOnly?t('我的工作','My work'):t('探索公開任務','Explore tasks')}</h2>
    <p>{t('依關鍵字、地區或類型找到適合你的工作。','Search by keyword, location or category.')}</p>
   </div>
   <div className="gn-top-actions"><button className="gn-post" type="button" onClick={startPost}><Plus size={18}/>{t('我要發任務','Post a task')}</button>
    {user&&!deskOnly&&<button type="button" className="gn-inbox-toggle" onClick={()=>{setMyOpen(!myOpen);void refreshReplies();}}>{t('我的任務／申請','My tasks / applications')} ({replies.length})</button>}
   </div>
  </div>
  {notice&&<p className="gn-success" role="status"><Check size={16}/>{notice}<button onClick={()=>setNotice('')} aria-label="Close"><X size={14}/></button></p>}
  {error&&<p className="gn-error" role="alert">{error}</p>}
  {user&&(pendingIncoming.length>0||activeMatches.length>0)&&<div className="gn-alert-banner" role="status">
   <div className="gn-alert-text">
    <Bell size={16} aria-hidden="true"/>
    <span>
     {pendingIncoming.length>0&&<strong>{t(`你有 ${pendingIncoming.length} 筆待確認申請`,`${pendingIncoming.length} pending application(s)`)}</strong>}
     {pendingIncoming.length>0&&activeMatches.length>0?' · ':''}
     {activeMatches.length>0&&<span>{t(`${activeMatches.length} 筆已配對可私訊換 LINE`,`${activeMatches.length} matched (LINE opt-in ready)`)}</span>}
    </span>
   </div>
   <div className="gn-inline-actions">
    {!myOpen&&<button type="button" className="gn-outline" onClick={()=>{setMyOpen(true);void refreshReplies();}}>{t('立即處理','Open inbox')}</button>}
    {activeMatches[0]&&<button type="button" className="gn-outline" onClick={()=>openChat(activeMatches[0])}>{t('開啟私訊','Open chat')}</button>}
    <button type="button" className="gn-outline" onClick={()=>void toggleNotify()}>{notifyOn?t('通知已開啟','Alerts on'):t('開啟即時通知','Enable alerts')}</button>
   </div>
  </div>}
  {user&&pendingIncoming.length===0&&activeMatches.length===0&&<div className="gn-notify-bar">
   <span>{t('想在有人申請或配對成功時立刻收到提醒？','Want instant alerts for new applications or matches?')}</span>
   <button type="button" className="gn-outline" onClick={()=>void toggleNotify()}><Bell size={14} aria-hidden="true"/> {notifyOn?t('即時通知：已開啟','Alerts: On'):t('開啟瀏覽器通知','Enable browser alerts')}</button>
  </div>}
  {myOpen&&user&&<div className="gn-inbox">{myLoading?<p role="status">{t('讀取我的工作…','Loading your work…')}</p>:myError?<><p role="alert">{t('工作資料暫時無法讀取','Unable to load your work')}</p><button type="button" className="gn-outline" onClick={()=>void refreshReplies()}>{t('重試','Retry')}</button></>:<><h3>{t('我的任務','My tasks')}</h3>
   {ownNeeds.length===0?<p>{t('尚未發布任務。','No tasks yet.')}</p>:ownNeeds.map(n=><div className="gn-reply-item" key={n.id}><strong>{n.title}</strong><span>{n.status==='draft'?t('草稿','Draft'):n.status==='published'?t('招募中','Open'):t('已停止招募','Closed')} · {matchesFor(n.id).length} {t('筆申請','applications')}</span>{n.status!=='closed'&&<button type="button" className="gn-outline" disabled={busy} onClick={()=>void manageNeed(n)}>{n.status==='draft'?t('公開草稿','Publish draft'):t('停止招募','Close listing')}</button>}</div>)}
   <h3>{t('收到及送出的接案申請','Received and sent applications')}</h3>
   {replies.length===0?<p>{t('目前沒有任何回覆。','No responses yet.')}</p>:replies.map(r=>{
    const need=ownNeeds.find(n=>n.id===r.need_id)||items.find(n=>n.id===r.need_id);
    const own=need?.owner_id===user.id;
    const senderTrust=trustMap[r.sender_id];
    return <div key={r.id} className="gn-reply-item">
     <div className="gn-reply-head">
      <strong>{need?.title||t('需求紀錄','Request')}</strong>
      {own&&senderTrust&&<a className="gn-author-link" href={`/adventurers/${r.sender_id}`}>
       <span>{senderTrust.displayName}</span>
       {senderTrust.isRealNameBonus&&<span className={`gn-trust-badge ${senderTrust.tier}`}><ShieldCheck size={13} aria-hidden="true"/> {t('實名加分','Verified bonus')}{senderTrust.badges.length?` · ${senderTrust.badges.join(' / ')}`:''}</span>}
      </a>}
     </div>
     <span>{t('狀態：','Status: ')}{r.status==='sent'?t('等待確認','Pending'):r.status==='accepted'?t('申請已接受，可洽談合作','Application accepted; discuss work'):t('已婉拒','Declined')}</span>
     <p>{r.message}</p>
     {r.status==='accepted'&&<button type="button" className="gn-outline" onClick={()=>openChat(r)}>{t('開啟雙方私訊','Open private chat')}</button>}
     {own&&r.status==='sent'&&<div className="gn-inline-actions">
      <button type="button" disabled={busy} onClick={()=>void resolve(r,'accepted')}>{t('接受接案申請','Accept application')}</button>
      <button type="button" disabled={busy} onClick={()=>void resolve(r,'declined')}>{t('婉拒','Decline')}</button>
     </div>}
    </div>;
   })}
   <small>{t('接受合作後可在私人對話中選擇交換 LINE ID。雙方都有權不提供聯絡方式。','After acceptance, members can opt in to LINE exchange in private chat.')}</small></>}
  </div>}
  {!deskOnly&&<>
  <form className="gn-form" onSubmit={e=>{e.preventDefault();setApplied({keyword:searchText.trim(),city:searchCity});}}>
   <label>{t('搜尋任務','Search tasks')}<input value={searchText} maxLength={100} onChange={e=>setSearchText(e.target.value)} placeholder={t('例如：網站、整理 Excel、兼職','Website, Excel, part-time')}/></label>
   <label>{t('地區','Location')}<select value={searchCity} onChange={e=>setSearchCity(e.target.value)}><option value="">{t('所有地區','All locations')}</option>{TAIWAN_CITIES.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
   <div className="gn-inline-actions"><button type="submit" className="gn-outline">{t('搜尋','Search')}</button><button type="button" className="gn-outline" onClick={()=>{setSearchText('');setSearchCity('');setKind('');setApplied({keyword:'',city:''});}}>{t('清除篩選','Clear filters')}</button></div>
  </form>
  <div className="gn-filters">
   <button type="button" className={!kind?'active':''} aria-pressed={!kind} onClick={()=>setKind('')}>{t('全部需求','All')}</button>
   {NEED_CATEGORIES.map(c=><button key={c.value} type="button" className={kind===c.value?'active':''} aria-pressed={kind===c.value} onClick={()=>setKind(c.value)}>{t(c.zh,c.en)}</button>)}
  </div>
  <div className="gn-trust-bar">
   <label className="gn-trust-toggle"><input type="checkbox" checked={prioritizeRealName} onChange={e=>setPrioritizeRealName(e.target.checked)}/> {t('實名加分優先排序','Prioritize real-name bonus')}</label>
   <label className="gn-trust-toggle"><input type="checkbox" checked={onlyRealName} onChange={e=>setOnlyRealName(e.target.checked)}/> {t('只看有實名加分','Real-name bonus only')}</label>
   <span className="gn-trust-note">{t('不強制實名，匿名也能自由發任務與配對；設定實名或公開帳號為加分項。','Anonymous use is welcome; real name or public links earn a trust bonus.')} <a href="/me">{t('設定我的實名加分','Set up bonus')}</a></span>
  </div>
  {!loading&&!searchError&&<p className="gn-results" role="status">{t('顯示 '+selected.length+' 筆任務','Showing '+selected.length+' tasks')}</p>}
  {loading?<p className="gn-empty" role="status">{t('正在讀取需求…','Loading requests…')}</p>:
   searchError?<div className="gn-empty" role="alert"><h3>{t('暫時無法載入任務','Unable to load tasks')}</h3><p>{t('請稍後再試，不代表沒有任務。','Try again. This does not mean the marketplace is empty.')}</p><button type="button" onClick={()=>void refresh()}>{t('重新讀取','Retry')}</button></div>:
   selected.length===0?<div className="gn-empty"><MessageCircle size={31}/><h3>{t('目前沒有符合條件的公開任務','No matching public tasks')}</h3>
    <p>{(kind||applied.keyword||applied.city)?t('試試其他關鍵字或地區。','Try another keyword or location.'):t('還沒有公開任務。你可以發布一個真實需求。','No public tasks yet. You can post a real request.')}</p>
    <button type="button" onClick={startPost}>{t('發任務','Post a task')} <ArrowRight size={16}/></button>
   </div>:<div className="gn-grid">{selected.map(n=>{const author=trustMap[n.owner_id];return <article className={`gn-card${author?.isRealNameBonus?' gn-card-bonus':''}`} key={n.id}>
    <div className="gn-card-top">
     <span className="gn-type">{catName(n.kind,lang)}</span>
     {author?.isRealNameBonus&&<span className={`gn-trust-badge ${author.tier}`} title={t('實名或公開帳號為加分項，不影響匿名使用權','Optional real-name/public identity bonus')}><ShieldCheck size={13} aria-hidden="true"/> {t('實名加分','Real-name bonus')}{author.badges.length?` · ${author.badges.slice(0,2).join(' / ')}`:''}</span>}
    </div>
    <h3>{n.title}</h3><p className="gn-description">{n.description}</p>
    <div className="gn-meta"><a className="gn-author-link" href={`/adventurers/${n.owner_id}`}>{author?.displayName||t('冒險者','Adventurer')}</a> · {n.city} · {new Date(n.created_at).toLocaleDateString(lang==='en'?'en-US':'zh-TW')}</div>
    <div className="gn-card-actions">{n.owner_id===user?.id?
     <button type="button" className="gn-outline" onClick={async()=>{if(!confirm(t('確定結束刊登？','Close this listing?')))return;try{await closeNeed(n.id);await refresh();}catch(e){setError(String(e));}}}>{t('結束刊登','Close listing')}</button>:
     <button type="button" className="gn-outline" onClick={()=>startReply(n)}>{replies.some(r=>r.need_id===n.id&&r.sender_id===user?.id)?t('查看我的申請','View my application'):t('申請接任務','Apply for task')} <ArrowRight size={15}/></button>}
     {user&&n.owner_id!==user.id&&<button className="gn-report" title={t('檢舉這項需求','Report request')} aria-label={t('檢舉這項需求','Report request')} type="button" onClick={()=>setReporting(n)}><ShieldAlert size={17}/></button>}
    </div>
   </article>;})}</div>}
  </>}
  {posting&&<div className="gn-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setPosting(false);}}>
   <div className="gn-modal" role="dialog" aria-modal="true" aria-label={t('公開發布需求','Post a request')}>
    <button className="gn-close" type="button" onClick={()=>setPosting(false)} aria-label="Close"><X size={21}/></button>
    <h2>{t('發布你的任務','Post your task')}</h2>
    {importDraft&&<p role="status">{t('已帶入本機匯入草稿，請檢查並修改內容後再公開。','Imported local draft. Review and edit before publishing.')}</p>}
    <p>{t('先寫清楚，再確認公開。任何文字都不會自行被 AI 發布。','Describe your need, then confirm. AI never publishes it without your approval.')}</p>
    <form className="gn-form" onSubmit={submitPost}>
     <label>{t('需求類型','Category')}<select value={formKind} onChange={e=>setFormKind(e.target.value as NeedKind)}>
      {NEED_CATEGORIES.map(c=><option key={c.value} value={c.value}>{t(c.zh,c.en)}</option>)}
     </select></label>
     <label>{t('一句話標題','One-line title')}<input required minLength={3} maxLength={140} value={draftTitle} onChange={e=>setDraftTitle(e.target.value)} placeholder={t('例如：想找台北一起做網站的伙伴','e.g. Looking for a website project partner')}/></label>
     <label>{t('詳細說明','Details')}<textarea required minLength={6} maxLength={1500} rows={4} value={draftDesc} onChange={e=>setDraftDesc(e.target.value)} placeholder={t('請填寫工作內容、預算或無償合作、截止時間、驗收條件。','Describe work, budget or unpaid cooperation, deadline and acceptance criteria.')}/></label>
     <label>{t('地區','Location')}<select value={city} onChange={e=>setCity(e.target.value)}>{TAIWAN_CITIES.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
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
      <textarea required minLength={6} maxLength={1200} rows={4} value={replyMessage} onChange={e=>setReplyMessage(e.target.value)} placeholder={t('簡單介紹自己與想一起做的事（不需填電話）','Introduce yourself and what you hope to do (no phone number needed)')}/></label>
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
    {user&&<GuildDelivery key={chatReply.id+':'+user.id} replyId={chatReply.id} userId={user.id} replySender={chatReply.sender_id} blocked={chatBlocked} lang={lang}/>}
    <div className="gn-chat-messages" aria-live="polite">
     {chatMessages.length===0?<p>{t('目前還沒有訊息。','No messages yet.')}</p>:
      chatMessages.map(m=><div key={m.id} className={'gn-chat-line '+(m.sender_id===user?.id?'gn-chat-mine':'')}>
       <small>{m.sender_id===user?.id?t('我','Me'):t('對方','Other member')}</small>
       <p>{decodeDelivery(m.content)?t('合作交付紀錄（詳見上方）','Delivery record (see above)'):m.content}</p>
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
