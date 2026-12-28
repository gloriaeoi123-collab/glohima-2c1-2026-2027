(async()=>{if(!window.GC?.data||studentOnly||new URLSearchParams(location.search).has('view'))return;await GC.ready;const C=GC,E=C.el,B=C.button,q=new URLSearchParams(location.search);let id=q.get('id'),copyId=q.get('copy'),found=C.work.sessions.find(s=>s.id===(id||copyId)),selectedPack=q.get('pack')||'';if(id&&!found)id=null;if(found){data=normalise(C.clone(found.lesson));editing=true;studentOnly=false;if(copyId){id=null;data.number='';data.date='';}}
const panel=E('section',null,'course-connection session-actions');panel.dataset.courseAdded='';const group=C.select(C.groups().map(g=>[g.id,g.name]),found?.group||q.get('group')||C.groups()[0].id),cycle=C.select(C.cycleOpts(),String(found?.cycle||C.work.packs.find(p=>p.id===selectedPack)?.cycle||C.work.config.initialCycle||1));
const msg=E('p','','small');msg.setAttribute('role','status');const stateLine=E('p','','state-line');const controls=E('div',null,'connect-bar');const actions=E('div',null,'action-row');
let busy=false;
const saveButton=B('Save for editing',()=>saveSession('save'),'save');
const publishButton=B('Publish for students',()=>saveSession('publish'),'publish');
const unpublishButton=B('Unpublish',()=>saveSession('unpublish'),'unpublish');
function current(){return id?C.work.sessions.find(s=>s.id===id):null;}
function showState(){const s=current();const status=s?.status||'draft';stateLine.textContent=!s?'New session — not saved':status==='published'?'Current session — visible to students after upload':status==='archived'?'Previous session — visible to students after upload':'Saved for editing — not listed for students';saveButton.textContent=status==='draft'?'Save for editing':'Save changes';publishButton.hidden=status==='published';publishButton.textContent=status==='archived'?'Make current session':'Publish for students';unpublishButton.hidden=status==='draft';for(const b of [saveButton,publishButton,unpublishButton])b.disabled=busy;}
async function saveSession(action){
 if(busy)return;
 let lesson=null;
 if(action!=='unpublish'){
  if(!data.date||!data.number){alert('Enter the session date and number.');return}
  if(!group.value){alert('Choose a group.');return}
  lesson=snapshot();if(!Object.values(lesson.sections).some(a=>a.length)){alert('Add at least one classroom item.');return}
  lesson.mode='edit';for(const x of C.entryList({lesson}))if(!x.entry.activityRef)x.entry.activityRef=C.activityKey(x.cat,x.entry);
 }
 const selectedGroup=group.value,selectedCycle=Number(cycle.value);
 busy=true;showState();msg.textContent='Saving and preparing your download…';let saved=false;
 try{
  await C.refresh();const old=current();
  if(action==='unpublish'){
   if(!old||old.status==='draft'){msg.textContent='This session is not published.';return}
   if(!confirm('Unpublish this session? It will disappear from the student group page after you upload the course file.'+(dirty?' Unsaved edits remain in this editor.':''))){msg.textContent='No change made.';return}
   const savedCourse=await C.mutate(x=>C.setStatus(x,id,'draft'));saved=true;await C.exportCourse(savedCourse);
   msg.textContent='Unpublished. Upload course-data.js to GitHub. '+(dirty?'Your additional edits are not saved yet.':'');return;
  }
  if(id&&!old){msg.textContent='This saved session no longer exists. Reopen it from the Teacher Workspace.';return}
  if(old&&old.group!==selectedGroup){alert('Duplicate this session to adapt it for another group.');msg.textContent='No change made.';return}
  if(old?.taught&&!confirm('Editing a confirmed session will require reconfirmation. The Coverage Tracker will retain the prior confirmed record. Continue?')){msg.textContent='No change made.';return}
  const sessionId=id||C.uid();
  const payload={...(old||{}),id:sessionId,group:selectedGroup,cycle:selectedCycle,status:old?.status||'draft',taught:false,taughtKeys:[],lesson};
  const savedCourse=await C.mutate(x=>{let i=x.sessions.findIndex(s=>s.id===sessionId);if(i<0)x.sessions.push(payload);else x.sessions[i]=payload;if(action==='publish')C.setStatus(x,sessionId,'published')});
  id=sessionId;saved=true;dirty=false;note('');history.replaceState(history.state,'','?id='+encodeURIComponent(id));
  await C.exportCourse(savedCourse);
  msg.textContent=(current()?.status==='draft'?'Saved for editing.':current()?.status==='published'?'Ready for students as the current session.':'Previous session updated.')+' Upload course-data.js to GitHub.';
 }catch(error){
  console.error(error);msg.textContent=saved?'Saved, but the download could not start. Export from the Teacher Workspace or retry Save changes.':'The session could not be saved. Your content remains open. Please try again.';
 }finally{busy=false;showState();}
}
controls.append(C.label('Group',group),C.label('Planning cycle',cycle));actions.append(saveButton,publishButton,unpublishButton);panel.append(controls,stateLine,actions,msg);showState();msg.textContent='Use either button and upload the downloaded course-data.js to GitHub.';
$('directory').textContent='Teacher Workspace';$('session-tip').textContent='The file tools are optional. For normal session preparation, use the session controls above.';
const detail=E('details');detail.open=!!selectedPack;detail.append(E('summary','Select materials from Monthly Teaching Packs'));
const packSelect=C.select([['','Choose Monthly Teaching Pack'],...C.work.packs.map(p=>[p.id,p.title])],selectedPack);
const slotSelect=C.select([['','Choose week and session'],...Array.from({length:8},(_,i)=>[String(i),'Week '+(Math.floor(i/2)+1)+' · Session '+(i%2+1)]),['unassigned','Unassigned materials (review)']],q.get('slot')||'');
const choices=E('div',null,'choices');
const itemSlot=i=>Number.isInteger(i?.slot)&&i.slot>=0&&i.slot<8?String(i.slot):'unassigned';
function makeChoices(){
 choices.replaceChildren();const pack=C.work.packs.find(p=>p.id===packSelect.value);
 slotSelect.disabled=!pack;
 if(!pack){choices.textContent='No pack selected.';return}
 const slot=slotSelect.value;if(!slot){choices.textContent='Choose the week and session to see its materials.';return}
 if(slot!=='unassigned'){
  const n=Number(pack.cycle),t=Math.floor((n-1)/3),m=(n-1)%3,focus=C.work.mosaic?.terms?.[t]?.focus?.[m]?.[Number(slot)];
  if(focus)choices.append(E('p','Mosaic plan: '+focus,'small'));
 }
 let total=0;
 const known=Object.keys(C.cats),keys=[...new Set([...known,...Object.keys(pack.pack.sections||{})])];
 for(const k of keys){
  const all=(pack.pack.sections[k]||[]).filter(e=>(e.title||e.text||e.url||e.data)&&itemSlot(e)===slot);
  if(!all.length)continue;
  choices.append(E('strong',C.cats[k]||k));
  for(const item of all){total++;const l=E('label',null,'item-choice'),ch=E('input');ch.type='checkbox';ch._item=item;ch._cat=k;const title=E('span',item.title||item.name||item.text?.slice(0,100)||item.url||'Untitled material');l.append(ch,title);choices.append(l)}
 }
 if(!total)choices.append(E('p',slot==='unassigned'?'No unassigned materials.':'No materials selected for this session yet. You can still build a session directly.','small'));
}
packSelect.onchange=()=>{slotSelect.value='';makeChoices()};slotSelect.onchange=makeChoices;
const add=B('Add selected materials to session',()=>{let selected=[...choices.querySelectorAll('input:checked')];if(!selected.length){alert('Select at least one material.');return}let pack=C.work.packs.find(p=>p.id===packSelect.value);for(let c of selected){const i=c._item,cat=c._cat,k=C.sections[cat]||'lab',e=blankEntry();e.title=i.title||i.name||C.cats[cat];e.category=cat;e.activityRef=C.packActivityKey(cat,i);e.inventory=i.inventory||((cat==='vocabulary'||cat==='flashcard')&&i.type==='text'&&i.text?.length<=300?i.text:i.title)||'';if(i.type==='text')e.notes=i.text||'';else if(i.type==='link'){e.url=i.url||'';e.label=i.title||'Open resource'}else if(i.type==='image'&&/^data:image\/(png|jpeg|gif|webp);base64,/.test(i.data||''))e.images.push(i.data);else if(i.data){const b=i.data.split(',')[1];if(b)e.attachments.push({name:i.name||'Attachment',data:'data:application/octet-stream;base64,'+b})}data.sections[k]=data.sections[k].filter(hasContent);data.sections[k].push(e);c.checked=false}cycle.value=String(pack.cycle);changed();render();msg.textContent=selected.length+' material(s) added. Review and adapt the session before saving.'},'primary');detail.append(C.label('Monthly Teaching Pack',packSelect),C.label('Week and session',slotSelect),choices,add);panel.append(detail);document.querySelector('.panel')?.prepend(panel);
function applyGroup(){data.level=C.work.config.course+' · '+C.groups().find(g=>g.id===group.value).name;render()}group.onchange=applyGroup;if(!found||copyId)applyGroup();else render();makeChoices();
// New and duplicate actions must not overwrite previously registered records.
for(const key of ['new','duplicate']){const original=$(key).onclick;$(key).onclick=()=>{const before=data;original();if(data!==before){id=null;history.replaceState(null,'','?group='+encodeURIComponent(group.value));showState();msg.textContent='New session — save or publish when ready.';applyGroup()}}}
})();
