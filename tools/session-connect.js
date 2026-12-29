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
 if(i.type==='activity'){e.notes=i.text||'';e.url=i.url||'';e.label=i.label||'';e.images=C.clone(i.images||[]);e.attachments=C.clone(i.attachments||[]);e.slides=i.slides||'';e.inventory=i.inventory||'';}
 else if(i.type==='text')e.notes=i.text||'';else if(i.type==='link'){e.url=i.url||'';e.label=i.title||'Open resource'}else if(i.type==='image'&&/^data:image\/(png|jpeg|gif|webp);base64,/.test(i.data||''))e.images.push(i.data);else if(i.data){const b=i.data.split(',')[1];if(b)e.attachments.push({name:i.name||'Attachment',data:'data:application/octet-stream;base64,'+b})}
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
// Reverse copy: keep one complete classroom item in the bank, independent of this
// session. Never copy teacher-only notes or group-specific homework status.
const bank=E('dialog',null,'gateway-pack-picker');bank.dataset.courseAdded='';bank.setAttribute('aria-labelledby','gateway-bank-title');
const bankTitle=E('h2','Add to Monthly Teaching Pack');bankTitle.id='gateway-bank-title';
const bankSummary=E('p','','picker-empty'),bankStatus=E('p','','picker-empty');bankStatus.setAttribute('role','status');
const bankPack=C.select([['','Choose Monthly Teaching Pack']],'');
const bankSlot=C.select([['','Choose week and session'],...Array.from({length:8},(_,i)=>[String(i),'Week '+(Math.floor(i/2)+1)+' · Session '+(i%2+1)])],'');
const bankFields=E('div',null,'picker-fields');bankFields.append(C.label('Monthly Teaching Pack',bankPack),C.label('Week and session',bankSlot));
const bankCat=E('p','','picker-count');
const bankActions=E('div',null,'picker-actions'),bankCancel=B('Cancel',()=>bank.close()),bankAdd=B('Add to pack',copyToPack,'primary');
bankActions.append(bankCancel,bankAdd);bank.append(bankTitle,bankSummary,bankFields,bankCat,bankStatus,bankActions);document.body.append(bank);
let bankEntry=null,bankKey='',bankTrigger=null,bankPending=false,lastBankPack='',lastBankSlot='';
const monthNames=['October','November','December','January','February','March','April','May','June'];
const slotName=v=>'Week '+(Math.floor(Number(v)/2)+1)+' · Session '+(Number(v)%2+1);
const monthLabel=n=>{const title=C.work.mosaic?.terms?.[Math.floor((n-1)/3)]?.packs?.[(n-1)%3];return title&&!/^Pack \d+$/i.test(title)?title:monthNames[n-1]};
const newPackTitle=n=>monthLabel(n)+' — '+C.work.config.course;
const materialTitle=e=>e.title.trim()||e.notes.trim().split('\n')[0].slice(0,75)||e.url||e.attachments[0]?.name||'Classroom material';
function bankValid(){return !!bankEntry&&!!bankPack.value&&/^[0-7]$/.test(bankSlot.value);}
function bankState(){bankAdd.disabled=bankPending||!bankValid();bankCancel.disabled=bankPending;bankPack.disabled=bankSlot.disabled=bankPending;}
bankPack.onchange=()=>{bankStatus.textContent='';bankState()};
bankSlot.onchange=()=>{bankStatus.textContent='';bankState()};
bank.addEventListener('cancel',e=>{if(bankPending)e.preventDefault()});
bank.addEventListener('close',()=>{bankEntry=null;bankTrigger?.focus();bankTrigger=null;});
function fillBankPacks(){
 const packs=C.work.packs,items=[['','Choose Monthly Teaching Pack']];
 for(let n=1;n<=9;n++){
  const matches=packs.filter(p=>Number(p.cycle)===n);
  if(matches.length)for(const p of matches)items.push([p.id,p.title]);
  else items.push(['new:'+n,'Create '+newPackTitle(n)]);
 }
 bankPack.replaceChildren(...items.map(([v,t])=>{const o=E('option',t);o.value=v;return o}));
 const preferred=lastBankPack||selectedPack||packs.find(p=>String(p.cycle)===cycle.value)?.id||'new:'+cycle.value;
 bankPack.value=items.some(([v])=>v===preferred)?preferred:'';
}
async function openBank(entry,key,trigger){
 if(busy||opening||bank.open||picker.open||!editing)return;
 if(!visibleContent(entry)){note('Add some classroom content before copying this item.');return}
 opening=true;
 try{
  await C.refresh();if(!editing)return;
  bankEntry=entry;bankKey=key;bankTrigger=trigger;
  bankSummary.textContent=materialTitle(entry);
  bankCat.textContent='Area: '+(C.cats[entry.category||C.defaultCat[key]]||entry.category||key);
  fillBankPacks();bankSlot.value=lastBankSlot||(/^[0-7]$/.test(q.get('slot')||'')?q.get('slot'):'');
  bankStatus.textContent='Teacher notes and homework status are not copied.';bankState();bank.showModal();
 }catch(error){console.error(error);note('Could not open the Monthly Teaching Pack. Please try again.');}finally{opening=false;}
}
// Compare full visible content, not just the reference: an edited variant may
// legitimately be kept alongside the original. No duplicate within the same slot.
function bankSignature(e){return JSON.stringify([e.title,e.notes,e.url,e.label,e.images,e.attachments,e.slides]);}
function buildBankItem(e,cat,slot){
 return {type:'activity',title:materialTitle(e),text:e.notes,url:e.url,label:e.label,images:C.clone(e.images),attachments:C.clone(e.attachments),slides:e.slides,inventory:e.inventory||'',activityRef:C.activityKey(cat,e),slot};
}
async function copyToPack(){
 if(bankPending||busy||!bankValid())return;
 const entry=bankEntry,cat=entry.category||C.defaultCat[bankKey],slot=Number(bankSlot.value),destination=bankPack.value;
 if(!visibleContent(entry)){bankStatus.textContent='Add some classroom content before copying.';return}
 const item=buildBankItem(entry,cat,slot);
 bankPending=busy=true;bankState();showState();bankStatus.textContent='Saving material…';
 let savedPackId='',savedTitle='',duplicate=false,linkedRef=item.activityRef;
 try{
  await C.mutate(c=>{
   let pack=c.packs.find(p=>p.id===destination);
   if(destination.startsWith('new:')){
    const n=Number(destination.slice(4));if(!Number.isInteger(n)||n<1||n>9)throw Error('Invalid month.');
    // Another tab may already have created a pack for this cycle.
    const existing=c.packs.filter(p=>Number(p.cycle)===n);
    if(existing.length)throw Error('A pack for this month now exists. Reopen the chooser to select it.');
    pack={id:C.uid(),title:newPackTitle(n),cycle:n,pack:{level:c.config.band,number:Math.max(0,...c.packs.map(p=>Number(p.pack.number)||0))+1,sections:{}}};c.packs.push(pack);
   }
   if(!pack)throw Error('The selected pack no longer exists. Reopen the chooser.');
   const list=pack.pack.sections[cat]||(pack.pack.sections[cat]=[]);
   const signature=bankSignature(makeEntry(item,cat));
   const existing=list.find(i=>i&&itemSlot(i)===String(slot)&&bankSignature(makeEntry(i,cat))===signature);
   duplicate=!!existing;if(duplicate)linkedRef=C.packActivityKey(cat,existing);else list.push(item);
   savedPackId=pack.id;savedTitle=pack.title;
  });
  // Keep the session linked to the reusable activity, but do not save or
  // publish the session itself, change its date, or relocate the original item.
  if(!entry.activityRef){entry.activityRef=linkedRef;changed();}
  lastBankPack=savedPackId;lastBankSlot=String(slot);bank.close();
  msg.textContent=(duplicate?'Already in ':'Added to ')+savedTitle+' · '+slotName(slot)+'. '+(C.memoryOnly?'Browser storage unavailable. Download course-data.js before leaving this page.':'Save or publish your session to download the updated course-data.js, or export from the Teacher Workspace.');
  note((duplicate?'Already in ':'Copied to ')+savedTitle+' · '+slotName(slot)+(duplicate?'. No duplicate added.':'. Your session is unchanged.'));
 }catch(error){console.error(error);bankStatus.textContent=error.message||'Could not copy the material. Please try again.';}
 finally{bankPending=busy=false;bankState();showState();}
}
window.GatewayMaterialPicker={attachExport(actions,entry,key,block){
 const b=B('Add to Monthly Teaching Pack',()=>openBank(entry,key,b),'minor');b.dataset.courseAdded='';b.disabled=!visibleContent(entry);
 // Update without rerendering while the teacher is typing.
 block.addEventListener('input',()=>{b.disabled=!visibleContent(entry)});
 actions.append(b);
},attach(content,key,name){
 const row=E('div',null,'section-pack-import');row.dataset.courseAdded='';const b=B('Add from Monthly Teaching Pack',()=>openPicker(key,name));b.setAttribute('data-pack-target',key);b.setAttribute('aria-label','Add from Monthly Teaching Pack to '+name);row.append(b);content.append(row);
}};
document.querySelector('.panel')?.prepend(panel);
function applyGroup(){data.level=C.work.config.course+' · '+C.groups().find(g=>g.id===group.value).name;render()}group.onchange=applyGroup;if(!found||copyId)applyGroup();else render();
// New and duplicate actions must not overwrite previously registered records.
for(const key of ['new','duplicate']){const original=$(key).onclick;$(key).onclick=()=>{const before=data;original();if(data!==before){id=null;history.replaceState(null,'','?group='+encodeURIComponent(group.value));showState();msg.textContent='New session — save or publish when ready.';applyGroup()}}}
})();
