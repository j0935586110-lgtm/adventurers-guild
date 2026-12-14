import {useEffect,useState} from 'react';
import {encodeDelivery,projectDelivery} from '../../packages/exchange/delivery.mjs';
import {listExchangeEvents,sendNeedMessage,type NeedChatMessage} from '../lib/needs';
export default function GuildDelivery({replyId,userId,replySender,blocked,lang}:{replyId:string;userId:string;replySender:string;blocked:boolean;lang:'zh'|'en'}){
 const t=(zh:string,en:string)=>lang==='en'?en:zh;
 const [messages,setMessages]=useState<NeedChatMessage[]|null>(null);
 const [description,setDescription]=useState('');
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 // Sender knows the owner from the server-authenticated event rows; owner knows the reply sender.
 // Resolve both participants from the existing accepted-reply relation, not message JSON.
 const [other,setOther]=useState<string|null>(null);
 async function refresh(){
  setBusy(true);setError('');
  try{const x=await listExchangeEvents(replyId,userId,replySender);setOther(x.other);setMessages(x.messages);}
  catch{setMessages(null);setOther(null);setError(t('無法讀取交付紀錄，請重新整理。','Unable to load receipts. Refresh to retry.'));}
  finally{setBusy(false);}
 }
 useEffect(()=>{void refresh()},[replyId,userId,replySender,blocked]);
 const state=messages&&other?projectDelivery(messages,userId,other):null;
 async function submit(kind:'delivery'|'receipt',value:string){
  if(blocked||busy||!state)return;
  if(!window.confirm(kind==='delivery'?t('確認將這筆交付聲明傳給對方？','Send this delivery statement to your partner?'):t('確認你已實際收到並檢查這個版本？','Confirm you received and reviewed this exact version?')))return;
  setBusy(true);setError('');
  try{await sendNeedMessage(replyId,userId,encodeDelivery(kind,value));if(kind==='delivery')setDescription('');await refresh();}
  catch{setError(t('送出未確認，請先重新整理再重試。','Submission not confirmed. Refresh before retrying.'));setMessages(null);setOther(null);}
  finally{setBusy(false);}
 }
 return <details className="gn-line-exchange"><summary>{t('合作交付與雙方驗收','Delivery and mutual receipts')}</summary>
 <p>{t('這裡記錄雙方聲明與確認，非獨立履約證明；不代管檔案、金錢或權利。無償合作可說明本方無需交付。','Record participant statements and acknowledgements, not independent proof; no file, money or rights custody. For free work, declare no delivery required if applicable.')}</p>
 {state&&<><p role="status">{state.complete?t('雙方已確認收到目前版本','Both parties acknowledged the current versions'):t('尚未完成雙方驗收','Awaiting mutual acknowledgement')}</p>
 <p>{t('我的交付：','My delivery: ')}{state.mine?.description||t('尚未送出','Not submitted')}{state.mineReceived?' ✓':''}</p>
 <p>{t('對方交付：','Partner delivery: ')}{state.theirs?.description||t('尚未送出','Not submitted')}{state.theirsReceived?' ✓':''}</p>
 {!blocked&&<><label>{t('交付內容、版本或驗收證據','Deliverable, version or evidence')}<textarea value={description} maxLength={1000} rows={3} onChange={e=>setDescription(e.target.value)}/></label>
 <button type="button" disabled={busy||!description.trim()} onClick={()=>void submit('delivery',description)}>{state.mine?t('送出新版交付（須重新驗收）','Submit new version (requires new receipt)'):t('送出交付紀錄','Submit delivery')}</button>
 {state.theirs&&!state.theirsReceived&&<button type="button" disabled={busy} onClick={()=>void submit('receipt',state.theirs.id)}>{t('確認收到對方這個版本','Acknowledge partner version')}</button>}</>}
 </>}
 {error&&<p role="alert">{error}</p>}
 <button type="button" disabled={busy} onClick={()=>void refresh()}>{t('重新讀取交付紀錄','Refresh receipts')}</button>
 </details>;
}
