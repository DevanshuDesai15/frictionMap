import type {Guide} from './processes';
const normalize=(s:string)=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim();
const filler=new Set('i my a an the to me for what should do can it is has have been was in on at with of and get back still how from about need help days ago after never not won t us'.split(' '));
export function searchGuides(guides:Guide[],query:string){
 const q=normalize(query);
 if(!q)return guides;
 const words=[...new Set(q.split(' ').filter(w=>!filler.has(w)&&w.length>1))];
 return guides.map(guide=>{
  const heading=normalize([guide.name,guide.category,guide.region,guide.title].join(' ')).split(' ');
  const body=normalize([guide.intro,...guide.steps.map(s=>s.title)].join(' ')).split(' ');
  const hits=(guide.terms??[]).map(normalize).filter(t=>t&&(' '+q+' ').includes(' '+t+' '));
  const score=hits.reduce((n,t)=>n+(t.includes(' ')?12:7),0)+words.reduce((n,w)=>n+(heading.includes(w)?4:body.includes(w)?2:0),0);
  return {guide,score};
 }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).map(r=>r.guide);
}
