// Proposal-only contract. No writes, authorization, ownership transfer, payment or bidding.
const text=(x,max)=>typeof x==='string'&&x.trim().length>0&&x.trim().length<=max;
const integer=x=>Number.isSafeInteger(x)&&x>0;
const types=new Set(['task','digital_asset','physical_item','money']);
const sha=/^[a-f0-9]{40}$/i;
export function validLeg(x){
 if(!x||typeof x!=='object'||!types.has(x.type))return false;
 if(x.type==='money')return x.currency==='TWD'&&integer(x.amount);
 if(!text(x.description,1000))return false;
 if(x.type==='digital_asset'){
  if(!['view','use','copy','license','transfer_rights','integrate'].includes(x.rights))return false;
  if(x.source!==undefined){
   const s=x.source;
   if(!s||s.provider!=='github'||!text(s.repository,150)||!sha.test(s.commit||'')||!/^[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/.test(s.repository))return false;
  }
 }
 return true;
}
export function validateDraft(d,now=Date.now()){
 if(!d||d.schema!=='guild.exchange.draft/1'||d.market!=='TW'||!text(d.title,140))return {ok:false,error:'invalid_draft'};
 if(!['negotiable','fixed','auction'].includes(d.method))return {ok:false,error:'invalid_method'};
 const {offered,requested}=d;
 if(!Array.isArray(offered)||!Array.isArray(requested)||offered.length>8||requested.length>8||offered.length+requested.length===0||![...offered,...requested].every(validLeg))return {ok:false,error:'invalid_exchange_legs'};
 if(d.method==='auction'){
  const a=d.auction;
  if(offered.length!==1||!['digital_asset','physical_item'].includes(offered[0].type)||requested.length!==0||!a||!integer(a.openingBidTwd)||!Number.isFinite(Date.parse(a.endsAt))||Date.parse(a.endsAt)<=now)return {ok:false,error:'invalid_auction_draft'};
 }else if(d.auction!==undefined)return {ok:false,error:'unexpected_auction'};
 return {ok:true,status:'draft_only',requiresExplicitConfirmation:true};
}
