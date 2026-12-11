import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aggregate, demo, validateDraft } from '../lib/data';
test('empty samples do not fabricate statistics',()=>assert.deepEqual(aggregate([]),{count:0,median:null,resolved:0,byStep:[0,0,0,0,0]}));
test('counts and median are derived from reports',()=>{const a=aggregate(demo);assert.equal(a.count,3);assert.equal(a.median,24);assert.equal(a.resolved,2);assert.deepEqual(a.byStep,[0,0,2,1,0]);assert.equal(aggregate(demo.slice(0,2)).median,18);});
test('invalid reports are rejected',()=>{const d=demo[0];assert.equal(validateDraft(d),null);for(const days of [-1,1.5,3651,NaN])assert.ok(validateDraft({...d,days}));assert.ok(validateDraft({...d,step:5}));assert.ok(validateDraft({...d,obstacle:' '}));});

test('blank duration and invisible-only stories never enter aggregates',()=>{
 assert.ok(validateDraft({...demo[0],days:NaN}));
 assert.ok(validateDraft({...demo[0],obstacle:'\u200b'.repeat(5)}));
 assert.ok(validateDraft({...demo[0],obstacle:'!!!!!'}));
 assert.equal(validateDraft({...demo[0],days:0}),null);
});
