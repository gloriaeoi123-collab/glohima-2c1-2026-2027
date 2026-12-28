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
// A single shared picker opens from the chosen lesson section. Its source slot is
// retained between imports; its destination is always the section just selected.
const picker=E('dialog',null,'gateway-pack-picker');picker.dataset.courseAdded='';picker.setAttribute('aria-labelledby','gateway-picker-title');
const pickerTitle=E('h2','');pickerTitle.id='gateway-picker-title';
const packSelect=C.select([['','Choose Monthly Teaching Pack']], '');
const slotSelect=C.select([['','Choose week and session'],...Array.from({length:8},(_,i)=>[String(i),'Week '+(Math.floor(i/2)+1)+' · Session '+(i%2+1)]),['unassigned','Unassigned materials (review)']],q.get('slot')||'');
const fields=E('div',null,'picker-fields');fields.append(C.label('Monthly Teaching Pack',packSelect),C.label('Week and session',slotSelect));
const choices=E('div',null,'picker-choices');
const countLabel=E('p','', 'picker-count');countLabel.setAttribute('aria-live','polite');
const pickerActions=E('div',null,'picker-actions');
let targetKey=null,targetName='',sourcePackId=selectedPack||'',opening=false;
const cancel=B('Cancel',()=>picker.close());
const add=B('Add selected materials',addSelected,'primary');
pickerActions.append(countLabel,cancel,add);picker.append(pickerTitle,fields,choices,pickerActions);document.body.append(picker);
const itemSlot=i=>Number.isInteger(i?.slot)&&i.slot>=0&&i.slot<8?String(i.slot):'unassigned';
const selectedItems=()=>[...choices.querySelectorAll('input:checked')];
function updateSelection(){const n=selectedItems().length;add.disabled=!n;countLabel.textContent=n?n+' selected':'';}
function makeChoices(){
 choices.replaceChildren();const pack=C.work.packs.find(p=>p.id===packSelect.value);slotSelect.disabled=!pack;
 if(!pack){choices.append(E('p',C.work.packs.length?'Choose a Monthly Teaching Pack.':'No Monthly Teaching Packs have been saved yet.','picker-empty'));updateSelection();return}
 const slot=slotSelect.value;if(!slot){choices.append(E('p','Choose the week and session to see its materials.','picker-empty'));updateSelection();return}
 let total=0;
 const keys=[...new Set([...Object.keys(C.cats),...Object.keys(pack.pack.sections||{})])];
 for(const k of keys){
  const all=(pack.pack.sections[k]||[]).filter(e=>e&&(e.title||e.name||e.text||e.url||e.data)&&itemSlot(e)===slot);
  if(!all.length)continue;
  choices.append(E('h3',C.cats[k]||({language:'Language Development',skills:'Skills Development'}[k])||k,'picker-category'));
  for(const item of all){total++;const l=E('label',null,'picker-item'),ch=E('input');ch.type='checkbox';ch._item=item;ch._cat=k;ch.onchange=updateSelection;l.append(ch,E('span',item.title||item.name||item.text?.slice(0,100)||item.url||'Untitled material'));choices.append(l)}
 }
 if(!total)choices.append(E('p',slot==='unassigned'?'No unassigned materials.':'No materials saved for this week and session.','picker-empty'));
 updateSelection();
}
packSelect.onchange=()=>{sourcePackId=packSelect.value;slotSelect.value='';makeChoices()};slotSelect.onchange=makeChoices;
function makeEntry(i,cat){
 const e=blankEntry();e.title=i.title||i.name||C.cats[cat]||'Material';e.category=cat;e.activityRef=C.packActivityKey(cat,i);e.inventory=i.inventory||((cat==='vocabulary'||cat==='flashcard')&&i.type==='text'&&i.text?.length<=300?i.text:i.title)||'';
 if(i.type==='text')e.notes=i.text||'';else if(i.type==='link'){e.url=i.url||'';e.label=i.title||'Open resource'}else if(i.type==='image'&&/^data:image\/(png|jpeg|gif|webp);base64,/.test(i.data||''))e.images.push(i.data);else if(i.data){const b=i.data.split(',')[1];if(b)e.attachments.push({name:i.name||'Attachment',data:'data:application/octet-stream;base64,'+b})}
 return e;
}
function addSelected(){
 const selected=selectedItems();if(!selected.length||!targetKey||!defs.some(([key])=>key===targetKey))return;
 try{
  const entries=selected.map(c=>makeEntry(c._item,c._cat));const destination=targetKey;
  data.sections[destination]=[...(data.sections[destination]||[]).filter(hasContent),...entries];
  picker.close();changed();render();note(entries.length+' material'+(entries.length===1?'':'s')+' added to '+targetName+'. Unsaved changes.');
  document.querySelector('[data-pack-target="'+destination+'"]')?.focus();
 }catch(error){console.error(error);alert('The selected materials could not be imported. Please try again.');}
}
async function openPicker(key,name){
 if(opening||picker.open||!editing)return;opening=true;
 try{
  await C.refresh();if(!editing)return;
  targetKey=key;targetName=name;pickerTitle.textContent='Add to '+name;add.textContent='Add to '+name;
  const old=packSelect.value||sourcePackId;
  const packs=C.work.packs||[];
  packSelect.replaceChildren(...[['','Choose Monthly Teaching Pack'],...packs.map(p=>[p.id,p.title])].map(([value,label])=>{const o=E('option',label);o.value=value;return o}));
  packSelect.value=packs.some(p=>p.id===old)?old:(!old?packs.find(p=>String(p.cycle)===cycle.value)?.id||'':'');
  if(old&&old!==packSelect.value)slotSelect.value='';sourcePackId=packSelect.value;
  makeChoices();picker.showModal();
 }finally{opening=false;}
}
window.GatewayMaterialPicker={attach(content,key,name){
 const row=E('div',null,'section-pack-import');row.dataset.courseAdded='';const b=B('Add from Monthly Teaching Pack',()=>openPicker(key,name));b.setAttribute('data-pack-target',key);b.setAttribute('aria-label','Add from Monthly Teaching Pack to '+name);row.append(b);content.append(row);
}};
document.querySelector('.panel')?.prepend(panel);
function applyGroup(){data.level=C.work.config.course+' · '+C.groups().find(g=>g.id===group.value).name;render()}group.onchange=applyGroup;if(!found||copyId)applyGroup();else render();
// New and duplicate actions must not overwrite previously registered records.
for(const key of ['new','duplicate']){const original=$(key).onclick;$(key).onclick=()=>{const before=data;original();if(data!==before){id=null;history.replaceState(null,'','?group='+encodeURIComponent(group.value));showState();msg.textContent='New session — save or publish when ready.';applyGroup()}}}
})();
