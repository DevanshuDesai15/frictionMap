import type {Guide} from './processes';

export const blankGuide:Guide={id:'',name:'',title:'',region:'',category:'',intro:'',scope:'',source:'',publisher:'',exception:'',exceptionSource:'',terms:[],steps:[{title:'',detail:'',url:''}],checklist:[{id:'item-1',label:''}],references:[],accounts:[]};
export const slugify=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export function safeUrl(s:string){
 try {const u=new URL(s);return /^https:\/\//.test(s)&&!u.username&&!u.password&&!/\s/.test(s)} catch{return false}
}
export function prepare(g:Guide):Guide{
 const steps=g.steps.map(s=>({...s,url:s.url?.trim()||g.source}));
 return {...g,steps,exceptionSource:g.exceptionSource||g.source,
 references:steps.map((s,i)=>({id:'ref-'+i,title:s.title,step:s.title,summary:s.detail,publisher:g.publisher,reference:s.title,url:s.url})),
 checklist:g.checklist.map((c,i)=>({id:'item-'+i,label:c.label}))};
}
export function problem(g:Guide){
 if(!g.id||slugify(g.id)!==g.id)return 'Use a lowercase guide ID with words separated by hyphens.';
 if([g.name,g.title,g.region,g.category,g.intro,g.scope,g.publisher,g.exception].some(s=>!s.trim()))return 'Complete the guide details and exception before review.';
 if(!g.steps.length||g.steps.some(s=>!s.title.trim()||!s.detail.trim())||new Set(g.steps.map(s=>s.title.trim())).size!==g.steps.length)return 'Give every step a unique title and a description.';
 if(!g.checklist.length||g.checklist.some(c=>!c.label.trim()))return 'Complete the checklist.';
 if(![g.source,g.exceptionSource,...g.steps.map(s=>s.url??''),...g.accounts.map(a=>a.url)].every(safeUrl))return 'Use valid HTTPS links for all sources.';
 if(g.accounts.some(a=>![a.title,a.publisher,a.summary,a.outcome,a.sourceTitle].every(s=>s.trim())||!g.steps.some(s=>s.title===a.step)))return 'Complete each public account and choose its matching step.';
}
export function fromAI(raw:unknown):Guide{
 if(!raw||typeof raw!=='object')throw Error();
 const input=raw as Record<string,unknown>;
 const str=(v:unknown)=>typeof v==='string'?v.trim().slice(0,3000):'';
 const list=(v:unknown)=>Array.isArray(v)?v.slice(0,20):[];
 const g={...blankGuide};
 for(const key of ['name','title','region','category','intro','scope','source','publisher','exception','exceptionSource'] as const)g[key]=str(input[key]);
 g.id=slugify(g.name+' '+g.region);
 g.terms=list(input.terms).map(str).filter(Boolean);
 g.steps=list(input.steps).map(s=>({title:str(s?.title),detail:str(s?.detail),url:str(s?.url)}));
 g.checklist=list(input.checklist).map((c,i)=>({id:'item-'+i,label:str(c)}));
 if(!g.name||!g.steps.length||!safeUrl(g.source))throw Error();
 return g;
}
