/* Gateway course integration — shared public data, browser working copy. */
(function(){
'use strict';
const data=window.GATEWAY_COURSE;
const clone=x=>JSON.parse(JSON.stringify(x));
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const cats={spark:'The Spark',goals:'Communicative Goals',grammar:'Grammar',vocabulary:'Vocabulary',pronunciation:'Pronunciation',transfers:'Transfers',transformations:'Transformations','word-formation':'Word Formation',upgrading:'Upgrading','lexical-networks':'Lexical Networks','cloze-fragments':'Cloze Fragments',reading:'Reading',listening:'Listening','oral-production':'Oral Production','oral-interaction':'Oral Interaction','writing-assignments':'Writing Assignments','writing-craft':'Writing Craft','writing-boosters':'Writing Boosters',mediation:'Mediation',flashcard:"Today's Flashcard",projects:'Project Paths',curiosity:'Curiosity Starters',floor:'Take the Floor',watch:'Watch, Listen & Respond',run:'Run-through',closing:'Closing Brief',lab:'The Lab',wheel:'The Wheel'};
const sections={spark:'spark',flashcard:'flashcard',projects:'wheel',curiosity:'wheel',floor:'wheel',watch:'wheel',wheel:'wheel',run:'runthrough',closing:'closing'};
const defaultCat={spark:'spark',lab:'lab',flashcard:'flashcard',wheel:'wheel',runthrough:'run',closing:'closing'};
const el=(tag,txt,cls)=>{let a=document.createElement(tag);if(txt!=null)a.textContent=txt;if(cls)a.className=cls;return a};
const button=(txt,fn,cls)=>{let a=el('button',txt,cls);a.type='button';a.onclick=fn;return a};
const link=(txt,href,cls)=>{let a=el('a',txt,cls);a.href=href;return a};
const select=(options,value)=>{let s=el('select');for(const [v,t] of options){let o=el('option',t);o.value=v;s.append(o);}s.value=value;return s};
const label=(txt,control)=>{let l=el('label',txt);l.append(control);return l};
const entryList=s=>Object.entries(s.lesson.sections||{}).flatMap(([k,arr])=>arr.map((e,i)=>({key:k+':'+i,cat:e.category||defaultCat[k],entry:e})));
// Stable cross-group activity identifiers. The initial fingerprint matches copies of older materials.
const norm=v=>String(v||'').trim().replace(/\s+/g,' ').toLowerCase();
function fingerprint(value){let h=2166136261;for(let i=0;i<value.length;i++){h^=value.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);}
function activityKey(cat,e){if(e.activityRef)return e.activityRef;const signature=[cat,norm(e.title||e.inventory),norm(e.notes||e.text),norm(e.url||e.slides),...(e.attachments||[]).map(a=>norm(a.name)+':'+fingerprint(a.data||'')),...(e.images||[]).map(fingerprint)].join('|');return 'activity:'+fingerprint(signature);}
function packActivityKey(cat,i){if(i.activityRef)return i.activityRef;const e={title:i.title||i.name||cats[cat],notes:i.type==='text'?i.text:'',url:i.type==='link'?i.url:'',attachments:[],images:[]};if(i.type==='image'&&/^data:image\/(png|jpeg|gif|webp);base64,/.test(i.data||''))e.images.push(i.data);else if(i.data){let b=i.data.split(',')[1];if(b)e.attachments.push({name:i.name||'Attachment',data:'data:application/octet-stream;base64,'+b});}return activityKey(cat,e);}
const lessonCat=(s)=>[...new Set(entryList(s).map(x=>x.cat).filter(Boolean))];
const prepared=p=>Object.entries(p.pack.sections||{}).flatMap(([cat,arr])=>arr.filter(e=>e.title||e.text||e.url||e.data).map((entry,i)=>({cat,entry,i})));
const publicCourse=x=>{let c=clone(x);for(const s of c.sessions)for(const e of Object.values(s.lesson.sections||{}).flat())e.teacher='';return c};
function valid(x){return x&&x.schema===1&&x.config&&x.config.key===data.config.key&&Array.isArray(x.packs)&&Array.isArray(x.sessions)}
let work=data?clone(data):null, memoryOnly=false, db=null;
async function openDB(){return await new Promise((res,rej)=>{const r=indexedDB.open('GatewayCourse-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('courses');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
function dbGet(){return new Promise((res,rej)=>{const r=db.transaction('courses').objectStore('courses').get(data.config.key);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
function dbSet(v){return new Promise((res,rej)=>{const t=db.transaction('courses','readwrite');t.objectStore('courses').put(v,data.config.key);t.oncomplete=res;t.onerror=()=>rej(t.error)})}
let baseRevision=data?.revision;
async function init(){if(!data)return null;try{db=await openDB();const saved=await dbGet();if(saved&&valid(saved.work)){if(saved.base===data.revision||saved.work.revision===data.revision){work=saved.work;baseRevision=data.revision}else if(confirm('GitHub has a newer/different course file. Keep the work saved in this browser? Cancel loads the published version. Export a backup if unsure.')){work=saved.work;baseRevision=data.revision}else{work=clone(data);baseRevision=data.revision;await dbSet({base:baseRevision,work});}}}catch(e){memoryOnly=true}return work}
const isTeacher=(location.pathname.endsWith("/workspace.html")||location.pathname.endsWith("/coverage.html"))||(location.pathname.includes("/tools/")&&!new URLSearchParams(location.search).has("view"));
const ready=data&&isTeacher?init():Promise.resolve(work);
async function persist(){if(!work)return;work.revision=uid();try{if(db)await dbSet({base:baseRevision,work});else memoryOnly=true}catch(e){memoryOnly=true;alert('Browser storage is unavailable or full. Export the course file immediately; your working copy is still in this tab.')}} 
async function refresh(){if(db&&!memoryOnly){try{let saved=await dbGet();if(saved&&valid(saved.work)&&saved.base===baseRevision)work=saved.work;}catch(e){}}return work}
async function mutate(fn){await refresh();fn(work);await persist();return work}
function download(name,content,type='text/plain'){const a=el('a');const u=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.href=u;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
async function exportCourse(savedSnapshot){if(savedSnapshot===undefined){await refresh();savedSnapshot=work;}let safe=publicCourse(savedSnapshot);download('course-data.js','window.GATEWAY_COURSE = '+JSON.stringify(safe,null,2).replace(/</g,'\\u003c')+';\n','text/javascript');return safe;}
function setStatus(c,id,status){let s=c.sessions.find(x=>x.id===id);if(!s)return;const wasCurrent=s.status==='published';if(status==='published'){if(!s.planSnapshot)s.planSnapshot=entryList(s).map(x=>({key:x.key,cat:x.cat,title:x.entry.title,inventory:x.entry.inventory||'',activityRef:activityKey(x.cat,x.entry),homework:!!x.entry.homework}));for(const other of c.sessions)if(other.group===s.group&&other.id!==s.id&&other.status==='published'){other.status='archived';other.replacedBy=id;}delete s.replacedBy;}s.status=status;if(wasCurrent&&status==='draft'){const prev=sorted(c.sessions.filter(x=>x.group===s.group&&x.status==='archived'&&x.replacedBy===id))[0];if(prev){prev.status='published';delete prev.replacedBy;}}}
function sorted(arr){return [...arr].sort((a,b)=>(b.lesson.date||'').localeCompare(a.lesson.date||'')||String(b.lesson.number||'').localeCompare(String(a.lesson.number||''),undefined,{numeric:true}))}
const base=()=>location.pathname.includes('/tools/')?'../':'./';
const sessionURL=id=>base()+'tools/session.html?view='+encodeURIComponent(id);
const groups=()=>work.config.groups;
const cycleOpts=()=>Array.from({length:9},(_,i)=>[String(i+1),'Cycle '+(i+1)+' · Term '+(Math.floor(i/3)+1)]);
function entriesForGroup(c,g){return sorted(c.sessions.filter(s=>s.group===g&&s.status!=='draft'&&(s.taught||Array.isArray(s.coverageSnapshot)))).flatMap(s=>[...(Array.isArray(s.coverageSnapshot)?s.coverageSnapshot.filter(a=>a.status==='done'||a.status==='reviewed').map(a=>({key:a.key,cat:a.cat,entry:{title:a.title,inventory:a.inventory,activityRef:a.activityRef}})):entryList(s).filter(a=>s.taughtKeys?.includes(a.key))),...(s.extraCoverage||[]).map((a,i)=>({key:'extra:'+i,cat:a.cat,entry:{title:a.text,inventory:a.text}}))].map(a=>({...a,session:s})))}
window.GC={data,ready,clone,uid,cats,sections,defaultCat,el,button,link,select,label,entryList,activityKey,packActivityKey,lessonCat,prepared,publicCourse,mutate,refresh,download,exportCourse,setStatus,sorted,sessionURL,groups,cycleOpts,entriesForGroup,get work(){return work},get memoryOnly(){return memoryOnly}};
})();
