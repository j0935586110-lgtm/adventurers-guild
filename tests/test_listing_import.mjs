import test from 'node:test';
import assert from 'node:assert/strict';
import {parseImport,saveImport,readImport,IMPORT_KEY,IMPORT_TTL} from '../src/lib/listing-import.mjs';
const fixture={schema:'guild.listing-import/1',source:'104',kind:'jobs',title:'測試用技能摘要',description:'這是本機測試資料，並未公開。',city:'台北市'};
const parse=d=>parseImport(JSON.stringify(d));
test('strict import preserves only explicitly supported public listing data',()=>{assert.deepEqual(parse(fixture),fixture);assert.throws(()=>parse({...fixture,email:'private@example.org'}));assert.throws(()=>parse({...fixture,kind:'dating'}));assert.throws(()=>parse({...fixture,source:'unknown'}));assert.throws(()=>parse({...fixture,city:'unknown'}));});
test('invalid and potentially private text is refused',()=>{for(const description of ['私訊 https://example.org','email a@b.com','電話 0912-345-678','身分證 A123456789','Token: secret','短'])assert.throws(()=>parse({...fixture,description}));assert.throws(()=>parseImport('not JSON'));assert.throws(()=>parse({...fixture,title:'x'.repeat(141)}));});
test('tab-local normalized draft expires and is not a published record',()=>{const m=new Map();const s={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};saveImport(s,fixture,100);assert.deepEqual(readImport(s,101),fixture);assert.equal(readImport(s,100+IMPORT_TTL),null);assert.equal(m.has(IMPORT_KEY),false);});
