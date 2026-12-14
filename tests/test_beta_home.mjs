import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {guildRoute} from '../src/lib/guild-routes.mjs';
const src=readFileSync('src/components/GuildDesk.tsx','utf8');
test('beta home has four working paths and explicit agent discovery',()=>{
 for(const [text,href] of [['我想賺錢','/earn'],['我要發任務','/matching?intent=post'],['我要交換資產','/exchange'],['我要找夥伴','/matching'],['連接我的 AI Agent','/agent']]){
  assert.ok(src.includes(text));assert.ok(src.includes('href="'+href+'"'));assert.notEqual(guildRoute(href.split('?')[0]).page,'notfound');
 }
 assert.equal(guildRoute('/desk').page,'home');assert.equal(guildRoute('/index.html').page,'home');
});
