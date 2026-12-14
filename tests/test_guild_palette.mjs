import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const theme=readFileSync('src/components/guild-workspace-theme.css','utf8');
const tokens=Object.fromEntries([...theme.matchAll(/--guild-([\w-]+):\s*(#[0-9a-f]{6})/gi)].map(m=>[m[1],m[2]]));
function luminance(hex){
 const a=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 return a[0]*.2126+a[1]*.7152+a[2]*.0722;
}
function contrast(a,b){const l=[luminance(tokens[a]),luminance(tokens[b])].sort((a,b)=>b-a);return (l[0]+.05)/(l[1]+.05)}
test('shared palette text contrast meets 4.5:1 for defined pairs',()=>{
 for(const [a,b] of [['ink','bg'],['ink','panel'],['muted','bg'],['muted','panel'],['accent','bg'],['accent','panel'],['on-accent','accent'],['on-accent','hover'],['placeholder','panel'],['ink','inset'],['ink','raised'],['success-ink','success-bg'],['error-ink','error-bg']])assert.ok(contrast(a,b)>=4.5,a+'/'+b+' '+contrast(a,b).toFixed(2));
});
test('interactive borders and focus contrast meet 3:1',()=>{
 for(const [a,b] of [['control-line','panel'],['control-line','bg'],['focus','bg'],['focus','panel']])assert.ok(contrast(a,b)>=3,a+'/'+b+' '+contrast(a,b).toFixed(2));
});
test('both pages import the same palette',()=>{
 for(const p of ['guild-matching.css','guild-agent-market.css'])assert.match(readFileSync('src/components/'+p,'utf8'),/@import "\.\/guild-workspace-theme\.css"/);
});
