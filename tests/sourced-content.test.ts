import { test } from 'node:test';
import assert from 'node:assert/strict';
import { officialGuidance, publicAccounts } from '../lib/sourced-content';
test('reference entries retain provenance and remain outside the report data model',()=>{
 for(const item of [...officialGuidance,...publicAccounts]){
  assert.ok(new URL(item.url).protocol==='https:');
  assert.ok(item.publisher && item.summary && item.step);
  assert.equal('days' in item,false);
  assert.equal('created_at' in item,false);
 }
 for(const item of officialGuidance)assert.equal(item.kind,'official');
 for(const item of publicAccounts){assert.equal(item.kind,'external-account');assert.ok(item.sourceTitle && item.outcome);}
});
