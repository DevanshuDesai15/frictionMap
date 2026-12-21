import test from 'node:test';
import assert from 'node:assert/strict';
import {fromAI,prepare,problem} from '../lib/editor';
import {processes} from '../lib/processes';
test('AI cannot inject accounts or publication state and references follow edits',()=>{
 const g=fromAI({...processes[0],published:true,checklist:['Receipt']});
 assert.deepEqual(g.accounts,[]);assert.ok(!('published' in g));
 g.steps[0].title='Check your receipt';
 const ready=prepare(g);assert.equal(problem(ready),undefined);
 assert.equal(ready.references[0].step,'Check your receipt');
 assert.equal(ready.references[0].url,g.source);
});
test('unsafe URLs and incomplete guides cannot pass review',()=>{
 const g=prepare(processes[1]);
 assert.ok(problem({...g,source:'javascript:alert(1)'}));
 assert.ok(problem({...g,steps:[]}));
 assert.ok(problem({...g,accounts:[{...g.accounts[0],step:'missing'}]}));
 assert.throws(()=>fromAI({name:'Missing evidence',steps:[{}]}));
});
