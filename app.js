(() => {
  const KEY='wardMedicationManager.v1';
  const SEEDED_KEY='wardMedicationManager.seeded.v1';
  const LIB_NAME_KEY='wardMedicationManager.libraryName.v1';
  const DEFAULT_LIBRARY_NAME='nha-epu';
  const APP_VERSION='2.4.1'; // change this every time you publish an update
  const DEFAULT_DRUGS=[
    {id:'drug-phenytoin',name:'Phenytoin (IV infusion)',description:'250 mg in 5 mL ampoule',concentration:50,concUnit:'mg/mL',route:'IV',notes:'Dilute in 0.9% NaCl only; slow IV'},
    {id:'drug-ceftriaxone',name:'Ceftriaxone',description:'1 g reconstituted to 10 mL',concentration:100,concUnit:'mg/mL',route:'IV',notes:''},
    {id:'drug-ampiclox',name:'Ampiclox (Ampicillin and Cloxacillin)',description:'500 mg reconstituted to 5 mL',concentration:100,concUnit:'mg/mL',route:'IV',notes:''},
    {id:'drug-crystal-pen',name:'Crystal Pen (Benzylpenicillin)',description:'1 MU in 2 mL',concentration:0.5,concUnit:'MU/mL',defaultUnit:'MU',route:'IV',notes:'Prescribe dose in MU (e.g. 1 MU = 2 mL)'},
    {id:'drug-vancomycin',name:'Vancomycin (IV infusion)',description:'1 g reconstituted to 20 mL',concentration:50,concUnit:'mg/mL',route:'IV infusion',notes:'Dilute further prior to IV infusion'},
    {id:'drug-augmentin-10',name:'Augmentin 1.2 g (10 mL)',description:'1.2 g (1200 mg) in 10 mL',concentration:120,concUnit:'mg/mL',route:'IV',notes:'10 mL reconstitution'},
    {id:'drug-augmentin-20',name:'Augmentin 1.2 g (20 mL)',description:'1.2 g (1200 mg) in 20 mL',concentration:60,concUnit:'mg/mL',route:'IV',notes:'20 mL reconstitution'},
    {id:'drug-clindamycin',name:'Clindamycin',description:'300 mg in 2 mL ampoule',concentration:150,concUnit:'mg/mL',route:'IV',notes:'Dilute before administration'},
    {id:'drug-ciprofloxacin',name:'Ciprofloxacin (IV infusion)',description:'200 mg in 100 mL',concentration:2,concUnit:'mg/mL',route:'IV infusion',notes:''},
    {id:'drug-metronidazole',name:'Metronidazole (IV infusion)',description:'500 mg in 100 mL',concentration:5,concUnit:'mg/mL',route:'IV infusion',notes:''},
    {id:'drug-amikacin',name:'Amikacin',description:'500 mg in 2 mL vial',concentration:250,concUnit:'mg/mL',route:'IV',notes:''},
    {id:'drug-unasyn',name:'Unasyn (Ampicillin / Sulbactam)',description:'1.5 g (1500 mg) in 10 mL',concentration:150,concUnit:'mg/mL',route:'IV',notes:''},
    {id:'drug-omeprazole',name:'Omeprazole',description:'40 mg reconstituted to 10 mL',concentration:4,concUnit:'mg/mL',route:'IV',notes:''},
    {id:'drug-iv-pcm',name:'IV Paracetamol',description:'300 mg in 2 mL ampoule',concentration:150,concUnit:'mg/mL',route:'IV',notes:''},
    {id:'drug-dexamethasone',name:'Dexamethasone',description:'4 mg in 1 mL ampoule',concentration:4,concUnit:'mg/mL',route:'IV',notes:''},
    {id:'drug-acyclovir',name:'Acyclovir',description:'500 mg reconstituted to 10 mL',concentration:50,concUnit:'mg/mL',route:'IV',notes:''},
    {id:'drug-meropenem',name:'Meropenem',description:'500 mg reconstituted to 10 mL',concentration:50,concUnit:'mg/mL',route:'IV',notes:''},
    {id:'drug-pip-tazo',name:'Piperacillin / Tazobactam',description:'4.5 g reconstituted to 20 mL',concentration:225,concUnit:'mg/mL',route:'IV',notes:''},
    {id:'drug-ceftazidime',name:'Ceftazidime',description:'1 g reconstituted to 10 mL',concentration:100,concUnit:'mg/mL',route:'IV',notes:''},
    {id:'drug-furosemide',name:'Furosemide',description:'20 mg in 2 mL ampoule',concentration:10,concUnit:'mg/mL',route:'IV',notes:''},
    {id:'drug-cefotaxime',name:'Cefotaxime',description:'1 g reconstituted to 10 mL',concentration:100,concUnit:'mg/mL',route:'IV',notes:''},
    {id:'drug-mannitol-10',name:'Mannitol 10% (IV infusion)',description:'10 g in 100 mL (10%)',concentration:100,concUnit:'mg/mL',route:'IV infusion',notes:''},
    {id:'drug-mannitol-20',name:'Mannitol 20% (IV infusion)',description:'20 g in 100 mL (20%)',concentration:200,concUnit:'mg/mL',route:'IV infusion',notes:''},
    {id:'drug-caffeine-citrate',name:'Caffeine citrate',description:'20 mg/mL',concentration:20,concUnit:'mg/mL',route:'IV',notes:''},
    {id:'drug-diazepam',name:'Diazepam',description:'10 mg in 2 mL ampoule',concentration:5,concUnit:'mg/mL',route:'IV',notes:''}
  ];
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const uid=()=>crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2);
  const today=()=>new Date().toLocaleDateString('en-CA');
  const pad=n=>String(n).padStart(2,'0');
  const empty=()=>({sessions:[],activeSessionId:null,beds:[],drugs:DEFAULT_DRUGS.map(x=>({...x})),orders:[],administrations:[]});
  let librarySourceName=localStorage.getItem(LIB_NAME_KEY)||DEFAULT_LIBRARY_NAME;
  function setLibrarySourceName(name){
    librarySourceName=(name&&String(name).trim())||DEFAULT_LIBRARY_NAME;
    localStorage.setItem(LIB_NAME_KEY,librarySourceName);
  }
  function load(){
    let parsed=null;
    try{parsed=JSON.parse(localStorage.getItem(KEY))}catch{parsed=null}
    if(!parsed)return empty();
    const data={...empty(),...parsed};
    if(!Array.isArray(data.drugs)||(!data.drugs.length&&!localStorage.getItem(SEEDED_KEY))){
      data.drugs=DEFAULT_DRUGS.map(x=>({...x}));
      setLibrarySourceName(DEFAULT_LIBRARY_NAME);
      localStorage.setItem(SEEDED_KEY,'1');
    }
    let renamed=false;
    if(Array.isArray(data.drugs)&&librarySourceName===DEFAULT_LIBRARY_NAME){
      for(const [id,from,to] of [['drug-phenytoin','Phenytoin','Phenytoin (IV infusion)'],['drug-iv-pcm','IV PCM','IV Paracetamol']]){
        const d=data.drugs.find(x=>x.id===id&&x.name===from);if(d){d.name=to;renamed=true}
      }
    }
    if(Array.isArray(data.drugs)&&librarySourceName===DEFAULT_LIBRARY_NAME){
      const cc=data.drugs.find(x=>x.id==='drug-caffeine-citrate');
      if(cc&&Number(cc.concentration)===4){cc.concentration=20;cc.description='20 mg/mL';renamed=true}
      const n=data.drugs.length;data.drugs=data.drugs.filter(x=>!/^drug-artesunate-/.test(x.id));if(data.drugs.length!==n)renamed=true;
    }
    if(renamed){try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}}
    return data;
  }
  function save(){
    localStorage.setItem(SEEDED_KEY,'1');
    localStorage.setItem(KEY,JSON.stringify(db));
    render();
  }
  let db=load(), editingOrder=null, chosen={bedId:'',newName:''}, openBedId=null;
  function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)}
  const active=()=>db.sessions.find(x=>x.id===db.activeSessionId);
  const beds=()=>db.beds.filter(x=>x.sessionId===db.activeSessionId);
  const orders=()=>db.orders.filter(x=>x.sessionId===db.activeSessionId);
  const admins=()=>db.administrations.filter(x=>orders().some(o=>o.id===x.orderId));
  const drug=id=>db.drugs.find(x=>x.id===id), bed=id=>db.beds.find(x=>x.id===id);
  const oName=o=>o?.drugName||drug(o?.drugId)?.name||'Medication';
  const bedTag=b=>`<span class="item-bed">${escape(b?.name||'Bed')}</span><span class="item-slash" aria-hidden="true">/</span>`;
  const sortAdm=(a,b)=>(a.date+a.time).localeCompare(b.date+b.time);
  const fmtDate=d=>d?new Date(d+'T00:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'Date not set';
  const fmtTime=t=>{if(!t)return '';const m=String(t).match(/^(\d{1,2}):(\d{2})$/);if(!m)return t;let h=Number(m[1]),ampm=h>=12?'PM':'AM';h=h%12||12;return `${pad(h)}:${m[2]} ${ampm}`};
  const to24=t=>{const m=String(t||'').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);if(!m)return '';let h=Number(m[1])%12;if(m[3].toUpperCase()==='PM')h+=12;return `${pad(h)}:${m[2]}`};
  const localStamp=(date,time)=>new Date(`${date}T${time}:00`);
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=n=>Number(n).toLocaleString(undefined,{maximumFractionDigits:3});
  const dlg=id=>$('#'+id);
  const toDoseBase=(dose,unit)=>unit==='MU'?dose:dose*(unit==='g'?1000:unit==='mcg'?.001:1);
  const concUnitFor=(unit,matchedDrug)=>matchedDrug?.concUnit||(unit==='MU'?'MU/mL':'mg/mL');

  function show(view){if(view!=='beds')openBedId=null;renderBeds();$$('.view').forEach(x=>x.classList.toggle('active',x.id==='view-'+view));$$('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view===view));window.scrollTo({top:0,behavior:'smooth'})}
  $$('[data-view]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.view==='beds')openBedId=null;b.closest('dialog')?.close();show(b.dataset.view)}));$$('[data-goto]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.goto)));

  function render(){setTimeout(checkAllDone,0);
    const s=active();
    $('#sessionChipName').textContent=s?.name||'Untitled';renderBeds();
    $('#librarySourceLabel').textContent=librarySourceName;
    $('#librarySourceBanner').textContent=librarySourceName;
    const aa=admins(),live=aa.filter(a=>a.status!=='Cancelled');
    $('#startBanner').hidden=orders().length>0;
    $('#statGiven').textContent=live.filter(a=>a.status==='Given').length;$('#statPending').textContent=live.filter(a=>a.status==='Pending').length;$('#statDocumented').textContent=live.filter(a=>a.documented).length;
    // Header progress bars: 7 segments that fill as meds are marked Given
    const gv=live.filter(a=>a.status==='Given').length,tot=live.length;
    let filled=tot?Math.round(gv/tot*7):0;if(gv>0)filled=Math.max(1,filled);if(gv<tot)filled=Math.min(6,filled);
    const bars=$('#givenBars');
    [...bars.children].forEach((el,i)=>el.classList.toggle('on',i<filled));
    bars.setAttribute('aria-valuemax',String(tot));bars.setAttribute('aria-valuenow',String(gv));
    bars.title=tot?`${gv} of ${tot} meds given`:'No meds scheduled';
    // Overview: only pending doses that are overdue or due within the next 2 hours
    const now=new Date(),soon=new Date(now.getTime()+120*60000);
    const dueRows=live.filter(a=>a.status==='Pending').sort(sortAdm).filter(a=>localStamp(a.date,a.time)<=soon);
    $('#dueList').className=dueRows.length?'stack':'stack empty';
    $('#dueList').innerHTML=dueRows.length?byBed(dueRows,a=>bedOfAdm(a),a=>dueCard(a,now),true):'No doses due within the next 2 hours.';
    // Pending documentation
    const pd=live.filter(a=>a.status==='Given'&&!a.documented).sort(sortAdm);
    $$('.pcount').forEach(el=>{el.textContent=pd.length;el.classList.toggle('zero',!pd.length)});
    $('#pendingList').className=pd.length?'stack':'stack empty';
    $('#pendingList').innerHTML=pd.length?byBed(pd,a=>bedOfAdm(a),a=>adminCard(a,true),true):'Nothing waiting for documentation.';
    // Orders
    $('#orderList').className=orders().length?'stack':'stack empty';
    $('#orderList').innerHTML=orders().length?byBed(orders(),o=>o.bedId,o=>{const b=bed(o.bedId);return `<div class="item"><div class="item-main"><div class="item-title">${bedTag(b)}<span>${escape(oName(o))} · ${escape(o.dose)} ${escape(o.unit)}</span></div><div class="item-sub">${escape(o.route||'Route not set')} · ${o.volume==null?'Volume unavailable':`${num(o.volume)} mL`} · ${escape(o.frequency||'')} · ${o.adminIds.length} administrations</div></div><div class="item-actions"><button class="small-btn" data-edit-order="${o.id}">Edit</button><button class="small-btn" data-delete-order="${o.id}">Delete</button></div></div>`}):'No meds yet.';
    // Library
    $('#drugList').className=db.drugs.length?'stack':'stack empty';
    const dq=($('#drugSearch').value||'').trim().toLowerCase(),dl=db.drugs.filter(d=>!dq||(d.name+' '+(d.description||'')).toLowerCase().includes(dq));
    $('#drugList').innerHTML=dl.length?dl.map(d=>{const cu=d.concUnit||'mg/mL';return `<div class="item tap-edit" data-edit-drug="${d.id}"><div class="item-main"><div class="item-title"><span>${escape(d.name)}</span></div><div class="item-sub">${escape(d.description||'No preparation description')} · ${num(d.concentration)} ${escape(cu)} ${d.route?'· '+escape(d.route):''}${d.notes?' · '+escape(d.notes):''}</div></div><div class="item-actions"><button class="small-btn" data-edit-drug="${d.id}">Edit</button><button class="small-btn" data-delete-drug="${d.id}">Delete</button></div></div>`}).join(''):(db.drugs.length?'No drugs match that search.':'No products in the library.');
    // Schedule
    const bf=$('#scheduleBed'),old=bf.value;
    bf.innerHTML='<option value="">All beds</option>'+beds().map(b=>`<option value="${b.id}">${escape(b.name)}</option>`).join('');bf.value=old;
    const filtered=aa.filter(a=>(!$('#scheduleDate').value||a.date===$('#scheduleDate').value)&&(!bf.value||orders().find(o=>o.id===a.orderId)?.bedId===bf.value)&&(!$('#scheduleStatus').value||a.status===$('#scheduleStatus').value)).sort(sortAdm);
    $('#scheduleList').className=filtered.length?'stack':'stack empty';
    $('#scheduleList').innerHTML=filtered.length?byBed(filtered,a=>bedOfAdm(a),a=>adminCard(a)):'No administrations match these filters.';
  }


  const natCmp=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true,sensitivity:'base'});
  const bedOfAdm=a=>db.orders.find(o=>o.id===a.orderId)?.bedId;
  // Group a list under bed headers. urgent=true keeps the list's own order (earliest-due bed first); otherwise beds sort by name.
  function byBed(list,bedIdOf,cardOf,urgent){
    const m=new Map();list.forEach(x=>{const k=bedIdOf(x)||'';if(!m.has(k))m.set(k,[]);m.get(k).push(x)});
    const keys=[...m.keys()];if(!urgent)keys.sort((a,b)=>natCmp(bed(a)?.name||'',bed(b)?.name||''));
    return keys.map(k=>`<section class="bed-group"><h3 class="bed-group-head"><button class="bed-link" data-open-bed="${k}" type="button">${escape(bed(k)?.name||'Bed')}</button><span class="count">${m.get(k).length}</span></h3><div class="stack">${m.get(k).map(cardOf).join('')}</div></section>`).join('');
  }
  function bedStats(b,now){
    const os=orders().filter(o=>o.bedId===b.id),ids=new Set(os.map(o=>o.id));
    const live=admins().filter(a=>ids.has(a.orderId)&&a.status!=='Cancelled');
    const pend=live.filter(a=>a.status==='Pending').sort(sortAdm);
    return {os,live,pend,overdue:pend.filter(a=>localStamp(a.date,a.time)<now).length,given:live.filter(a=>a.status==='Given').length,docs:live.filter(a=>a.status==='Given'&&!a.documented).length,next:pend[0]};
  }
  function renderBeds(){
    const grid=$('#bedGrid');if(!grid)return;
    const now=new Date(),list=beds().map(b=>({b,s:bedStats(b,now)}));
    list.sort((x,y)=>(y.s.overdue>0)-(x.s.overdue>0)||(x.s.next?1:2)-(y.s.next?1:2)||(x.s.next&&y.s.next?sortAdm(x.s.next,y.s.next):0)||natCmp(x.b.name,y.b.name));
    grid.className=list.length?'bed-grid':'bed-grid empty';
    grid.innerHTML=list.length?list.map(({b,s})=>{const o=s.next&&db.orders.find(q=>q.id===s.next.orderId);
      return `<button class="bed-card${s.overdue?' has-overdue':''}" data-open-bed="${b.id}" type="button"><span class="bed-name">${escape(b.name)}</span><span class="bed-meta">${s.os.length} med${s.os.length===1?'':'s'}, ${s.live.length} dose${s.live.length===1?'':'s'}</span><span class="bed-chips">${s.overdue?`<span class="chip c-danger">${s.overdue} overdue</span>`:''}${s.pend.length?`<span class="chip c-pending">${s.pend.length} pending</span>`:''}${s.given?`<span class="chip c-given">${s.given} given</span>`:''}${s.docs?`<span class="chip c-doc">${s.docs} to document</span>`:''}</span><span class="bed-next">${s.next?`Next at ${escape(fmtTime(s.next.time))}: ${escape(oName(o))}`:(s.os.length?'All doses done':'No meds yet')}</span></button>`}).join(''):'No beds yet. Tap “New bed” to start.';
    const bd=openBedId&&bed(openBedId);
    $('#bedsHome').hidden=!!bd;$('#bedDetail').hidden=!bd;
    if(bd)$('#bedDetail').innerHTML=bedDetailHTML(bd,now);
  }
  function bedDetailHTML(b,now){
    const s=bedStats(b,now);
    const cards=s.os.map(o=>{const as=o.adminIds.map(i=>db.administrations.find(a=>a.id===i)).filter(Boolean).sort(sortAdm);
      return `<div class="item med-card"><div class="item-main"><div class="item-title"><span>${escape(oName(o))} · ${escape(o.dose)} ${escape(o.unit)}</span></div><div class="item-sub">${escape(o.route||'Route not set')} · ${o.volume==null?'Volume unavailable':`${num(o.volume)} mL`} · ${escape(o.frequency||'')}</div><div class="dose-chips">${as.map(a=>{const late=a.status==='Pending'&&localStamp(a.date,a.time)<now;return `<label class="dose-chip st-${a.status.replace(/\s+/g,'-')}${late?' late':''}"><input type="checkbox" data-given="${a.id}"${a.status==='Given'?' checked':''}${a.status==='Cancelled'?' disabled':''}><span>${escape(fmtTime(a.time))}</span><small>${a.date===today()?'Today':escape(fmtDate(a.date))}${a.status==='Given'||a.status==='Pending'||a.status==='Cancelled'?'':' · '+escape(a.status)}</small></label>`}).join('')}</div></div><div class="item-actions"><button class="small-btn" data-edit-order="${o.id}">Edit</button><button class="small-btn" data-delete-order="${o.id}">Delete</button></div></div>`}).join('');
    return `<div class="section-head"><div><button class="text-btn back-btn" data-back-beds type="button">← Beds</button><h2>${escape(b.name)}</h2></div><button class="btn btn-primary" data-add-to-bed="${b.id}" type="button">＋ Add meds</button></div><div class="bed-actions"><button class="small-btn" data-rename-bed="${b.id}" type="button">Rename</button><button class="small-btn" data-delete-bed="${b.id}" type="button">Delete bed</button></div><div class="stack${cards?'':' empty'}">${cards||'No meds on this bed yet.'}</div>`;
  }
  function relTime(ms){const m=Math.max(1,Math.round(Math.abs(ms)/60000));if(m<60)return `${m} min`;const h=Math.floor(m/60),r=m%60;return r?`${h} h ${r} min`:`${h} h`}
  function dueCard(a,now){
    const o=db.orders.find(x=>x.id===a.orderId),b=bed(o?.bedId),at=localStamp(a.date,a.time),late=at<now,[tm,ap]=fmtTime(a.time).split(' ');
    const rel=late?`${relTime(now-at)} late`:`in ${relTime(at-now)}`;
    return `<div class="item due-item${late?' is-overdue':''}"><div class="due-when"><strong>${escape(tm)}<small>${escape(ap||'')}</small></strong><span class="${late?'overdue-text':''}">${rel}</span></div><div class="item-main"><div class="item-title">${bedTag(b)}<span>${escape(oName(o))}, ${escape(o?.dose??'')} ${escape(o?.unit||'mg')}</span></div><div class="item-sub">${o?.volume==null?'':`<b class="vol">${num(o.volume)} mL</b> `}${escape(o?.route||'Route not set')}${a.date!==today()?', '+fmtDate(a.date):''}</div></div><div class="item-actions"><label class="chk"><input type="checkbox" data-given="${a.id}"> Given</label></div></div>`;
  }

  function adminCard(a,pd=false){
    const o=db.orders.find(x=>x.id===a.orderId),b=bed(o?.bedId);
    const mark=pd?`<button class="small-btn" data-mark-doc="${a.id}">Mark documented</button>`:'';
    const pill=pd?'':`<span class="pill ${a.status.replace(/\s+/g,'-')}">${escape(a.status)}</span>`;
    return `<div class="item"><div class="item-main"><div class="item-title">${bedTag(b)}<span>${escape(oName(o))} · ${escape(o?.dose??'')} ${escape(o?.unit||'mg')} ${o?.volume==null?'':`· ${num(o.volume)} mL`}</span></div><div class="item-sub">${fmtDate(a.date)} at ${escape(fmtTime(a.time))} · ${escape(o?.route||'Route not set')}</div><div class="item-sub">${a.documented?'✓ Documented':'Not documented'}${a.notes?' · '+escape(a.notes):''}</div></div><div class="item-actions">${pill}${mark}<button class="small-btn" data-update-admin="${a.id}">Update</button></div></div>`;
  }

  // Close (x) and Cancel buttons always exit a dialog, even when required fields are empty
  document.addEventListener('click',e=>{const c=e.target.closest('dialog .close,[data-cancel-dialog]');if(c){e.preventDefault();c.closest('dialog').close()}});
  // One delegated handler for all dynamic buttons / checkboxes
  document.addEventListener('click',e=>{
    const t=e.target.closest('[data-edit-drug],[data-delete-drug],[data-edit-order],[data-delete-order],[data-update-admin],[data-mark-doc]');if(!t)return;const d=t.dataset;
    if(d.editDrug)openDrug(d.editDrug);
    else if(d.deleteDrug){if(confirm('Delete this product from the library? Existing meds keep their saved name and concentration.')){db.drugs=db.drugs.filter(x=>x.id!==d.deleteDrug);save()}}
    else if(d.editOrder)openOrder(d.editOrder);
    else if(d.deleteOrder){if(confirm('Delete this med and all its administration records?')){db.orders=db.orders.filter(x=>x.id!==d.deleteOrder);db.administrations=db.administrations.filter(x=>x.orderId!==d.deleteOrder);save()}}
    else if(d.updateAdmin)openAdmin(d.updateAdmin);
    else if(d.markDoc)setDocumented(d.markDoc,true);
  });
  document.addEventListener('change',e=>{
    const t=e.target,a=t.dataset&&t.dataset.given&&db.administrations.find(x=>x.id===t.dataset.given);if(!a)return;
    if(t.checked){a.status='Given';a.givenAt=a.givenAt||new Date().toISOString();save();toast('Marked as given · find it under Pending docs');alertTick()}
    else{a.status='Pending';a.givenAt=null;a.documented=false;a.documentedAt=null;save()}
  });
  function setDocumented(id,v){const a=db.administrations.find(x=>x.id===id);if(!a)return;a.documented=v;a.documentedAt=v?(a.documentedAt||new Date().toISOString()):null;save();if(v)toast('Marked as documented')}


  // Beds: open / add meds / rename / delete
  document.addEventListener('click',e=>{
    const t=e.target.closest('[data-open-bed],[data-back-beds],[data-add-to-bed],[data-rename-bed],[data-delete-bed]');if(!t)return;const d=t.dataset;
    if(d.openBed){openBedId=d.openBed;show('beds');openBedId=d.openBed;renderBeds();$('#appScroll').scrollTo(0,0)}
    else if(t.hasAttribute('data-back-beds')){openBedId=null;renderBeds()}
    else if(d.addToBed)openOrder(null,d.addToBed);
    else if(d.renameBed)openBedForm(d.renameBed);
    else if(d.deleteBed){const b=bed(d.deleteBed);if(orders().some(o=>o.bedId===b.id))return toast('Delete or move this bed’s meds first');if(confirm(`Delete ${b.name}?`)){db.beds=db.beds.filter(x=>x.id!==b.id);openBedId=null;save()}}
  });
  function openBedForm(id){if(!active())return toast('Create a ward session first');const f=$('#bedForm'),b=bed(id);f.reset();f.elements.id.value=id||'';f.elements.name.value=b?.name||'';$('#bedDialogTitle').textContent=b?'Rename bed':'New bed';dlg('bedDialog').showModal()}
  $('#addBedBtn').onclick=()=>openBedForm();
  $('#bedForm').onsubmit=e=>{e.preventDefault();const x=e.target.elements,name=x.name.value.trim();if(!name)return;
    const dup=beds().find(b=>b.name.toLowerCase()===name.toLowerCase()&&b.id!==x.id.value);if(dup)return toast('That bed already exists');
    let b=bed(x.id.value);if(b)b.name=name;else{b={id:uid(),sessionId:db.activeSessionId,name,notes:''};db.beds.push(b);openBedId=b.id}
    save();dlg('bedDialog').close();toast(x.id.value?'Bed renamed':'Bed added')};

  // ===== Dose calculator (standalone, never writes to records) =====
  const MASS={mg:1,mcg:.001,g:1000},CONC={'mg/mL':1,'mcg/mL':.001,'g/mL':1000},PERKG={'mg/kg':1,'mcg/kg':.001};
  const unitSel=(id,opts)=>`<select id="${id}"><option value="">Unit</option>${Object.keys(opts).map(k=>`<option>${k}</option>`).join('')}</select>`;
  const fld=(label,id,extra='')=>`<label>${label}<div class="calc-row"><input id="${id}" type="number" inputmode="decimal" min="0" step="any" />${extra}</div></label>`;
  const CALC={
    vol:{html:()=>fld('Dose to give','cDose',unitSel('cDoseU',MASS))+fld('Concentration','cConc',unitSel('cConcU',CONC))+`<label>Fill from library<select id="cLib"><option value="">Choose a drug (optional)</option>${db.drugs.map(d=>`<option value="${d.id}">${escape(d.name)}</option>`).join('')}</select></label>`,
      run:v=>{if(!(v.cDose>0&&v.cConc>0&&v.cDoseU&&v.cConcU))return;const mg=v.cDose*MASS[v.cDoseU],c=v.cConc*CONC[v.cConcU],ml=mg/c;return {main:`${num(round(ml,2))} mL`,work:`${num(v.cDose)} ${v.cDoseU} ÷ ${num(v.cConc)} ${v.cConcU} = ${num(round(ml,2))} mL`,warn:ml>50||ml<.1}}},
    wt:{html:()=>fld('Weight','wKg','<span class="unit">kg</span>')+fld('Dose per kg','wDose',unitSel('wDoseU',PERKG))+fld('Concentration (optional)','wConc',unitSel('wConcU',CONC)),
      run:v=>{if(!(v.wKg>0&&v.wDose>0&&v.wDoseU))return;const mg=v.wKg*v.wDose*PERKG[v.wDoseU],o={main:`${num(round(mg,3))} mg`,work:`${num(v.wKg)} kg × ${num(v.wDose)} ${v.wDoseU} = ${num(round(mg,3))} mg`,warn:v.wKg>200};
        if(v.wConc>0&&v.wConcU){const ml=mg/(v.wConc*CONC[v.wConcU]);o.main+=`, ${num(round(ml,2))} mL`;o.work+=`; ÷ ${num(v.wConc)} ${v.wConcU} = ${num(round(ml,2))} mL`;o.warn=o.warn||ml>50||ml<.1}return o}},
    rate:{html:()=>fld('Volume to infuse','rVol','<span class="unit">mL</span>')+fld('Over','rTime',unitSel('rTimeU',{h:1,min:1/60}))+`<label>Drop factor (optional)<select id="rDrop"><option value="">Skip</option><option>10</option><option>15</option><option>20</option><option>60</option></select></label>`,
      run:v=>{if(!(v.rVol>0&&v.rTime>0&&v.rTimeU))return;const hrs=v.rTime*(v.rTimeU==='h'?1:1/60),r=v.rVol/hrs,o={main:`${num(round(r,1))} mL/h`,work:`${num(v.rVol)} mL ÷ ${num(v.rTime)} ${v.rTimeU} = ${num(round(r,1))} mL/h`,warn:r>500};
        if(v.rDrop){const g=r*v.rDrop/60;o.main+=`, ${num(round(g,0))} drops/min`;o.work+=`; × ${v.rDrop} drops/mL ÷ 60 = ${num(round(g,0))} drops/min`}return o}}
  };
  const round=(n,d)=>Math.round(n*10**d)/10**d;
  let calcMode='vol';
  function calcRender(){$('#calcFields').innerHTML=CALC[calcMode].html();$$('#calcModes button').forEach(b=>b.classList.toggle('active',b.dataset.mode===calcMode));calcRun()}
  function calcRun(){const v={};$$('#calcFields input,#calcFields select').forEach(e=>v[e.id]=e.type==='number'?parseFloat(e.value):e.value);
    if(v.cLib){const d=drug(v.cLib);if(d){$('#cConc').value=d.concentration;$('#cConcU').value=d.concUnit||'mg/mL';v.cConc=+d.concentration;v.cConcU=d.concUnit||'mg/mL';$('#cLib').value=''}}
    const r=CALC[calcMode].run(v),o=$('#calcOut');o.className='calc-out'+(r?(r.warn?' warn':' ok'):'');
    o.innerHTML=r?`<strong>${escape(r.main)}</strong><span>${escape(r.work)}</span>${r.warn?'<em>Unusual amount. Re-check the dose, units and concentration.</em>':''}`:'Fill in every field to see the result.'}
  $('#calcFields').addEventListener('input',calcRun);$('#calcFields').addEventListener('change',calcRun);
  $('#calcModes').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b){calcMode=b.dataset.mode;calcRender()}});
  document.addEventListener('click',e=>{if(e.target.closest('[data-open-calc]')){$$('dialog[open]').forEach(d=>d.close());calcRender();dlg('calcDialog').showModal()}});
  dlg('calcDialog').addEventListener('click',e=>{if(e.target===dlg('calcDialog'))dlg('calcDialog').close()});

  // ===== First-time walkthrough =====
  const TOUR_KEY='medsTracker.tourDone.v1';
  const vis=sel=>[...document.querySelectorAll(sel)].find(e=>e.offsetParent&&!e.closest('dialog'));
  const STEPS=[
    {t:'Welcome to Meds tracker',x:'A quick tour of how a shift works here: beds, meds, doses and signing off. It takes about a minute and you can replay it from Settings.'},
    {t:'Your ward session',x:'A session is one ward round or shift. Tap here any time to switch, rename or start a new one. Everything below belongs to the active session.',s:'#sessionBtn'},
    {t:'1. Add your beds',x:'Start in Beds. Make a card for each bed, then open a bed to see everything prescribed for that patient.',s:'[data-view=beds]',v:'beds'},
    {t:'2. Add meds',x:'Tap Add, choose a bed (or start a new one), pick the drug, then set the dose and schedule. You see a preview of every dose time before you save.',s:'#bottomNewBtn,#newOrderBtn'},
    {t:'3. Give and tick',x:'Home lists what is overdue or due in the next 2 hours, grouped by bed. Tick Given the moment you give a dose. Overdue doses turn red.',s:'#dueList',v:'overview'},
    {t:'4. Document',x:'Given doses wait under Signed until you have documented them on the chart. Mark them there to close the loop.',s:'[data-view=pending]'},
    {t:'Tools',x:'The wrench opens the dose calculator, the drug library (tap any drug to edit it), backup and restore, and this walkthrough. Turn on alarms for due meds with the bell, and export a backup often because records live only on this device.',s:'#backupBtn'},
    {t:'All set',x:'When every dose in a session is given, you get a little celebration. Good luck on the ward.'}
  ];
  let tourI=0;
  function tourShow(i){tourI=i;const s=STEPS[i];$$('.tour-focus').forEach(e=>e.classList.remove('tour-focus'));if(s.v)show(s.v);
    const el=s.s&&vis(s.s);if(el){el.classList.add('tour-focus');el.scrollIntoView({block:'center',behavior:'auto'})}
    $('#tourStep').textContent=`Step ${i+1} of ${STEPS.length}`;$('#tourTitle').textContent=s.t;$('#tourText').textContent=s.x;
    $('#tourBack').style.visibility=i?'visible':'hidden';$('#tourNext').textContent=i===STEPS.length-1?'Done':'Next';
    $('#tourDots').innerHTML=STEPS.map((_,k)=>`<i${k===i?' class="on"':''}></i>`).join('');$('#tour').hidden=false}
  function tourEnd(){$('#tour').hidden=true;$$('.tour-focus').forEach(e=>e.classList.remove('tour-focus'));localStorage.setItem(TOUR_KEY,'1');show('overview')}
  $('#tourNext').onclick=()=>tourI>=STEPS.length-1?tourEnd():tourShow(tourI+1);
  $('#tourBack').onclick=()=>tourShow(Math.max(0,tourI-1));$('#tourSkip').onclick=tourEnd;
  $('#replayTourBtn').onclick=()=>{dlg('backupDialog').close();tourShow(0)};
  const shown=e=>!!e&&e.getClientRects().length>0;
  if(!localStorage.getItem(TOUR_KEY)){const w=setInterval(()=>{if(!shown($('#sessionGate'))&&!shown($('#splash'))&&!document.querySelector('dialog[open]')){clearInterval(w);tourShow(0)}},700)}

  // ===== Pixel confetti when every dose in the session is given =====
  let wasAllDone=null;
  function checkAllDone(){const live=admins().filter(a=>a.status!=='Cancelled'),done=live.length>0&&live.every(a=>a.status!=='Pending')&&live.some(a=>a.status==='Given');
    if(wasAllDone!==null&&done&&!wasAllDone){cheer();confetti()}wasAllDone=done}
  function cheer(){const c=$('#cheer');c.classList.add('on');clearTimeout(cheer.t);cheer.t=setTimeout(()=>c.classList.remove('on'),3000)}
  function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const c=$('#confetti'),x=c.getContext('2d'),S=4,W=c.width=Math.ceil(innerWidth/S),H=c.height=Math.ceil(innerHeight/S);x.imageSmoothingEnabled=false;
    const cols=['#f78166','#2da44e','#0969da','#d4a72c','#bf3989','#ffffff'];
    const P=Array.from({length:150},()=>({x:Math.random()*W,y:-Math.random()*H*.6,vx:(Math.random()-.5)*.5,vy:.5+Math.random()*1.1,s:1+Math.floor(Math.random()*2),c:cols[Math.floor(Math.random()*cols.length)],p:Math.random()*6}));
    c.classList.add('on');const t0=performance.now();
    (function f(t){const k=t-t0;x.clearRect(0,0,W,H);P.forEach(q=>{q.p+=.06;q.x+=q.vx+Math.sin(q.p)*.25;q.y+=q.vy;x.globalAlpha=k>2600?Math.max(0,1-(k-2600)/900):1;x.fillStyle=q.c;x.fillRect(Math.round(q.x),Math.round(q.y),q.s,q.s)});
      if(k<3500)requestAnimationFrame(f);else{c.classList.remove('on');x.clearRect(0,0,W,H)}})(t0)}

  // ===== Scroll reveal: fade and rise 15px, once per element =====
  (function(){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:0,rootMargin:'0px 0px -6% 0px'});
    document.querySelectorAll('.view>.section-head,.stats .stat,.due-panel,#view-overview .notice,#view-library .notice,.library-actions').forEach(el=>{
      const i=Math.min([...el.parentElement.children].indexOf(el),3);el.classList.add('reveal');el.style.setProperty('--rd',i*60+'ms');io.observe(el)});
  })();

  // Central Add: pick an existing bed, or jump to the same New bed form as the Beds tab
  function openAddChoice(){
    if(!active())return toast('Create a ward session first');
    const bs=beds().slice().sort((a,b)=>natCmp(a.name,b.name));
    $('#addBedList').innerHTML=bs.map(b=>{const n=orders().filter(o=>o.bedId===b.id).length;return `<button class="choice" data-pick-bed="${b.id}" type="button"><span>${escape(b.name)}</span><small>${n} med${n===1?'':'s'}</small></button>`}).join('');
    $('#addChoiceHint').textContent=bs.length?'Choose a bed to add meds to, or start a new one.':'No beds yet. Start by adding one.';
    dlg('addChoiceDialog').showModal();
  }
  $('#addBedList').addEventListener('click',e=>{const b=e.target.closest('[data-pick-bed]');if(!b)return;dlg('addChoiceDialog').close();openOrder(null,b.dataset.pickBed)});
  $('#addNewBedBtn').onclick=()=>{dlg('addChoiceDialog').close();openBedForm()};
  dlg('addChoiceDialog').addEventListener('click',e=>{if(e.target===dlg('addChoiceDialog'))dlg('addChoiceDialog').close()});
  // Post-splash session chooser screen
  const gateEl=$('#sessionGate');
  function renderSessionGate(){
    $('#gateSessionList').innerHTML=db.sessions.length
      ?db.sessions.map(s=>`<div class="item"><div class="item-main"><div class="item-title"><span>${escape(s.name)}</span> ${s.id===db.activeSessionId?'<span class="pill Given">Active</span>':''}</div><div class="item-sub">${escape(s.ward||'Ward not specified')} · ${db.beds.filter(b=>b.sessionId===s.id).length} beds</div></div><div class="item-actions"><button class="small-btn" data-gate-pick="${s.id}">Select</button></div></div>`).join('')
      :'<div class="empty">No saved ward sessions yet.</div>';
    $$('[data-gate-pick]').forEach(btn=>{
      btn.onclick=()=>{
        db.activeSessionId=btn.dataset.gatePick;
        save();
        closeSessionGate();
        toast('Session selected');
      };
    });
  }
  function openSessionGate(){renderSessionGate();gateEl.hidden=false}
  function closeSessionGate(){gateEl.hidden=true;setTimeout(alertTick,0)}
  function startUntitledSession(){
    // Reuse the untitled session that already exists (the most recent one) instead of creating another
    const existing=[...db.sessions].reverse().find(x=>String(x.name||'').trim().toLowerCase()==='untitled session');
    if(existing){
      db.activeSessionId=existing.id;
      save();
      closeSessionGate();
      toast('Untitled session opened');
      return;
    }
    const s={id:uid(),name:'Untitled session',ward:'',start:today(),end:'',planned:0,notes:''};
    db.sessions.push(s);
    db.activeSessionId=s.id;
    save();
    closeSessionGate();
    toast('Untitled session started');
  }
  $('#gateSkipBtn').onclick=startUntitledSession;
  $('#gateCreateBtn').onclick=()=>{closeSessionGate();openSessions()};

  // Sessions modal
  $('#sessionBtn')&&( $('#sessionBtn').onclick=openSessions );function openSessions(){renderSessions();dlg('sessionDialog').showModal()}
  dlg('sessionDialog').addEventListener('click',e=>{if(e.target===dlg('sessionDialog'))dlg('sessionDialog').close()});
  function renderSessions(){$('#sessionList').innerHTML=db.sessions.length?db.sessions.map(s=>`<div class="item"><div class="item-main"><div class="item-title"><span>${escape(s.name)}</span> ${s.id===db.activeSessionId?'<span class="pill Given">Active</span>':''}</div><div class="item-sub">${escape(s.ward||'Ward not specified')} · ${db.beds.filter(b=>b.sessionId===s.id).length} beds</div></div><div class="item-actions"><button class="small-btn" data-switch-session="${s.id}">Open</button></div></div>`).join(''):'<div class="empty">No sessions created.</div>';$$('[data-switch-session]').forEach(b=>b.onclick=()=>{db.activeSessionId=b.dataset.switchSession;save();renderSessions();toast('Active session changed')})}
  $('#sessionForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),s={id:uid(),name:f.get('name').trim()||'Untitled session',ward:f.get('ward').trim(),start:f.get('start'),end:f.get('end'),planned:Number(f.get('planned')||0),notes:f.get('notes')};db.sessions.push(s);db.activeSessionId=s.id;save();e.target.reset();dlg('sessionDialog').close();toast('Ward session created')};

  $('#skipSessionBtn').onclick=()=>{startUntitledSession();dlg('sessionDialog').close()};

  // Drug library (nha-epu default + custom JSON upload)
  $('#addDrugBtn').onclick=()=>openDrug();$('#drugSearch').oninput=()=>render();
  // Library import/export: a simple spreadsheet (.csv) is the main format; older JSON files still load
  const LIB_HEAD=['Name','Concentration','Unit','Description','Route','Notes'];
  const csvEsc=v=>{const t=String(v??'');return /[",;\r\n]/.test(t)?`"${t.replace(/"/g,'""')}"`:t};
  const toCSV=rows=>'\uFEFF'+rows.map(r=>r.map(csvEsc).join(',')).join('\r\n')+'\r\n';
  function downloadText(filename,text,type){const blob=new Blob([text],{type}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
  function parseDelimited(text){
    text=text.replace(/^\uFEFF/,'');
    const first=text.split(/\r?\n/).find(l=>l.trim())||'';
    const cnt=ch=>first.split(ch).length-1;
    const delim=cnt('\t')>0&&cnt('\t')>=cnt(',')&&cnt('\t')>=cnt(';')?'\t':cnt(';')>cnt(',')?';':',';
    const rows=[];let row=[],cell='',q=false,line=1,start=1;
    const endRow=()=>{row.push(cell);cell='';if(row.some(c=>c.trim()!==''))rows.push({cells:row,line:start});row=[]};
    for(let i=0;i<text.length;i++){
      const ch=text[i];
      if(q){if(ch==='"'){if(text[i+1]==='"'){cell+='"';i++}else q=false}else{cell+=ch;if(ch==='\n')line++}}
      else if(ch==='"'&&cell==='')q=true;
      else if(ch===delim){row.push(cell);cell=''}
      else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;endRow();line++;start=line}
      else cell+=ch;
    }
    endRow();
    if(!rows.length)return {items:[],skipped:[]};
    const norm=x=>x.toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
    const colOf=h=>{
      const n=norm(h);
      if(['name','drug','drug name','medication','medicine','product','product name'].includes(n))return 'name';
      if(n.includes('unit'))return 'unit';
      if(n.startsWith('conc')||n.startsWith('strength'))return 'concentration';
      if(['description','preparation','presentation','details','product details'].includes(n))return 'description';
      if(n==='route'||n==='route of administration')return 'route';
      if(['notes','note','comments','comment','remarks'].includes(n))return 'notes';
      return null;
    };
    const head=rows[0].cells.map(colOf),hasHeader=head.includes('name');
    const cols=hasHeader?head:['name','concentration','unit','description','route','notes'];
    const items=[],skipped=[];
    for(const r of hasHeader?rows.slice(1):rows){
      const v={};r.cells.forEach((c,i)=>{const k=cols[i];if(k&&v[k]===undefined)v[k]=c.trim()});
      const m=String(v.concentration??'').replace(',','.').match(/\d*\.?\d+/),conc=m?Number(m[0]):NaN;
      let u=String(v.unit||'').toLowerCase().replace(/\s+/g,'');
      if(!u&&/[a-z]/i.test(v.concentration||''))u=String(v.concentration).toLowerCase().replace(/[\d.,\s]/g,'');
      const unitOk=['','mg/ml','mg','mu/ml','mu'].includes(u),isMU=u.startsWith('mu');
      if(!v.name||!(conc>0)||!unitOk){skipped.push(r.line);continue}
      items.push({id:uid(),name:v.name,description:v.description||'',concentration:conc,concUnit:isMU?'MU/mL':'mg/mL',defaultUnit:isMU?'MU':undefined,route:v.route||'',notes:v.notes||''});
    }
    return {items,skipped};
  }
  $('#uploadLibraryFile').onchange=async e=>{
    const file=e.target.files[0];
    if(!file)return;
    try{
      const text=await file.text();let items=[],skipped=[],title='';
      if(/^\s*[\[{]/.test(text)){
        const raw=JSON.parse(text);
        const arr=Array.isArray(raw)?raw:Array.isArray(raw?.drugs)?raw.drugs:null;
        if(!arr)throw Error('Invalid format');
        arr.forEach((d,i)=>{
          const name=String(d?.name||'').trim(),concentration=Number(d?.concentration);
          if(!name||!(concentration>0)){skipped.push(i+1);return}
          const isMU=String(d?.concUnit||d?.defaultUnit||'').toLowerCase().includes('mu');
          items.push({id:String(d?.id||uid()),name,description:String(d?.description||'').trim(),concentration,concUnit:d?.concUnit||(isMU?'MU/mL':'mg/mL'),defaultUnit:d?.defaultUnit||(isMU?'MU':undefined),route:String(d?.route||'').trim(),notes:String(d?.notes||'').trim()});
        });
        if(typeof raw?.libraryName==='string')title=raw.libraryName.trim();
      }else{({items,skipped}=parseDelimited(text))}
      if(!items.length)throw Error('No valid drug entries');
      title=title||file.name.replace(/\.[^.]+$/,'').trim()||'Custom library';
      const plural=skipped.length===1?'':'s';
      const note=skipped.length?` ${skipped.length} row${plural} skipped (line${plural} ${skipped.slice(0,8).join(', ')}${skipped.length>8?'…':''}) because the name, concentration or unit was missing or not recognised.`:'';
      if(confirm(`Load "${title}" (${items.length} product${items.length===1?'':'s'})?${note} This will replace the current drug library list.`)){
        db.drugs=items;
        setLibrarySourceName(title);
        save();
        toast(`Loaded library: ${title}`);
      }
    }catch{
      toast('Could not read that file. Use the template: Name, Concentration, Unit, Description, Route, Notes.');
    }
    e.target.value='';
  };
  $('#downloadTemplateBtn').onclick=()=>downloadText('drug-library-template.csv',toCSV([LIB_HEAD,['Example drug A (delete this row)','10','mg/mL','Example: 10 mg in 1 mL ampoule','IV',''],['Example drug B (delete this row)','1','MU/mL','Example: 1 MU in 1 mL','IM','']]),'text/csv');
  $('#exportLibraryBtn').onclick=()=>downloadText(`${(librarySourceName||'drug-library').replace(/[^a-z0-9._-]+/gi,'-')}.csv`,toCSV([LIB_HEAD,...db.drugs.map(d=>[d.name,d.concentration,d.concUnit||'mg/mL',d.description||'',d.route||'',d.notes||''])]),'text/csv');

  function openDrug(id){const f=$('#drugForm');f.reset();f.elements.id.value=id||'';const d=drug(id);if(d)for(const k of ['name','description','concentration','route','notes'])f.elements[k].value=d[k]??'';$('#drugDialogTitle').textContent=d?'Edit drug product':'Add drug product';dlg('drugDialog').showModal()}
  ['drugDialog','orderDialog','adminDialog','backupDialog'].forEach(id=>dlg(id).addEventListener('click',e=>{if(e.target===dlg(id))dlg(id).close()}));
  $('#drugForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),id=f.get('id'),old=drug(id),obj={name:f.get('name').trim(),description:f.get('description'),concentration:Number(f.get('concentration')),concUnit:old?.concUnit||'mg/mL',defaultUnit:old?.defaultUnit,route:f.get('route'),notes:f.get('notes')};if(!(obj.concentration>0))return toast('Enter a valid concentration');if(old)Object.assign(old,obj);else db.drugs.push({id:uid(),...obj});save();dlg('drugDialog').close()};

  // Time wheel picker for Create / Edit Order
  const ITEM_H=32;
  const wheelState={hour:'08',minute:'00',period:'AM'};
  const HOURS=Array.from({length:12},(_,i)=>pad(i+1));
  const MINUTES=Array.from({length:60},(_,i)=>pad(i));
  const PERIODS=['AM','PM'];

  function buildWheelColumn(el,values,key){
    el.innerHTML=values.map(v=>`<div class="wheel-item" role="option" data-val="${v}" aria-selected="false">${v}</div>`).join('');
    let timer=null;
    const syncFromScroll=()=>{
      const idx=Math.max(0,Math.min(values.length-1,Math.round(el.scrollTop/ITEM_H)));
      const nextVal=values[idx];
      if(nextVal!==wheelState[key]){
        wheelState[key]=nextVal;
        highlightWheelColumn(el,nextVal);
        commitWheelValue(true);
      }
    };
    el.addEventListener('scroll',()=>{
      clearTimeout(timer);
      timer=setTimeout(syncFromScroll,60);
    },{passive:true});
    el.addEventListener('click',e=>{
      const item=e.target.closest('.wheel-item');
      if(!item)return;
      setWheelColumn(el,values,key,item.dataset.val,true);
      commitWheelValue(true);
    });
    el.addEventListener('keydown',e=>{
      const idx=values.indexOf(wheelState[key]);
      if(e.key==='ArrowDown'){
        e.preventDefault();
        setWheelColumn(el,values,key,values[Math.min(values.length-1,idx+1)],true);
        commitWheelValue(true);
      }else if(e.key==='ArrowUp'){
        e.preventDefault();
        setWheelColumn(el,values,key,values[Math.max(0,idx-1)],true);
        commitWheelValue(true);
      }
    });
  }

  function highlightWheelColumn(el,val){
    [...el.children].forEach(node=>{
      const activeItem=node.dataset.val===val;
      node.classList.toggle('selected',activeItem);
      node.setAttribute('aria-selected',String(activeItem));
    });
  }

  function setWheelColumn(el,values,key,val,smooth=false){
    const idx=Math.max(0,values.indexOf(val));
    wheelState[key]=values[idx];
    highlightWheelColumn(el,wheelState[key]);
    el.scrollTo({top:idx*ITEM_H,behavior:smooth?'smooth':'auto'});
  }

  function commitWheelValue(notifySchedule=false){
    const timeStr=`${wheelState.hour}:${wheelState.minute} ${wheelState.period}`;
    const inp=F()?.sTime;
    if(inp)inp.value=timeStr;
    const box=$('#timeBoxText');
    if(box)box.textContent=timeStr;
    if(notifySchedule)updateSched();
  }

  function setOrderTimeWheel(rawTime){
    const formatted=fmtTime(rawTime)||String(rawTime||'').trim();
    const m=formatted.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    const h=m?pad(Number(m[1])||12):'08';
    const min=m?pad(Number(m[2])||0):'00';
    const per=m?m[3].toUpperCase():'AM';
    setWheelColumn($('#wheelHour'),HOURS,'hour',h,false);
    setWheelColumn($('#wheelMinute'),MINUTES,'minute',min,false);
    setWheelColumn($('#wheelPeriod'),PERIODS,'period',per,false);
    commitWheelValue(false);
  }

  buildWheelColumn($('#wheelHour'),HOURS,'hour');
  buildWheelColumn($('#wheelMinute'),MINUTES,'minute');
  buildWheelColumn($('#wheelPeriod'),PERIODS,'period');
  function setTimePanel(open){
    const p=$('#timeWheelPanel');p.hidden=!open;$('#timeBox').setAttribute('aria-expanded',String(open));
    if(open){setWheelColumn($('#wheelHour'),HOURS,'hour',wheelState.hour);setWheelColumn($('#wheelMinute'),MINUTES,'minute',wheelState.minute);setWheelColumn($('#wheelPeriod'),PERIODS,'period',wheelState.period)}
  }
  $('#timeBox').onclick=()=>setTimePanel($('#timeWheelPanel').hidden);
  $('#timeDone').onclick=()=>{setTimePanel(false);$('#timeBox').focus()};
  $('#timeWheelPanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();setTimePanel(false);$('#timeBox').focus()}});
  document.addEventListener('pointerdown',e=>{if(!$('#timeWheelPanel').hidden&&!e.target.closest('.time-wheel-field'))setTimePanel(false)});

  // Orders: step 1 = bed, step 2 = medication + schedule
  ['newOrderBtn','scheduleAddBtn','ordersAddBtn','bottomNewBtn'].forEach(id=>$('#'+id).onclick=()=>openAddChoice());
  const F=()=>$('#orderForm').elements;
  function setStep(n){setTimePanel(false);$('#stepBed').hidden=n!==1;$('#stepMed').hidden=n!==2;if(n===2){$('#bedChosen').textContent='Bed: '+(chosen.newName||bed(chosen.bedId)?.name||'—');setOrderTimeWheel(F().sTime.value||'08:00 AM');updateSched()}}
  function deriveSched(o){
    if(o.sched)return o.sched;
    const l=o.adminIds.map(i=>db.administrations.find(a=>a.id===i)).filter(Boolean).sort(sortAdm),t=a=>new Date(`${a.date}T${a.time}`).getTime();
    let h=l.length>1?Math.round((t(l[1])-t(l[0]))/36e3)/100:24;if(!(h>0))h=24;
    return {date:l[0]?.date||today(),time:l[0]?.time||'',freq:[6,8,12].includes(h)?String(h):'custom',customHours:h,count:l.length||1};
  }
  function openOrder(id,preBed){
    if(!active())return toast('Create a ward session first');
    editingOrder=id||null;const o=db.orders.find(x=>x.id===id),f=$('#orderForm'),x=f.elements;
    f.reset();x.id.value=id||'';chosen={bedId:'',newName:''};
    x.bedId.innerHTML=beds().map(b=>`<option value="${b.id}">${escape(b.name)}</option>`).join('');
    $('#bedPickLabel').hidden=!beds().length;
    closeSuggest();autoConc=null;
    if(o){
      chosen.bedId=o.bedId;if(bed(o.bedId))x.bedId.value=o.bedId;
      x.drugName.value=oName(o);x.dose.value=o.dose;x.unit.value=o.unit;x.concentration.value=o.concentration||'';x.route.value=o.route||'';x.instructions.value=o.instructions||'';
      const s=deriveSched(o);x.sDate.value=s.date;setOrderTimeWheel(fmtTime(s.time)||'08:00 AM');x.freq.value=s.freq;x.customHours.value=s.customHours;x.count.value=s.count;
    }else{x.sDate.value=today();setOrderTimeWheel('08:00 AM')}
    $('#orderDialogTitle').textContent=o?'Edit meds':'Add meds';
    if(!o&&preBed&&bed(preBed)){chosen.bedId=preBed;x.bedId.value=preBed}setStep(o||chosen.bedId?2:1);updateVolume();updateSched();dlg('orderDialog').showModal();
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

  // Drug-name autocomplete: suggestions come from the active drug library
  const sug=$('#drugSuggest'),nameInput=$('#orderForm').elements.drugName;let sugIdx=-1;
  const sugItems=()=>[...sug.querySelectorAll('.suggest-item')];
  function closeSuggest(){sug.hidden=true;sugIdx=-1;nameInput.setAttribute('aria-expanded','false')}
  function fillFromDrug(m){const x=F();x.concentration.value=m.concentration;autoConc=String(m.concentration);if(m.defaultUnit)x.unit.value=m.defaultUnit;if(!x.route.value)x.route.value=m.route||'';updateVolume()}
  let autoConc=null;
  function chooseSuggest(el){if(el.dataset.custom){closeSuggest();if(nameInput.value.trim())F().dose.focus()}else pickDrug(el.dataset.id)}
  function pickDrug(id){const m=drug(id);if(!m)return;const x=F();x.drugName.value=m.name;if(!m.defaultUnit&&x.unit.value==='MU')x.unit.value='mg';fillFromDrug(m);closeSuggest()}
  function renderSuggest(){
    const q=nameInput.value.trim().toLowerCase(),lib=escape(librarySourceName);
    const hits=db.drugs.filter(d=>!q||d.name.toLowerCase().includes(q)).sort((a,b)=>{const pa=a.name.toLowerCase().startsWith(q),pb=b.name.toLowerCase().startsWith(q);return pa===pb?a.name.localeCompare(b.name):pa?-1:1});
    sug.innerHTML=hits.length
      ?`<div class="suggest-head">From ${lib} · ${hits.length} ${hits.length===1?'match':'matches'}</div>`+hits.map(d=>`<div class="suggest-item" role="option" aria-selected="false" data-id="${escape(d.id)}"><span class="suggest-name">${escape(d.name)}</span><span class="suggest-meta">${escape(d.description||'')}${d.description?' · ':''}${num(d.concentration)} ${escape(d.concUnit||'mg/mL')}</span></div>`).join('')
      :`<div class="suggest-item suggest-custom" role="option" aria-selected="false" data-custom="1"><span class="suggest-name">Custom drug</span><span class="suggest-meta">${q?`“${escape(nameInput.value.trim())}” is not in ${lib}`:'Type the drug name'}</span></div>`;
    sugIdx=-1;sug.hidden=false;nameInput.setAttribute('aria-expanded','true');
  }
  sug.addEventListener('mousedown',e=>e.preventDefault());
  sug.addEventListener('click',e=>{const it=e.target.closest('.suggest-item');if(it)chooseSuggest(it)});
  nameInput.addEventListener('focus',renderSuggest);
  nameInput.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();if(sug.hidden)renderSuggest();
      const its=sugItems();if(!its.length)return;
      sugIdx=e.key==='ArrowDown'?(sugIdx+1)%its.length:(sugIdx<=0?its.length-1:sugIdx-1);
      its.forEach((el,i)=>{el.classList.toggle('active',i===sugIdx);el.setAttribute('aria-selected',String(i===sugIdx))});
      its[sugIdx].scrollIntoView({block:'nearest'});
    }else if(e.key==='Enter'&&!sug.hidden&&sugIdx>=0){e.preventDefault();chooseSuggest(sugItems()[sugIdx])}
    else if(e.key==='Escape'&&!sug.hidden){e.preventDefault();e.stopPropagation();closeSuggest()}
    else if(e.key==='Tab')closeSuggest();
  });
  document.addEventListener('pointerdown',e=>{if(!sug.hidden&&!e.target.closest('.ac-wrap'))closeSuggest()});

  function updateVolume(){
    const x=F(),dose=Number(x.dose.value),c=Number(x.concentration.value);
    const matched=db.drugs.find(d=>d.name.toLowerCase()===x.drugName.value.trim().toLowerCase());
    const cu=concUnitFor(x.unit.value,matched);
    $('#volumePreview').textContent=dose>0&&c>0
      ?`Calculated volume: ${num(toDoseBase(dose,x.unit.value)/c)} mL · ${num(c)} ${cu}`
      :'Enter a dose and concentration to calculate volume.';
  }
  function calcDoses(){
    const x=F(),d=x.sDate.value,t=to24(x.sTime.value),n=Math.min(100,Math.max(0,parseInt(x.count.value)||0)),h=x.freq.value==='custom'?Number(x.customHours.value):Number(x.freq.value);
    if(!d||!t||!n||!(h>0))return [];const base=new Date(`${d}T${t}`);if(isNaN(base))return [];
    return Array.from({length:n},(_,i)=>{const z=new Date(base);z.setMinutes(z.getMinutes()+Math.round(h*60*i));return {date:`${z.getFullYear()}-${pad(z.getMonth()+1)}-${pad(z.getDate())}`,time:`${pad(z.getHours())}:${pad(z.getMinutes())}`}});
  }
  function updateSched(){
    $('#customWrap').hidden=F().freq.value!=='custom';const l=calcDoses();
    $('#schedPreview').innerHTML=l.length?`<div class="muted small">${l.length} administration${l.length>1?'s':''} will be created:</div>`+l.map((a,i)=>`<div class="item"><div class="item-main"><div class="item-title"><span>Dose ${i+1}</span></div><div class="item-sub">${fmtDate(a.date)} at ${fmtTime(a.time)}</div></div></div>`).join(''):'<div class="muted small">Choose a start date, time, frequency and number of doses to preview the schedule.</div>';
  }
  $('#orderForm').addEventListener('input',e=>{
    const n=e.target.name;
    if(['sDate','sTime','freq','customHours','count'].includes(n))updateSched();
    if(['dose','unit','concentration'].includes(n))updateVolume();
    if(n==='drugName'){
      renderSuggest();
      const m=db.drugs.find(d=>d.name.toLowerCase()===e.target.value.trim().toLowerCase());
      if(m)fillFromDrug(m);
      else if(autoConc!==null&&F().concentration.value===autoConc){F().concentration.value='';autoConc=null;updateVolume()}
    }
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
    if(x.saveDrug.checked&&!lib&&c){const nd={id:uid(),name,description:'',concentration:c,concUnit:unit==='MU'?'MU/mL':'mg/mL',route:x.route.value,notes:''};db.drugs.push(nd);drugId=nd.id}
    let o=db.orders.find(q=>q.id===editingOrder);
    const prevAdmins=o?o.adminIds.map(i=>db.administrations.find(a=>a.id===i)).filter(Boolean):[];
    if(!o){o={id:uid(),sessionId:db.activeSessionId,adminIds:[]};db.orders.push(o)}
    db.administrations=db.administrations.filter(a=>!o.adminIds.includes(a.id));o.adminIds=[];
    const h=x.freq.value==='custom'?Number(x.customHours.value):Number(x.freq.value);
    Object.assign(o,{bedId,drugId,drugName:name,dose,unit,route:x.route.value,instructions:x.instructions.value,concentration:c,volume:c?toDoseBase(dose,unit)/c:null,frequency:x.freq.value==='custom'?`Every ${h} h`:`${h}-hourly`,start:doses[0].date,end:doses[doses.length-1].date,sched:{date:x.sDate.value,time:x.sTime.value,freq:x.freq.value,customHours:Number(x.customHours.value)||24,count:doses.length}});
    doses.forEach(a=>{const p=prevAdmins.find(q=>q.date===a.date&&q.time===a.time),n={id:p?.id||uid(),orderId:o.id,date:a.date,time:a.time,status:p?.status||'Pending',documented:p?.documented||false,documentedAt:p?.documentedAt||null,givenAt:p?.givenAt||null,notes:p?.notes||''};db.administrations.push(n);o.adminIds.push(n.id)});
    save();dlg('orderDialog').close();toast('Meds saved');
  };

  // Update administration dialog (for Not Given / Withheld / Cancelled, notes)
  function openAdmin(id){const a=db.administrations.find(x=>x.id===id),o=db.orders.find(x=>x.id===a.orderId),b=bed(o.bedId),f=$('#adminForm');f.reset();f.elements.id.value=id;f.elements.status.value=a.status;f.elements.documented.value=String(!!a.documented);f.elements.notes.value=a.notes||'';$('#adminDetails').textContent=`${b?.name||'Bed'} / ${oName(o)} · ${fmtDate(a.date)} ${fmtTime(a.time)}${o.volume==null?'':` · ${num(o.volume)} mL`}`;dlg('adminDialog').showModal()}
  $('#adminForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),a=db.administrations.find(x=>x.id===f.get('id'));a.status=f.get('status');a.documented=f.get('documented')==='true';a.documentedAt=a.documented?(a.documentedAt||new Date().toISOString()):null;a.givenAt=a.status==='Given'?(a.givenAt||new Date().toISOString()):null;a.notes=f.get('notes');save();dlg('adminDialog').close();toast('Administration updated')};

  $('#scheduleDate').value='';$('#scheduleDate').onchange=render;$('#scheduleBed').onchange=render;$('#scheduleStatus').onchange=render;
  $('#backupBtn').onclick=()=>dlg('backupDialog').showModal();$('#exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`ward-medication-backup-${today()}.json`;a.click();URL.revokeObjectURL(a.href);toast('Backup exported')};
  $('#importFile').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const x=JSON.parse(await file.text());if(!Array.isArray(x.sessions)||!Array.isArray(x.orders)||!Array.isArray(x.administrations))throw Error();if(confirm('Restore this backup? It will replace the data currently stored in this browser.')){db=x;save();dlg('backupDialog').close();toast('Backup restored')}}catch{toast('That backup file is not valid')}e.target.value=''};
  $('#clearBtn').onclick=()=>{if(confirm('Permanently delete all Ward Medication Manager data stored in this browser? Export a backup first if needed.')){localStorage.removeItem(SEEDED_KEY);setLibrarySourceName(DEFAULT_LIBRARY_NAME);db=empty();save();dlg('backupDialog').close();toast('Local data cleared')}};
  if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{}));
  $('#appVersion').textContent=APP_VERSION;
  const tickClock=()=>{
    const el=$('#dashboardClock');if(!el)return;
    const d=new Date(),h=d.getHours();
    el.innerHTML=`${pad(h%12||12)}:${pad(d.getMinutes())}<small class="ampm">${h>=12?'PM':'AM'}</small>`;
    const dt=$('#clockDate');if(dt)dt.textContent=d.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'});
  };
  tickClock();setInterval(tickClock,1000);setInterval(render,60000);
  // Theme follows device preference until the user explicitly toggles it.
  const themeKey='medsTrackerTheme',pref=window.matchMedia('(prefers-color-scheme: dark)');function applyTheme(mode){document.documentElement.dataset.theme=mode;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',mode==='dark'?'#010409':'#f6f8fa');$('#themeToggle').textContent=mode==='dark'?'☀':'◐';$('#themeToggle').title=mode==='dark'?'Switch to light mode':'Switch to dark mode';}applyTheme(localStorage.getItem(themeKey)|| (pref.matches?'dark':'light'));$('#themeToggle').onclick=()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';localStorage.setItem(themeKey,next);applyTheme(next)};pref.addEventListener('change',e=>{if(!localStorage.getItem(themeKey))applyTheme(e.matches?'dark':'light')});
  // ---- Hamburger menu (sections)

  // No login: clear any credentials saved by earlier versions.
  ['medsTracker.auth.v1','medsTracker.remember.v1','medsTracker.unlocked'].forEach(k=>{localStorage.removeItem(k);sessionStorage.removeItem(k)});
  const locked=false;

  // ---- Alerts & alarms for due meds (work while the app is open or running in the background)
  const ALERTS_KEY='medsTracker.alerts.v1',ASTATE_KEY='medsTracker.alertState.v1';
  const ALERT_WINDOW_MS=24*3600*1000,SNOOZE_MS=5*60000,BEEP_FOR_MS=120000;
  const loadJSON=(k,d)=>{try{return {...d,...JSON.parse(localStorage.getItem(k))}}catch{return {...d}}};
  let alerts=loadJSON(ALERTS_KEY,{on:false,lead:10,sound:true,vibrate:true,names:false,wake:false});
  let aState=loadJSON(ASTATE_KEY,{});
  const saveAlerts=()=>{try{localStorage.setItem(ALERTS_KEY,JSON.stringify(alerts))}catch{}};
  const saveAState=()=>{try{localStorage.setItem(ASTATE_KEY,JSON.stringify(aState))}catch{}};
  let actx=null,ringIds=new Set(),ringStart=0,ringTimer=null,testRing=false,lastPrune=0,wakeLock=null;
  const baseTitle=document.title,alarmDlg=$('#alarmDialog'),alertsDlg=$('#alertsDialog');

  function ensureAudio(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch{}}
  function tone(freq,at,dur){const o=actx.createOscillator(),g=actx.createGain();o.type='square';o.frequency.value=freq;g.gain.setValueAtTime(0.0001,at);g.gain.exponentialRampToValueAtTime(0.18,at+0.02);g.gain.exponentialRampToValueAtTime(0.0001,at+dur);o.connect(g);g.connect(actx.destination);o.start(at);o.stop(at+dur+0.02)}
  function playAlarm(){
    if(alerts.vibrate&&navigator.vibrate){try{navigator.vibrate([400,200,400,200,400])}catch{}}
    if(!alerts.sound)return;
    ensureAudio();if(!actx)return;
    const t=actx.currentTime+0.02;[880,1175,880,1175,880,1175].forEach((f,i)=>tone(f,t+i*0.26,0.2));
  }
  function chime(){if(!alerts.sound)return;ensureAudio();if(!actx)return;const t=actx.currentTime+0.02;tone(660,t,0.18);tone(880,t+0.22,0.22)}
  ['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,()=>{if(alerts.on)ensureAudio()},{passive:true}));

  async function notify(title,body,tag){
    if(!('Notification' in window)||Notification.permission!=='granted')return;
    const opts={body,tag,renotify:true,requireInteraction:true,vibrate:[300,150,300],data:{url:'./'}};
    try{const reg=navigator.serviceWorker&&await navigator.serviceWorker.ready;if(reg&&reg.showNotification)await reg.showNotification(title,opts);else new Notification(title,opts)}catch{}
  }
  const medLabel=a=>{const o=db.orders.find(x=>x.id===a.orderId);return `${bed(o?.bedId)?.name||'Bed'} / ${oName(o)}`};
  function notifyMeds(kind,list){
    if(document.visibilityState==='visible')return false; // the in-app alarm or toast covers this
    const n=list.length,pre=kind==='pre';
    const title=pre?(n===1?'1 med due soon':`${n} meds due soon`):(n===1?'1 med due now':`${n} meds due now`);
    const body=alerts.names?list.slice(0,4).map(medLabel).join('\n')+(n>4?`\n+${n-4} more`:''):(pre?`Due within ${alerts.lead} min. Open Meds tracker.`:'Open Meds tracker to review.');
    notify(title,body,pre?'meds-pre':'meds-due');
    return true;
  }

  function alarmRow(a,now){
    const o=db.orders.find(x=>x.id===a.orderId),b=bed(o?.bedId),at=localStamp(a.date,a.time).getTime(),late=now-at>=60000;
    return `<div class="item due-item${late?' is-overdue':''}"><div class="item-main"><div class="item-title">${bedTag(b)}<span>${escape(oName(o))} · ${escape(o?.dose??'')} ${escape(o?.unit||'mg')}${o?.volume==null?'':` · ${num(o.volume)} mL`}</span></div><div class="item-sub">${escape(fmtTime(a.time))} · ${escape(o?.route||'Route not set')}</div><div class="item-sub">${late?`<span class="overdue-text">Overdue by ${relTime(now-at)}</span>`:'Due now'}</div></div><div class="item-actions"><label class="chk"><input type="checkbox" data-given="${a.id}"> Given</label></div></div>`;
  }
  function stopRinging(){
    clearInterval(ringTimer);ringTimer=null;ringIds=new Set();
    if(alarmDlg.open&&!testRing)alarmDlg.close();
    document.title=baseTitle;$('#alertsBtn').classList.remove('ringing');
    try{navigator.clearAppBadge&&navigator.clearAppBadge()}catch{}
  }
  function showRinging(list,now){
    const fresh=list.some(a=>!ringIds.has(a.id));
    ringIds=new Set(list.map(a=>a.id));
    const html=list.slice(0,8).map(a=>alarmRow(a,now)).join('')+(list.length>8?`<p class="muted">and ${list.length-8} more. See the Overview.</p>`:'');
    const box=$('#alarmList');if(box.dataset.sig!==html){box.innerHTML=html;box.dataset.sig=html}
    $('#alarmTitle').textContent=list.length===1?'1 med due':`${list.length} meds due`;
    if(!alarmDlg.open)alarmDlg.showModal();
    if(fresh||!ringTimer){ringStart=Date.now();playAlarm();clearInterval(ringTimer);ringTimer=setInterval(()=>{if(Date.now()-ringStart<BEEP_FOR_MS)playAlarm()},4000)}
    document.title=`⏰ ${list.length} due · ${baseTitle}`;$('#alertsBtn').classList.add('ringing');
    try{navigator.setAppBadge&&navigator.setAppBadge(list.length)}catch{}
  }
  function ackRinging(snooze){
    if(testRing){testRing=false;alarmDlg.close();return}
    const now=Date.now();
    for(const id of ringIds){const r=aState[id]||(aState[id]={});r.notif=0;if(snooze)r.snooze=now+SNOOZE_MS;else r.ack=1}
    saveAState();stopRinging();
  }
  $('#alarmDismiss').onclick=()=>ackRinging(false);
  $('#alarmSnooze').onclick=()=>ackRinging(true);
  alarmDlg.addEventListener('cancel',e=>{e.preventDefault();ackRinging(true)});
  function testAlarm(){
    ensureAudio();testRing=true;
    $('#alarmTitle').textContent='Test alarm';
    const box=$('#alarmList');box.dataset.sig='';box.innerHTML='<p>This is how a due med alarm will look and sound. Nothing has been changed.</p>';
    if(!alarmDlg.open)alarmDlg.showModal();
    playAlarm();
  }

  function alertTick(){
    if(locked||testRing||!gateEl.hidden)return; // no alarms while logged out or still choosing a session
    if(!alerts.on){if(ringIds.size||alarmDlg.open)stopRinging();return}
    const now=Date.now(),ringing=[],pre=[];let dirty=false;
    if(now-lastPrune>60000){lastPrune=now;const ids=new Set(db.administrations.map(a=>a.id));for(const id of Object.keys(aState))if(!ids.has(id)){delete aState[id];dirty=true}}
    for(const a of admins()){
      if(a.status!=='Pending')continue;
      const at=localStamp(a.date,a.time).getTime();if(isNaN(at))continue;
      let r=aState[a.id];if(!r||r.at!==at){r=aState[a.id]={at};dirty=true}
      if(alerts.lead>0&&!r.pre&&now>=at-alerts.lead*60000&&now<at){r.pre=1;pre.push(a);dirty=true}
      if(now>=at&&now-at<=ALERT_WINDOW_MS&&!r.ack&&(!r.snooze||now>=r.snooze))ringing.push(a);
    }
    if(pre.length){
      if(document.visibilityState==='visible'){toast(`${pre.length} med${pre.length===1?'':'s'} due within ${alerts.lead} min`);chime()}
      else notifyMeds('pre',pre);
    }
    if(ringing.length){
      ringing.sort(sortAdm);
      const fresh=ringing.filter(a=>!aState[a.id].notif);
      if(fresh.length&&notifyMeds('due',fresh)){fresh.forEach(a=>aState[a.id].notif=1);dirty=true}
      showRinging(ringing,now);
    }else if(ringIds.size||alarmDlg.open)stopRinging();
    if(dirty)saveAState();
  }

  async function syncWake(){
    try{
      if(alerts.on&&alerts.wake&&!locked&&document.visibilityState==='visible'&&navigator.wakeLock){
        if(!wakeLock){wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null})}
      }else if(wakeLock){await wakeLock.release();wakeLock=null}
    }catch{}
  }
  function permissionText(){
    if(!('Notification' in window))return 'System notifications are not available in this browser. On iPhone and iPad they need the app added to the Home Screen. Sound alarms still work while the app is open.';
    return {granted:'System notifications are allowed.',denied:'System notifications are blocked. Allow them in your browser or phone settings.',default:'System notifications have not been allowed yet.'}[Notification.permission];
  }
  function syncAlertsUI(){
    $('#alertsOn').checked=alerts.on;$('#alertsLead').value=String(alerts.lead);
    $('#alertsSound').checked=alerts.sound;$('#alertsVibrate').checked=alerts.vibrate;$('#alertsNames').checked=alerts.names;$('#alertsWake').checked=alerts.wake;
    $('#alertsPerm').textContent=permissionText();
    const btn=$('#alertsBtn');btn.textContent=alerts.on?'🔔':'🔕';btn.title=alerts.on?'Alerts on':'Alerts off';
  }
  $('#alertsBtn').onclick=()=>{syncAlertsUI();alertsDlg.showModal()};
  alertsDlg.addEventListener('change',async e=>{
    const t=e.target;
    if(t.id==='alertsOn'){
      alerts.on=t.checked;
      if(alerts.on){ensureAudio();if('Notification' in window&&Notification.permission==='default'){try{await Notification.requestPermission()}catch{}}}
    }else if(t.id==='alertsLead')alerts.lead=Number(t.value);
    else if(t.id==='alertsSound')alerts.sound=t.checked;
    else if(t.id==='alertsVibrate')alerts.vibrate=t.checked;
    else if(t.id==='alertsNames')alerts.names=t.checked;
    else if(t.id==='alertsWake')alerts.wake=t.checked;
    saveAlerts();syncAlertsUI();syncWake();alertTick();
  });
  $('#alertsTest').onclick=testAlarm;
  document.addEventListener('visibilitychange',()=>{syncWake();alertTick()});
  setInterval(alertTick,2000);
  syncAlertsUI();

  // Splash screen (1.5s cycle) followed by the session selection screen.
  const splash=$('#splash');
  setTimeout(()=>{
    splash?.classList.add('hide');
    setTimeout(()=>{
      splash?.remove();
      openSessionGate();alertTick();
    },420);
  },1500);
  // Avoid browser focus zoom on small devices and ensure fields relinquish focus on outside taps.
  document.addEventListener('focusin',e=>{if(e.target.matches('input,select,textarea'))e.target.classList.add('input-focused')});document.addEventListener('focusout',e=>{if(e.target.matches('input,select,textarea'))e.target.classList.remove('input-focused')});document.addEventListener('pointerdown',e=>{const activeEl=document.activeElement;if(activeEl&&activeEl.matches('input,select,textarea')&&!e.target.closest('input,select,textarea,.suggest'))activeEl.blur()},{passive:true});
  render();
})();