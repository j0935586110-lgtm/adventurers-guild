// Append-only, authenticated chat receipts; not payment, escrow or ownership proof.
export const PREFIX='guild.exchange.event/1:';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function encodeDelivery(kind,value){
 if(kind==='delivery'){
  if(typeof value!=='string'||!value.trim()||value.trim().length>1000)throw Error('invalid delivery');
  value=value.trim();
 }else if(kind==='receipt'){
  if(typeof value!=='string'||!uuid.test(value))throw Error('invalid receipt target');
 }else throw Error('invalid event');
 const content=PREFIX+JSON.stringify(kind==='delivery'?{kind,description:value}:{kind,deliveryId:value});
 if(content.length>1500)throw Error('delivery message too long');
 return content;
}
export function decodeDelivery(content){
 if(typeof content!=='string'||!content.startsWith(PREFIX)||content.length>1500)return null;
 try{
  const x=JSON.parse(content.slice(PREFIX.length));
  if(x?.kind==='delivery'&&typeof x.description==='string'&&x.description.trim()&&x.description.trim().length<=1000)return {kind:x.kind,description:x.description.trim()};
  if(x?.kind==='receipt'&&typeof x.deliveryId==='string'&&uuid.test(x.deliveryId))return {kind:x.kind,deliveryId:x.deliveryId};
 }catch{}
 return null;
}
// Server message identity is authoritative; ignore any claimed sender in content.
export function projectDelivery(messages,me,other){
 const parties=new Set([me,other]);
 if(parties.size!==2||!me||!other)return {mine:null,theirs:null,mineReceived:false,theirsReceived:false,complete:false};
 const current=new Map(),receipts=new Set(),seen=new Set();
 const ordered=[...messages].sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at)||String(a.id).localeCompare(String(b.id)));
 for(const m of ordered){
  if(!parties.has(m.sender_id)||!uuid.test(m.id)||!Number.isFinite(Date.parse(m.created_at))||seen.has(m.id))continue;
  seen.add(m.id);
  const e=decodeDelivery(m.content);
  if(e?.kind==='delivery')current.set(m.sender_id,{id:m.id,description:e.description});
  if(e?.kind==='receipt'){
   const peer=m.sender_id===me?other:me;
   if(current.get(peer)?.id===e.deliveryId)receipts.add(e.deliveryId);
  }
 }
 const mine=current.get(me)||null,theirs=current.get(other)||null;
 const mineReceived=!!mine&&receipts.has(mine.id),theirsReceived=!!theirs&&receipts.has(theirs.id);
 return {mine,theirs,mineReceived,theirsReceived,complete:mineReceived&&theirsReceived};
}
