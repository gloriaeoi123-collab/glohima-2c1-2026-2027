/* Teacher's planned-vs-confirmed tracker. No inference of attendance or homework submission. */
(function(){
'use strict';
const statusLabels={'planned':'Planned · not confirmed','pending':'Pending','done':'Done','homework-planned':'Homework · not confirmed','not-assigned':'Homework · not assigned','assigned':'Homework · not reviewed','reviewed':'Homework · reviewed','earlier':'Earlier plan · removed','unplanned':'Unexpected work covered'};
const doneStates=new Set(['done','reviewed','unplanned']);
const unresolved=new Set(['planned','homework-planned','pending','not-assigned','assigned','earlier']);
function build(c,GC,cycle='',category=''){
 const rows=new Map();
 function record(s,x,status,prior=false){
  if(category&&x.cat!==category)return;
  const title=x.inventory||x.title||GC.cats[x.cat]||'Untitled activity',id=x.activityRef||GC.activityKey(x.cat,{title:x.title||title,inventory:x.inventory});
  let row=rows.get(id);if(!row){row={id,cat:x.cat,title,groups:{}};rows.set(id,row)}
  const cell=row.groups[s.group]||(row.groups[s.group]=[]);
  cell.push({sid:s.id,date:s.lesson?.date||'',number:s.lesson?.number||'',status,prior,homework:!!x.homework,stage:s.status});
 }
 for(const s of c.sessions){
  if(cycle&&Number(s.cycle)!==Number(cycle))continue;
  const current=GC.entryList(s).map(x=>({key:x.key,cat:x.cat,title:x.entry.title,inventory:x.entry.inventory||x.entry.notes?.slice(0,100)||'',activityRef:GC.activityKey(x.cat,x.entry),homework:!!x.entry.homework}));
  const snapshot=Array.isArray(s.coverageSnapshot)?s.coverageSnapshot:[];
  const original=Array.isArray(s.planSnapshot)?s.planSnapshot:[];
  const used=new Set();
  for(const item of current){
   let i=snapshot.findIndex((a,n)=>!used.has(n)&&a.key===item.key&&a.activityRef===item.activityRef);
   if(i<0){const matches=snapshot.map((x,n)=>({...x,n})).filter(x=>!used.has(x.n)&&x.activityRef===item.activityRef);if(matches.length===1)i=matches[0].n;}
   if(i>=0){used.add(i);const a=snapshot[i];record(s,{...item,homework:a.homework},a.status,!s.taught);continue;}
   if(s.taught&&!snapshot.length){record(s,item,s.taughtKeys?.includes(item.key)?item.homework?'reviewed':'done':item.homework?'not-assigned':'pending');}
   else record(s,item,item.homework?'homework-planned':'planned');
  }
  // Confirmed work remains available even if a presentation is revised.
  snapshot.forEach((a,i)=>{if(!used.has(i))record(s,a,a.status,true)});
  for(const a of original){
   const same=current.some(b=>a.activityRef?a.activityRef===b.activityRef:a.key===b.key&&a.title===b.title);
   const covered=snapshot.some(b=>a.activityRef?a.activityRef===b.activityRef:a.key===b.key&&a.title===b.title);
   if(!same&&!covered)record(s,a,'earlier');
  }
  for(const x of (s.extraCoverage||[])){if(s.taught||snapshot.length)record(s,{cat:x.cat,title:x.text,inventory:x.text},'unplanned',!s.taught);}
 }
 const out=[...rows.values()];
 for(const row of out)for(const group of c.config.groups){if(row.groups[group.id])row.groups[group.id].sort((a,b)=>a.date.localeCompare(b.date)||a.number.localeCompare(b.number,undefined,{numeric:true}));}
 return out.sort((a,b)=>(GC.cats[a.cat]||a.cat).localeCompare(GC.cats[b.cat]||b.cat)||a.title.localeCompare(b.title));
}
const isOutstanding=a=>unresolved.has(a.status)||a.prior;
const groupSignature=(row,id)=>[...new Set((row.groups[id]||[]).map(a=>a.status+(a.prior?':reconfirm':'')))].sort().join('|')||'not-planned';
window.GatewayCoverage={statusLabels,doneStates,unresolved,build,isOutstanding,groupSignature};
})();
