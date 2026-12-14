import test from 'node:test';
import assert from 'node:assert/strict';
import {encodeDelivery,decodeDelivery,projectDelivery} from '../packages/exchange/delivery.mjs';
const id=n=>'10000000-0000-4000-8000-'+String(n).padStart(12,'0');
const m=(n,s,kind,v)=>({id:id(n),sender_id:s,created_at:new Date(1700000000000+n*1000).toISOString(),content:encodeDelivery(kind,v)});
const a=m(1,'a','delivery','網站模板 @ commit'),b=m(2,'b','delivery','工作流 @ commit');
const ackA=m(3,'b','receipt',a.id),ackB=m(4,'a','receipt',b.id);
test('both authenticated members must acknowledge each current delivery',()=>{
 assert.equal(projectDelivery([a,b,ackA],'a','b').complete,false);
 assert.equal(projectDelivery([ackB,b,ackA,a],'a','b').complete,true);
 assert.equal(projectDelivery([a,b,ackA,ackB],'b','a').complete,true);
});
test('self, stranger, early and wrong-version acknowledgement cannot complete',()=>{
 const self=m(5,'a','receipt',a.id),stranger=m(6,'c','receipt',b.id),early=m(0,'a','receipt',b.id);
 for(const events of [[a,b,self,ackB],[a,b,ackA,stranger],[early,a,b,ackA],[a,b,ackA,m(7,'a','receipt',id(99))]])
 assert.equal(projectDelivery(events,'a','b').complete,false);
});
test('revision invalidates only the acknowledgement of the replaced version',()=>{
 const revised=m(5,'a','delivery','新版');
 const state=projectDelivery([a,b,ackA,ackB,revised],'a','b');
 assert.equal(state.complete,false);assert.equal(state.mineReceived,false);assert.equal(state.theirsReceived,true);
 assert.equal(projectDelivery([a,b,ackA,ackB,revised,m(6,'b','receipt',revised.id)],'a','b').complete,true);
});
test('malformed payload, claimed sender, and overlong content fail closed',()=>{
 assert.equal(decodeDelivery('普通訊息'),null);assert.equal(decodeDelivery('guild.exchange.event/1:{broken'),null);
 assert.throws(()=>encodeDelivery('receipt','bad-id'));assert.throws(()=>encodeDelivery('delivery','x'.repeat(1001)));
 const fake={...ackA,sender_id:'a'};
 assert.equal(projectDelivery([a,b,fake,ackB],'a','b').complete,false);
});
