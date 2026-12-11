import test from 'node:test';
import assert from 'node:assert/strict';
import {processes,getProcess,demoStorageKey,checklistKey,reportPayload} from '../lib/processes';
test('three independently scoped guides have complete steps and traceable accounts',()=>{
 assert.equal(processes.length,3);assert.equal(new Set(processes.map(p=>p.id)).size,3);
 for(const p of processes){assert.equal(p.steps.length,5);assert.ok(p.accounts.length>=2);assert.ok(p.checklist.length);for(const a of p.accounts){assert.ok(p.steps.some(s=>s.title===a.step));assert.ok(a.url.startsWith('https://'));}for(const r of p.references)assert.ok(p.steps.some(s=>s.title===r.step));}
});
test('guide storage and submitted report payloads stay isolated',()=>{
 assert.equal(new Set(processes.map(p=>demoStorageKey(p.id))).size,3);assert.equal(new Set(processes.map(p=>checklistKey(p.id))).size,3);
 const draft={step:2,days:4,obstacle:'Waiting for a response',resolution:'',exception:'',outcome:'pending' as const};
 for(const p of processes)assert.equal(reportPayload(p.id,draft).process_id,p.id);
 assert.throws(()=>reportPayload('unknown',draft));assert.equal(getProcess('unknown').id,'texas-security-deposit');
 assert.equal(demoStorageKey(processes[0].id),'frictionmap-demo');assert.equal(checklistKey(processes[0].id),'security-deposit');
});
