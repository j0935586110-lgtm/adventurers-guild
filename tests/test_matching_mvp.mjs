import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const lib=readFileSync('src/lib/needs.ts','utf8');
const ui=readFileSync('src/components/GuildNeeds.tsx','utf8');
const migration=readFileSync('supabase/migrations/20261112063358_guild_needs_matching_20261112.sql','utf8');
test('task discovery uses backend category, city and keyword filters',()=>{
 assert.match(ui,/listPublishedNeeds\(\{kind,keyword:applied.keyword,city:applied.city\}\)/);
 assert.match(lib,/\.eq\('status','published'\)/);
 assert.match(lib,/\.ilike\('title'/);
});
test('owner records independent of public search; drafts recoverable',()=>{
 assert.match(lib,/listMyNeeds\(ownerId:string\)/);
 assert.match(ui,/listMyNeeds\(user.id\)/);
 assert.match(ui,/ownNeeds.find\(n=>n.id===r.need_id\)/);
 assert.match(ui,/公開草稿/);
});
test('mutations require readback and old state for transitions',()=>{
 for(const name of ['closeNeed','replyToNeed','decideReply']){
  const f=lib.split('export async function '+name)[1].split('export async function ')[0];
  assert.match(f,/\.select\(/);assert.match(f,/\.single\(\)/);assert.match(f,/if\(error\|\|/);
 }
 assert.match(lib,/\.eq\('status','sent'\)\.select/);
 assert.match(lib,/\.eq\('status','published'\)\.select/);
});
test('existing database policies disallow self application, duplicate and anonymous write',()=>{
 assert.match(migration,/unique\(need_id,sender_id\)/);
 assert.match(migration,/n.owner_id<>\(select auth.uid\(\)\)/);
 assert.match(migration,/for insert to authenticated with check/);
 assert.match(migration,/old.status <> 'sent'/);
});
