(() => {
  const KEY='wardMedicationManager.v1';
  const APP_VERSION='1.2.0'; // change this every time you publish an update
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const uid=()=>crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2);
  const today=()=>new Date().toLocaleDateString('en-CA');
  const pad=n=>String(n).padStart(2,'0');
  const empty=()=>({sessions:[],activeSessionId:null,beds:[],drugs:[],orders:[],administrations:[]});
  let db=load(), editingOrder=null, chosen={bedId:'',newName:''};
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||empty()}catch{return empty()}}
  function save(){localStorage.setItem(KEY,JSON.stringify(db));render()}
  function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)}
  const active=()=>db.sessions.find(x=>x.id===db.activeSessionId);
  const beds=()=>db.beds.filter(x=>x.sessionId===db.activeSessionId);
  const orders=()=>db.orders.filter(x=>x.sessionId===db.activeSessionId);
  const admins=()=>db.administrations.filter(x=>orders().some(o=>o.id===x.orderId));
  const drug=id=>db.drugs.find(x=>x.id===id), bed=id=>db.beds.find(x=>x.id===id);
  const oName=o=>o?.drugName||drug(o?.drugId)?.name||'Medication';
  const sortAdm=(a,b)=>(a.date+a.time).localeCompare(b.date+b.time);
  const fmtDate=d=>d?new Date(d+'T00:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'Date not set';
  const fmtTime=t=>{if(!t)return '';const m=String(t).match(/^(\d{1,2}):(\d{2})$/);if(!m)return t;let h=Number(m[1]),ampm=h>=12?'PM':'AM';h=h%12||12;return `${pad(h)}:${m[2]} ${ampm}`};
  const to24=t=>{const m=String(t||'').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);if(!m)return '';let h=Number(m[1])%12;if(m[3].toUpperCase()==='PM')h+=12;return `${pad(h)}:${m[2]}`};
  const localStamp=(date,time)=>new Date(`${date}T${time}:00`);
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=n=>Number(n).toLocaleString(undefined,{maximumFractionDigits:3});
  const dlg=id=>$('#'+id);
  const toMg=(dose,unit)=>dose*(unit==='g'?1000:unit==='mcg'?.001:1);

  function show(view){$$('.view').forEach(x=>x.classList.toggle('active',x.id==='view-'+view));$$('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view===view));window.scrollTo({top:0,behavior:'smooth'})}
  $$('[data-view]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.view)));$$('[data-goto]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.goto)));

  function render(){
    const s=active();
    $('#bottomSessionName').textContent=s?.name||'Untitled';
    const aa=admins(),live=aa.filter(a=>a.status!=='Cancelled');
    $('#statScheduled').textContent=live.length;$('#statGiven').textContent=live.filter(a=>a.status==='Given').length;$('#statPending').textContent=live.filter(a=>a.status==='Pending').length;$('#statDocumented').textContent=live.filter(a=>a.documented).length;
    // Overview: pending doses first, Given doses greyed at the bottom
    const pend=live.filter(a=>a.status==='Pending').sort(sortAdm).slice(0,10);
    const done=live.filter(a=>a.status==='Given').sort((a,b)=>sortAdm(b,a)).slice(0,5);
    const list=[...pend,...done];
    $('#nextList').className=list.length?'stack':'empty';
    $('#nextList').innerHTML=list.length?list.map(a=>adminCard(a,true)).join(''):'No administrations yet.';
    const now=new Date(),soon=new Date(now.getTime()+120*60000);const due=live.filter(a=>a.status==='Pending').sort(sortAdm).filter(a=>{const at=localStamp(a.date,a.time);return at<=soon;});const overdue=due.filter(a=>localStamp(a.date,a.time)<now),upcoming=due.filter(a=>localStamp(a.date,a.time)>=now);const dueRows=[...overdue.map(a=>({a,label:'OVERDUE'})),...upcoming.map(a=>({a,label:'DUE SOON'}))];$('#dueList').className=dueRows.length?'stack':'stack empty';$('#dueList').innerHTML=dueRows.length?dueRows.map(({a,label})=>`<div class="item due-item"><div class="item-main"><div class="item-title">${escape(oName(db.orders.find(o=>o.id===a.orderId)))} · ${escape(db.orders.find(o=>o.id===a.orderId)?.dose??'')} ${escape(db.orders.find(o=>o.id===a.orderId)?.unit||'mg')}</div><div class="item-sub">${escape(bed(db.orders.find(o=>o.id===a.orderId)?.bedId)?.name||'Bed')} · ${fmtDate(a.date)} at ${fmtTime(a.time)}</div></div><span class="due-label ${label==='OVERDUE'?'overdue':''}">${label}</span></div>`).join(''):'No doses due within the next 2 hours.';
    // Pending documentation
    const pd=live.filter(a=>a.status==='Given'&&!a.documented).sort(sortAdm);
    $('#pendingBadge').textContent=pd.length;$('#pendingBadge').classList.toggle('zero',!pd.length);
    $('#pendingList').className=pd.length?'stack':'stack empty';
    $('#pendingList').innerHTML=pd.length?pd.map(a=>adminCard(a,false,true)).join(''):'Nothing waiting for documentation.';
    // Orders
    $('#orderList').className=orders().length?'stack':'stack empty';
    $('#orderList').innerHTML=orders().length?orders().map(o=>{const b=bed(o.bedId);return `<div class="item"><div class="item-main"><div class="item-title">${escape(oName(o))} · ${escape(o.dose)} ${escape(o.unit)}</div><div class="item-sub">${escape(b?.name||'Bed removed')} · ${escape(o.route||'Route not set')} · ${o.volume==null?'Volume unavailable':`${num(o.volume)} mL`} · ${escape(o.frequency||'')} · ${o.adminIds.length} administrations</div></div><div class="item-actions"><button class="small-btn" data-edit-order="${o.id}">Edit</button><button class="small-btn" data-delete-order="${o.id}">Delete</button></div></div>`}).join(''):'No medication orders yet.';
    // Library
    $('#drugList').className=db.drugs.length?'stack':'stack empty';
    $('#drugList').innerHTML=db.drugs.length?db.drugs.map(d=>`<div class="item"><div class="item-main"><div class="item-title">${escape(d.name)}</div><div class="item-sub">${escape(d.description||'No preparation description')} · ${num(d.concentration)} mg/mL ${d.route?'· '+escape(d.route):''}</div></div><div class="item-actions"><button class="small-btn" data-edit-drug="${d.id}">Edit</button><button class="small-btn" data-delete-drug="${d.id}">Delete</button></div></div>`).join(''):'No products in the library.';
    // Schedule
    const bf=$('#scheduleBed'),old=bf.value;
    bf.innerHTML='<option value="">All beds</option>'+beds().map(b=>`<option value="${b.id}">${escape(b.name)}</option>`).join('');bf.value=old;
    const filtered=aa.filter(a=>(!$('#scheduleDate').value||a.date===$('#scheduleDate').value)&&(!bf.value||orders().find(o=>o.id===a.orderId)?.bedId===bf.value)&&(!$('#scheduleStatus').value||a.status===$('#scheduleStatus').value)).sort(sortAdm);
    $('#scheduleList').className=filtered.length?'stack':'stack empty';
    $('#scheduleList').innerHTML=filtered.length?filtered.map(a=>adminCard(a)).join(''):'No administrations match these filters.';
  }

  function adminCard(a,ov=false,pd=false){
    const o=db.orders.find(x=>x.id===a.orderId),b=bed(o?.bedId),given=a.status==='Given';
    const checks=ov?`<label class="chk"><input type="checkbox" data-given="${a.id}" ${given?'checked':''}> Given</label><label class="chk"><input type="checkbox" data-doc="${a.id}" ${a.documented?'checked':''} ${given?'':'disabled'}> Documented</label>`:'';
    const mark=pd?`<button class="small-btn" data-mark-doc="${a.id}">Mark documented</button>`:'';
    const pill=ov||pd?'':`<span class="pill ${a.status.replace(' ',' .')}">${escape(a.status)}</span>`;
    return `<div class="item${ov&&given?' done':''}"><div class="item-main"><div class="item-title">${escape(oName(o))} · ${escape(o?.dose??'')} ${escape(o?.unit||'mg')} ${o?.volume==null?'':`· ${num(o.volume)} mL`}</div><div class="item-sub">${escape(b?.name||'Bed')} · ${fmtDate(a.date)} at ${escape(fmtTime(a.time))} · ${escape(o?.route||'Route not set')}</div><div class="item-sub">${a.documented?'✓ Documented':'Not documented'}${a.notes?' · '+escape(a.notes):''}</div></div><div class="item-actions">${checks}${pill}${mark}<button class="small-btn" data-update-admin="${a.id}">Update</button></div></div>`;
  }

  // One delegated handler for all dynamic buttons / checkboxes
  document.addEventListener('click',e=>{
    const t=e.target.closest('[data-edit-drug],[data-delete-drug],[data-edit-order],[data-delete-order],[data-update-admin],[data-mark-doc]');if(!t)return;const d=t.dataset;
    if(d.editDrug)openDrug(d.editDrug);
    else if(d.deleteDrug){if(confirm('Delete this product from the library? Existing orders keep their saved name and concentration.')){db.drugs=db.drugs.filter(x=>x.id!==d.deleteDrug);save()}}
    else if(d.editOrder)openOrder(d.editOrder);
    else if(d.deleteOrder){if(confirm('Delete this order and all its administration records?')){db.orders=db.orders.filter(x=>x.id!==d.deleteOrder);db.administrations=db.administrations.filter(x=>x.orderId!==d.deleteOrder);save()}}
    else if(d.updateAdmin)openAdmin(d.updateAdmin);
    else if(d.markDoc)setDocumented(d.markDoc,true);
  });
  document.addEventListener('change',e=>{
    const t=e.target,a=t.dataset&&db.administrations.find(x=>x.id===(t.dataset.given||t.dataset.doc));if(!a)return;
    if(t.dataset.given){
      if(t.checked){a.status='Given';a.givenAt=a.givenAt||new Date().toISOString()}
      else{a.status='Pending';a.givenAt=null;a.documented=false;a.documentedAt=null}
      save();
    }else setDocumented(a.id,t.checked);
  });
  function setDocumented(id,v){const a=db.administrations.find(x=>x.id===id);if(!a)return;a.documented=v;a.documentedAt=v?(a.documentedAt||new Date().toISOString()):null;save();if(v)toast('Marked as documented')}

  // Sessions
  $('#sessionBtn')&&( $('#sessionBtn').onclick=openSessions );$('#bottomSessionBtn').onclick=openSessions;function openSessions(){renderSessions();dlg('sessionDialog').showModal()}
  dlg('sessionDialog').addEventListener('click',e=>{if(e.target===dlg('sessionDialog'))dlg('sessionDialog').close()});
  function renderSessions(){$('#sessionList').innerHTML=db.sessions.length?db.sessions.map(s=>`<div class="item"><div class="item-main"><div class="item-title">${escape(s.name)} ${s.id===db.activeSessionId?'<span class="pill Given">Active</span>':''}</div><div class="item-sub">${escape(s.ward||'Ward not specified')} · ${db.beds.filter(b=>b.sessionId===s.id).length} beds</div></div><div class="item-actions"><button class="small-btn" data-switch-session="${s.id}">Open</button></div></div>`).join(''):'<div class="empty">No sessions created.</div>';$$('[data-switch-session]').forEach(b=>b.onclick=()=>{db.activeSessionId=b.dataset.switchSession;save();renderSessions();toast('Active session changed')})}
  $('#sessionForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),s={id:uid(),name:f.get('name').trim()||'Untitled session',ward:f.get('ward').trim(),start:f.get('start'),end:f.get('end'),planned:Number(f.get('planned')||0),notes:f.get('notes')};db.sessions.push(s);db.activeSessionId=s.id;save();e.target.reset();dlg('sessionDialog').close();toast('Ward session created')};

  $('#skipSessionBtn').onclick=()=>{const s={id:uid(),name:'Untitled session',ward:'',start:today(),end:'',planned:0,notes:''};db.sessions.push(s);db.activeSessionId=s.id;save();dlg('sessionDialog').close();toast('Untitled session started')};
  // Drug library (optional)
  $('#addDrugBtn').onclick=()=>openDrug();
  function openDrug(id){const f=$('#drugForm');f.reset();f.elements.id.value=id||'';const d=drug(id);if(d)for(const k of ['name','description','concentration','route','notes'])f.elements[k].value=d[k]??'';$('#drugDialogTitle').textContent=d?'Edit drug product':'Add drug product';dlg('drugDialog').showModal()}
  ['drugDialog','orderDialog','adminDialog','backupDialog'].forEach(id=>dlg(id).addEventListener('click',e=>{if(e.target===dlg(id))dlg(id).close()}));
  $('#drugForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),id=f.get('id'),obj={name:f.get('name').trim(),description:f.get('description'),concentration:Number(f.get('concentration')),route:f.get('route'),notes:f.get('notes')};if(!(obj.concentration>0))return toast('Enter a valid concentration');const old=drug(id);if(old)Object.assign(old,obj);else db.drugs.push({id:uid(),...obj});save();dlg('drugDialog').close()};

  // Orders: step 1 = bed, step 2 = medication + schedule
  ['newOrderBtn','scheduleAddBtn','ordersAddBtn'].forEach(id=>$('#'+id).onclick=()=>openOrder());
  const F=()=>$('#orderForm').elements;
  function setStep(n){$('#stepBed').hidden=n!==1;$('#stepMed').hidden=n!==2;if(n===2)$('#bedChosen').textContent='Bed: '+(chosen.newName||bed(chosen.bedId)?.name||'—')}
  function deriveSched(o){
    if(o.sched)return o.sched;
    const l=o.adminIds.map(i=>db.administrations.find(a=>a.id===i)).filter(Boolean).sort(sortAdm),t=a=>new Date(`${a.date}T${a.time}`).getTime();
    let h=l.length>1?Math.round((t(l[1])-t(l[0]))/36e3)/100:24;if(!(h>0))h=24;
    return {date:l[0]?.date||today(),time:l[0]?.time||'',freq:[6,8,12].includes(h)?String(h):'custom',customHours:h,count:l.length||1};
  }
  function openOrder(id){
    if(!active())return toast('Create a ward session first');
    editingOrder=id||null;const o=db.orders.find(x=>x.id===id),f=$('#orderForm'),x=f.elements;
    f.reset();x.id.value=id||'';chosen={bedId:'',newName:''};
    x.bedId.innerHTML=beds().map(b=>`<option value="${b.id}">${escape(b.name)}</option>`).join('');
    $('#bedPickLabel').hidden=!beds().length;
    $('#drugOptions').innerHTML=db.drugs.map(d=>`<option value="${escape(d.name)}"></option>`).join('');
    if(o){
      chosen.bedId=o.bedId;if(bed(o.bedId))x.bedId.value=o.bedId;
      x.drugName.value=oName(o);x.dose.value=o.dose;x.unit.value=o.unit;x.concentration.value=o.concentration||'';x.route.value=o.route||'';x.instructions.value=o.instructions||'';
      const s=deriveSched(o);x.sDate.value=s.date;x.sTime.value=fmtTime(s.time);x.freq.value=s.freq;x.customHours.value=s.customHours;x.count.value=s.count;
    }else x.sDate.value=today();
    $('#orderDialogTitle').textContent=o?'Edit medication order':'Add medication order';
    setStep(o?2:1);updateVolume();updateSched();dlg('orderDialog').showModal();
  }
  $('#bedNext').onclick=()=>{
    const x=F(),name=x.newBed.value.trim();
    if(name){const same=beds().find(b=>b.name.toLowerCase()===name.toLowerCase());chosen=same?{bedId:same.id,newName:''}:{bedId:'',newName:name}}
    else if(x.bedId.value)chosen={bedId:x.bedId.value,newName:''};
    else return toast('Select a bed or enter a new bed name');
    setStep(2);
  };
  $('#changeBed').onclick=()=>setStep(1);
  $('#orderForm').addEventListener('keydown',e=>{if(e.key==='Enter'&&!$('#stepBed').hidden&&e.target.tagName!=='TEXTAREA'){e.preventDefault();$('#bedNext').click()}});

  function updateVolume(){const x=F(),dose=Number(x.dose.value),c=Number(x.concentration.value);$('#volumePreview').textContent=dose>0&&c>0?`Calculated volume: ${num(toMg(dose,x.unit.value)/c)} mL · ${num(c)} mg/mL`:'Enter a dose and concentration to calculate volume.'}
  function calcDoses(){
    const x=F(),d=x.sDate.value,t=to24(x.sTime.value),n=Math.min(100,Math.max(0,parseInt(x.count.value)||0)),h=x.freq.value==='custom'?Number(x.customHours.value):Number(x.freq.value);
    if(!d||!t||!n||!(h>0))return [];const base=new Date(`${d}T${t}`);if(isNaN(base))return [];
    return Array.from({length:n},(_,i)=>{const z=new Date(base);z.setMinutes(z.getMinutes()+Math.round(h*60*i));return {date:`${z.getFullYear()}-${pad(z.getMonth()+1)}-${pad(z.getDate())}`,time:`${pad(z.getHours())}:${pad(z.getMinutes())}`}});
  }
  function updateSched(){
    $('#customWrap').hidden=F().freq.value!=='custom';const l=calcDoses();
    $('#schedPreview').innerHTML=l.length?`<div class="muted small">${l.length} administration${l.length>1?'s':''} will be created:</div>`+l.map((a,i)=>`<div class="item"><div class="item-main"><div class="item-title">Dose ${i+1}</div><div class="item-sub">${fmtDate(a.date)} at ${fmtTime(a.time)}</div></div></div>`).join(''):'<div class="muted small">Choose a start date, time, frequency and number of doses to preview the schedule.</div>';
  }
  $('#orderForm').addEventListener('input',e=>{
    const n=e.target.name;
    if(['sDate','sTime','freq','customHours','count'].includes(n))updateSched();
    if(['dose','unit','concentration'].includes(n))updateVolume();
    if(n==='drugName'){const m=db.drugs.find(d=>d.name.toLowerCase()===e.target.value.trim().toLowerCase());if(m){const x=F();x.concentration.value=m.concentration;if(!x.route.value)x.route.value=m.route||'';updateVolume()}}
  });

  $('#orderForm').onsubmit=e=>{
    e.preventDefault();const f=e.target;if(!f.reportValidity())return;
    const x=f.elements,name=x.drugName.value.trim(),dose=Number(x.dose.value),unit=x.unit.value,c=Number(x.concentration.value)||null,doses=calcDoses();
    if(!name||!(dose>0))return toast('Check drug name and dose');
    if(!doses.length)return toast('Check the schedule');
    if(!chosen.bedId&&!chosen.newName)return toast('Select or create a bed');
    let bedId=chosen.bedId;
    if(chosen.newName){const nb={id:uid(),sessionId:db.activeSessionId,name:chosen.newName,notes:''};db.beds.push(nb);bedId=nb.id}
    const lib=db.drugs.find(d=>d.name.toLowerCase()===name.toLowerCase());let drugId=lib?.id||null;
    if(x.saveDrug.checked&&!lib&&c){const nd={id:uid(),name,description:'',concentration:c,route:x.route.value,notes:''};db.drugs.push(nd);drugId=nd.id}
    let o=db.orders.find(q=>q.id===editingOrder);
    const prevAdmins=o?o.adminIds.map(i=>db.administrations.find(a=>a.id===i)).filter(Boolean):[];
    if(!o){o={id:uid(),sessionId:db.activeSessionId,adminIds:[]};db.orders.push(o)}
    db.administrations=db.administrations.filter(a=>!o.adminIds.includes(a.id));o.adminIds=[];
    const h=x.freq.value==='custom'?Number(x.customHours.value):Number(x.freq.value);
    Object.assign(o,{bedId,drugId,drugName:name,dose,unit,route:x.route.value,instructions:x.instructions.value,concentration:c,volume:c?toMg(dose,unit)/c:null,frequency:x.freq.value==='custom'?`Every ${h} h`:`${h}-hourly`,start:doses[0].date,end:doses[doses.length-1].date,sched:{date:x.sDate.value,time:x.sTime.value,freq:x.freq.value,customHours:Number(x.customHours.value)||24,count:doses.length}});
    doses.forEach(a=>{const p=prevAdmins.find(q=>q.date===a.date&&q.time===a.time),n={id:p?.id||uid(),orderId:o.id,date:a.date,time:a.time,status:p?.status||'Pending',documented:p?.documented||false,documentedAt:p?.documentedAt||null,givenAt:p?.givenAt||null,notes:p?.notes||''};db.administrations.push(n);o.adminIds.push(n.id)});
    save();dlg('orderDialog').close();toast('Medication order saved');
  };

  // Update administration dialog (for Not Given / Withheld / Cancelled, notes)
  function openAdmin(id){const a=db.administrations.find(x=>x.id===id),o=db.orders.find(x=>x.id===a.orderId),b=bed(o.bedId),f=$('#adminForm');f.reset();f.elements.id.value=id;f.elements.status.value=a.status;f.elements.documented.value=String(!!a.documented);f.elements.notes.value=a.notes||'';$('#adminDetails').textContent=`${oName(o)} · ${b?.name||'Bed'} · ${fmtDate(a.date)} ${fmtTime(a.time)}${o.volume==null?'':` · ${num(o.volume)} mL`}`;dlg('adminDialog').showModal()}
  $('#adminForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),a=db.administrations.find(x=>x.id===f.get('id'));a.status=f.get('status');a.documented=f.get('documented')==='true';a.documentedAt=a.documented?(a.documentedAt||new Date().toISOString()):null;a.givenAt=a.status==='Given'?(a.givenAt||new Date().toISOString()):null;a.notes=f.get('notes');save();dlg('adminDialog').close();toast('Administration updated')};

  $('#scheduleDate').value='';$('#scheduleDate').onchange=render;$('#scheduleBed').onchange=render;$('#scheduleStatus').onchange=render;
  $('#backupBtn').onclick=()=>dlg('backupDialog').showModal();$('#exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`ward-medication-backup-${today()}.json`;a.click();URL.revokeObjectURL(a.href);toast('Backup exported')};
  $('#importFile').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const x=JSON.parse(await file.text());if(!Array.isArray(x.sessions)||!Array.isArray(x.orders)||!Array.isArray(x.administrations))throw Error();if(confirm('Restore this backup? It will replace the data currently stored in this browser.')){db=x;save();dlg('backupDialog').close();toast('Backup restored')}}catch{toast('That backup file is not valid')}e.target.value=''};
  $('#clearBtn').onclick=()=>{if(confirm('Permanently delete all Ward Medication Manager data stored in this browser? Export a backup first if needed.')){db=empty();save();dlg('backupDialog').close();toast('Local data cleared')}};
  if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{}));
  $('#appVersion').textContent=APP_VERSION;
  const tickClock=()=>{const el=$('#dashboardClock');if(el)el.textContent=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});};tickClock();setInterval(tickClock,1000);setInterval(render,60000);
  // Theme follows device preference until the user explicitly toggles it.
  const themeKey='medsTrackerTheme',pref=window.matchMedia('(prefers-color-scheme: dark)');function applyTheme(mode){document.documentElement.dataset.theme=mode;$('#themeToggle').textContent=mode==='dark'?'☀':'◐';$('#themeToggle').title=mode==='dark'?'Switch to light mode':'Switch to dark mode';}applyTheme(localStorage.getItem(themeKey)|| (pref.matches?'dark':'light'));$('#themeToggle').onclick=()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';localStorage.setItem(themeKey,next);applyTheme(next)};pref.addEventListener('change',e=>{if(!localStorage.getItem(themeKey))applyTheme(e.matches?'dark':'light')});
  // Splash screen: brief brand reveal, then application.
  const splash=$('#splash');setTimeout(()=>{splash?.classList.add('hide');setTimeout(()=>splash?.remove(),450)},1100);
  // Avoid browser focus zoom on small devices and ensure fields relinquish focus on outside taps.
  document.addEventListener('focusin',e=>{if(e.target.matches('input,select,textarea'))e.target.classList.add('input-focused')});document.addEventListener('focusout',e=>{if(e.target.matches('input,select,textarea'))e.target.classList.remove('input-focused')});document.addEventListener('pointerdown',e=>{const activeEl=document.activeElement;if(activeEl&&activeEl.matches('input,select,textarea')&&!e.target.closest('input,select,textarea'))activeEl.blur()},{passive:true});
  render();if(!active()&&!db.sessions.length)setTimeout(openSessions,1400);
})();
