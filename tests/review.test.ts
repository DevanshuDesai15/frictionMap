import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSnapshotGate} from '../lib/report-refresh';
import {normalizeDraft,matchesProcess,demo} from '../lib/data';
test('older refresh cannot hide a report after publication',()=>{
 const gate=createSnapshotGate();const inFlight=gate.begin();gate.invalidate();
 assert.equal(gate.isCurrent(inFlight),false);
 const next=gate.begin();assert.equal(gate.isCurrent(next),true);
});
test('out-of-order fetch responses cannot replace the latest snapshot',()=>{
 const gate=createSnapshotGate();const first=gate.begin();const second=gate.begin();
 assert.equal(gate.isCurrent(first),false);assert.equal(gate.isCurrent(second),true);
});
test('normalization cleans text without discarding useful non-English words',()=>{
 const d=normalizeDraft({...demo[0],obstacle:'  café\u200b refund  ',resolution:'  photos  ',exception:'   '});
 assert.equal(d.obstacle,'café refund');assert.equal(d.resolution,'photos');assert.equal(d.exception,'');
});
test('search matches tokens regardless of order or whitespace',()=>{
 assert.equal(matchesProcess(' deposit TEXAS '),true);assert.equal(matchesProcess('texas deposit'),true);assert.equal(matchesProcess('passport texas'),false);
});
