import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
const desk=read('src/components/GuildDesk.tsx','utf8');
const needs=read('src/components/GuildNeeds.tsx','utf8');
test('human workspace reuses member task workflow and gates it by user',()=>{
 assert.match(desk,/user\?<GuildNeeds key=\{user.id\}.*deskOnly/);
 assert.match(desk,/href="\/matching\?intent=post"/);
 assert.match(desk,/href="\/matching"/);
 assert.match(needs,/deskOnly\|\|new URLSearchParams/);
 assert.match(needs,/!deskOnly&&<>/);
 assert.match(needs,/myLoading\?<p role="status"/);
 assert.match(needs,/myError\?<\>/);
});
test('forum uses actual public NodeBB gateway with honest loading and failure',()=>{
 assert.match(desk,/fetch\('\/api\/community\?view=recent'/);
 assert.match(desk,/forumError\?/);
 assert.match(desk,/topics===null/);
 assert.match(desk,/\/community\/topic\//);
 assert.match(desk,/setTopics\(d.topics.filter/);
});
test('workspace is a real SPA route and discoverable',()=>{
 assert.ok(JSON.parse(read('vercel.json','utf8')).rewrites.some(r=>r.source==='/desk'));
 assert.match(read('src/App.tsx','utf8'),/\(window\.location\.pathname === '\/' \|\| window\.location\.pathname === '\/desk'\) \? <GuildDesk/);
 assert.match(read('src/components/GuildMatching.tsx','utf8'),/href="\/desk">我的工作台/);
});
