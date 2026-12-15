import test from 'node:test';
import assert from 'node:assert/strict';
import {searchGuides} from '../lib/search';
import {processes,reportPayload} from '../lib/processes';
import terms from '../lib/library-demo.json';
import {aggregate,validateDraft} from '../lib/data';
const guides=processes.map((p,i)=>({...p,terms:terms[i]}));
test('rank ordinary descriptions and keep ambiguous results available',()=>{
 for(const [query,i] of [['My landlord won’t fix the heater',1],['My package never arrived',2],['I moved out and my landlord kept my money',0],['Where is my Amazon refund?',2],['My AC stopped working',1]] as const)
  assert.equal(searchGuides(guides,query)[0]?.id,guides[i].id);
 assert.equal(searchGuides(guides,'refund').length,2);
 assert.deepEqual(searchGuides(guides,'passport renewal'),[]);
 assert.deepEqual(searchGuides(guides,'  '),guides);
});
test('new guide can be discovered and report a sixth step without a code change',()=>{
 const p={...guides[0],id:'new-guide',terms:['lost luggage'],steps:[...guides[0].steps,{title:'Finish',detail:'Done'}]};
 const draft={step:5,days:1,obstacle:'Delayed by one day',resolution:'',exception:'',outcome:'pending' as const};
 assert.equal(searchGuides([...guides,p],'I lost luggage')[0].id,p.id);
 assert.equal(validateDraft(draft,p.steps.length),null);
 assert.ok(validateDraft(draft,5));
 assert.equal(reportPayload(p.id,draft,[p]).process_id,p.id);
 assert.equal(aggregate([],p.steps.length).byStep.length,6);
});
