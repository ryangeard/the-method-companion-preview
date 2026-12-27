import {tests,shuttleLabel} from './fitness.js';
import Code from './qr.js';

const api = location.hostname==='localhost'?'http://127.0.0.1:8787/trial':'https://method-companion-trials.onrender.com/trial';
const storeKey='tm.trial.v1', lookup=id=>tests.find(t=>t.id===id);
const pattern=/^[A-HJ-NP-Z2-9]{7}$/;
let memory=null;
export function current(){
  try{memory=JSON.parse(sessionStorage.getItem(storeKey))||memory}catch{}
  return memory?.until>Date.now()&&pattern.test(memory.code)?memory:null
}
function setSession(s){
  memory=s;
  try{if(s)sessionStorage.setItem(storeKey,JSON.stringify(s));else sessionStorage.removeItem(storeKey)}catch{}
}
async function request(session,act,more={}){
  const timeout=new AbortController(),tid=setTimeout(()=>timeout.abort(),65000);
  try{
    const response=await fetch(api,{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',
      headers:{'Content-Type':'application/json',...(session?.token?{Authorization:'Bearer '+session.token}:{})},
      body:JSON.stringify({act,code:session?.code,...more}),signal:timeout.signal});
    const data=await response.json();
    if(!response.ok)throw Object.assign(Error(data.error),{status:response.status});
    return data
  }catch(e){if(e.status)throw e;throw Error('Connection interrupted. Check the session before sending again.')}
  finally{clearTimeout(tid)}
}
const text=(id,n)=>id==='beep'?shuttleLabel(n)+' · '+n+' shuttles':n+' '+lookup(id).unit;
const shareUrl=code=>location.origin+location.pathname+'#join-'+code;
function qr(code){
  const q=new Code(0,0);q.addData(shareUrl(code));q.make();
  const n=q.getModuleCount();let d='';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+='M'+c+' '+r+'h1v1h-1z';
  return `<svg width="190" height="190" viewBox="-4 -4 ${n+8} ${n+8}" role="img" aria-label="Join code ${code}" shape-rendering="crispEdges"><rect x="-4" y="-4" width="100%" height="100%" fill="white"/><path d="${d}"/></svg>`
}
function download(s,data){
  const rows=[['Participant','Test','Score','Unit','Review','Source']];
  for(const p of data.people)for(const id of data.tests){
    const a=p.results[id],t=lookup(id);
    rows.push([p.id,t.name,a?.score??'',t.unit,a?.state||'missing',p.manual?'teacher device':'joined'])
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  a.download='Method-PE-'+s.code+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
}
const styles=`<style>
.trial{max-width:730px;margin:auto}.trial .pagehead{align-items:center}.trial h1{font-size:clamp(2.1rem,9vw,3.5rem)}.trial .link{flex:none}
.trial .tests label{display:flex;align-items:center;gap:12px;padding:10px 0;font-size:.96rem;border-bottom:1px solid var(--line)}
.trial .tests input{width:21px;min-height:21px;height:21px;accent-color:var(--accent);flex:none}
.trial .code{font-size:clamp(1.65rem,7vw,2.35rem);letter-spacing:.08em;line-height:1.2}.trial .invitation{text-align:center}.trial .invitation svg{display:block;margin:0 auto}
.trial .entry{padding:13px}.trial .entry+.entry{border-top:1px solid var(--line)}.trial .entry button{font-size:.92rem}
.trial #sessionError:not(:empty){background:#ffe9c7;padding:12px;border-radius:10px;margin-bottom:12px;color:#622901}
.trial .tag{background:var(--soft);padding:5px 9px;font-weight:650;font-size:.82rem;border-radius:8px;color:var(--accent)}
.trial .tag.verified{background:#dfeee5;color:#125740}
.trial .metrics{display:grid;grid-template-columns:repeat(3,1fr);border-radius:12px;background:#131512;color:white;text-align:center;padding:15px 4px;font-size:.78rem;gap:3px}
.trial .metrics b{font-size:1.6rem;letter-spacing:-.04em;display:block}
.trial .station{margin:12px 0}.trial .btn{padding-inline:10px}.trial .health{display:block;padding:10px 0 0;text-align:center}.trial .tag:empty{display:none}
.trial .review{display:flex;gap:17px;flex-wrap:wrap}.trial .review button{min-height:37px}
</style>`;
const button=(cmd,label,cls='btn alt')=>`<button type="button" data-session="${cmd}" class="${cls}">${label}</button>`;
const warning='Preview only. Use made-up scores and participant numbers. Entries are held temporarily for up to two hours and disappear if the service restarts.';
export function mount(root,ctx){
  let session=current(),data=null,active=ctx.detail?.test,disposed=false,polling=false,sending=false,editing=null;
  const invite=pattern.test(ctx.detail?.join||'')?ctx.detail.join:'';
  const teacher=()=>session?.role==='teacher';
  const find=key=>root.querySelector(key);
  const error=msg=>{if(find('#sessionError'))find('#sessionError').textContent=msg};
  const clock=until=>new Date(until).toLocaleTimeString('en-AU',{hour:'numeric',minute:'2-digit'});
  function wrap(title,content){
    root.innerHTML=styles+`<div class="trial"><div class="pagehead"><h1>${title}<span>.</span></h1><button class="link" data-go="practicals">PE Lab</button></div><div id="sessionError" role="status"></div>${content}</div>`;
  }
  function start(){
    editing=null;data=null;active=null;
    wrap('Class session',`<div class="stack"><form id="joinClass" class="panel stack">
    <span class="eyebrow">Student</span><h2>Join a class trial</h2><label>Session code<input name="code" maxlength="7" autocapitalize="characters" pattern="[a-zA-Z2-9]{7}" placeholder="7 characters" required value="${invite}"></label>
    <button class="btn">Join session</button><p class="note">${warning}</p></form>
    <section class="panel stack"><span class="eyebrow">Teacher</span><h2>Run a session</h2><p>Choose up to six stations. Share a QR code or enter scores on one device.</p>${button('create','Set up a class trial')}</section>
    <a class="btn alt" href="https://themethodeducation.com.au/practical-lab?view=teacher">School teacher workspace ↗</a></div>`)
  }
  function setup(){
    wrap('Set up',`<form class="panel stack" id="newClass"><label>Participant limit<input name="size" type="number" value="24" min="1" max="60" required></label>
      <div class="tests"><h2>Choose 1–6 stations</h2>${tests.map(t=>`<label><input type="checkbox" name="tests" value="${t.id}" ${t.id==='beep'?'checked':''}>${t.name}</label>`).join('')}</div>
      <p class="note">${warning} Keep this tab open to retain teacher access. Download your CSV before finishing.</p>
      <button class="btn">Start session</button>${button('back','Cancel')}</form>`)
  }
  function show(){
    const code=session.code;
    wrap(teacher()?'Class results':'My stations',`<div class="stack">
      ${teacher()?`<div class="panel invitation stack"><span class="eyebrow">Join with code</span><b class="code">${code}</b><details style="margin:0" ${data.people.length?'':'open'}><summary>Show QR code</summary>${qr(code)}</details><div class="duo">${button('copy','Copy link')}${button('add','Add runner')}</div></div>`:
      `<div class="panel stack"><span class="eyebrow">Session ${code}</span><h2>Participant ${session.seat}</h2><p class="note">Only your results appear here. Your teacher can review and correct them.</p></div>`}
      <div><div id="stats"></div><span id="sync" class="note health" role="status"></span></div>
      <label>Station<select id="station">${data.tests.map((id,i)=>`<option value="${id}" ${active===id?'selected':''}>${i+1}. ${lookup(id).name}</option>`).join('')}</select></label>
      <div id="entries"></div>
      <p class="note">${warning} Scheduled end at ${clock(session.until)}.</p>
      ${teacher()?`<div class="duo">${button('lock','Close entries')}${button('export','Export CSV')}</div>${button('end','End and erase session','link')}`:button('leave','Leave session','link')}
      </div>`);
    draw();
  }
  function draw(){
    if(!data||disposed||!find('#entries'))return;
    const n=data.people.length,items=data.people.map(p=>p.results[active]).filter(Boolean);
    const count=items.filter(r=>r.state==='verified').length;
    find('#stats').innerHTML=teacher()?`<div class="metrics"><span><b>${n}/${data.size}</b>Participants</span><span><b>${items.length}</b>Recorded</span><span><b>${count}</b>Verified</span></div>`:'';
    if(teacher()){
      find('[data-session="lock"]').textContent=data.locked?'Reopen entries':'Close entries';
      find('[data-session="add"]').disabled=data.locked||n>=data.size;
    }
    find('#sync').textContent=(data.locked?'Entries closed':'Open for entries')+' · Updated '+new Date().toLocaleTimeString('en-AU');
    if(editing)return;
    const t=lookup(active);
    find('#entries').innerHTML=`<div class="stack">${teacher()&&['paced','countdown'].includes(t.mode)?button('run','Run '+t.name,'btn'):''}
    ${!teacher()?`<details style="margin:0"><summary>Station instructions</summary><p>${t.setup}</p><ol>${t.steps.map(s=>'<li>'+s+'</li>').join('')}</ol></details>`:''}
    <div class="list">${n?data.people.map(p=>{
      const r=p.results[active],can=teacher()||(!data.locked&&r?.state!=='verified');
      return `<div class="entry"><div class="row"><b>${teacher()?'No. '+p.id+(p.manual?' · Manual':''):'My result'}</b><span class="tag ${r?.state||''}">${({pending:'For review',verified:'Verified',returned:'Check score'})[r?.state]||'Waiting'}</span></div>
        <div class="row"><span>${r?text(active,r.score):'No result yet'}</span>${can?button('edit-'+p.id,r?'Edit':'Enter score','link'):''}</div>
        ${teacher()&&r?`<div class="review">${r.state!=='verified'?button('verify-'+p.id,'Verify','link'):''}${!p.manual&&r.state!=='returned'?button('return-'+p.id,'Return','link'):''}${button('remove-'+p.id,'Remove','link')}</div>`:''}</div>`
    }).join(''):'<p class="padded note">Waiting for participants. Select Add runner for anyone sharing your device.</p>'}</div></div>`;
  }
  function edit(id){
    const t=lookup(active),r=data.people.find(p=>p.id===id)?.results[active];
    editing={seat:id,test:active,rev:r?.rev||0};
    find('#entries').innerHTML=`<form id="sendScore" class="panel stack"><h2>Participant ${id}</h2><label>${t.name} · ${t.unit}<input type="number" name="score" step="${t.step}" min="${t.min}" max="${t.max}" value="${r?.score??''}" required inputmode="${t.step<1?'decimal':'numeric'}"></label>
    ${t.id==='beep'?'<output class="note" id="level">Enter total completed shuttles.</output>':''}
    <button class="btn">${teacher()?'Save and verify':'Send to teacher'}</button>${button('cancel','Cancel')}</form>`;
    const field=find('[name=score]');if(t.id==='beep')field.oninput=()=>find('#level').textContent=shuttleLabel(field.valueAsNumber)||'Enter total completed shuttles.';
    field.focus()
  }
  function apply(next){
    if(data&&next.version<data.version)return;
    data=next;if(!data.tests.includes(active))active=data.tests[0];
    if(!find('#entries'))show();else draw()
  }
  async function refresh(){
    if(!session||disposed||polling||sending||document.hidden)return;
    polling=true;const requested=session;
    try{
      const next=await request(requested,'read');
      if(disposed||session!==requested)return;
      if(data?.version!==next.version||!find('#entries'))apply(next);
      else if(find('#sync'))find('#sync').textContent=(data.locked?'Entries closed':'Open for entries')+' · Updated '+new Date().toLocaleTimeString('en-AU');
    }catch(e){
      if(disposed||session!==requested)return;
      if(e.status===404||e.status===403){setSession(null);session=null;start()}
      if(find('#sync'))find('#sync').textContent='Reconnecting…';
      else error(e.message)
    }finally{polling=false}
  }
  async function command(act,fields={}){
    if(sending)return;
    sending=true;error('');
    const controls=[...root.querySelectorAll('button:enabled,select:enabled')];controls.forEach(b=>b.disabled=true);
    const delay=setTimeout(()=>{if(!disposed)error('Connecting to the class service. The first session may take a minute.')},900);
    try{
      const next=await request(session,act,fields);
      if(disposed)return;
      error('');
      if(act==='end'){setSession(null);session=data=null;start();return}
      if(next.token){editing=data=null;session=next;setSession(next);wrap('Connecting','<p>Opening your session…</p>');window.scrollTo(0,0)}
      else if(act!=='add'){editing=null;apply(next);if(act==='save')ctx.toast(teacher()?'Score verified':'Sent for review')}
    }catch(e){
      if(disposed)return;
      if(e.status===409&&editing){editing=null;draw()}
      error(e.message);ctx.toast(e.message)
    }finally{
      clearTimeout(delay);controls.forEach(b=>b.disabled=false);sending=false;
      if(!disposed&&session){if(data)draw();refresh()}
    }
  }
  function click(e){
    const action=e.target.closest('[data-session]')?.dataset.session;if(!action||sending)return;
    const [act,number]=action.split('-'),seat=Number(number);
    if(act==='create'){setup();window.scrollTo(0,0)}
    if(act==='back')start();
    if(act==='edit')edit(seat);
    if(act==='cancel'){editing=null;draw()}
    if(act==='copy')navigator.clipboard?.writeText(shareUrl(session.code)).then(()=>ctx.toast('Join link copied')).catch(()=>prompt('Copy this link',shareUrl(session.code)))||prompt('Copy this link',shareUrl(session.code));
    if(act==='run')ctx.open('fitness',{test:active,classRun:true});
    if(act==='export')download(session,data);
    if(act==='lock')command('lock',{locked:!data.locked});
    if(act==='add')command('add');
    if(act==='end'&&confirm('Erase all session results now? Download the CSV first if you need a copy.'))command('end');
    if(act==='leave'&&confirm('Leave and lose access to this participant number? Your entries remain with the teacher until the session ends.')){setSession(null);session=data=null;start()}
    if(['verify','return','remove'].includes(act)){
      if(act==='remove'&&!confirm('Remove this score?'))return;
      command(act,{seat,test:active,rev:data.people.find(p=>p.id===seat).results[active].rev})
    }
  }
  function submit(e){
    e.preventDefault();const f=new FormData(e.target);
    if(e.target.id==='joinClass')return command('join',{code:f.get('code').trim().toUpperCase()});
    if(e.target.id==='newClass'){
      const tests=f.getAll('tests');
      if(!tests.length||tests.length>6)return ctx.toast('Choose one to six stations.');
      return command('create',{size:Number(f.get('size')),tests})
    }
    if(e.target.id==='sendScore')command('save',{...editing,score:Number(f.get('score'))})
  }
  const change=e=>{if(e.target.id==='station'){active=e.target.value;editing=null;draw()}};
  if(!session)start();else{wrap('Class session','<p>Opening your session…</p>');refresh()}
  root.addEventListener('click',click);root.addEventListener('change',change);root.addEventListener('submit',submit);
  const tick=setInterval(refresh,3500);
  return ()=>{disposed=true;clearInterval(tick);root.removeEventListener('click',click);root.removeEventListener('change',change);root.removeEventListener('submit',submit)}
}

export function picker(test,toast) {
  let snapshot=null,dead=false,busy=false;
  const session=current();
  if(session?.role!=='teacher')return {};
  const popup=document.createElement('dialog');
  popup.style.cssText='width:min(420px,94vw);max-height:74vh;overflow:auto;border:0;border-radius:16px;padding:18px;color:var(--ink);background:var(--bg)';
  document.body.appendChild(popup);
  const refresh=async()=>{if(!busy&&current())try{const next=await request(session,'read');if(!snapshot||snapshot.version<next.version)snapshot=next}catch{}};
  refresh();const poll=setInterval(refresh,5500);
  function onFinish(score){
    if(dead||busy)return;
    if(!snapshot)return toast('Waiting for the class list. Note '+text(test,score)+'.');
    const runners=snapshot.people.filter(p=>!p.results[test]);
    popup.innerHTML=`<div class="stack"><div class="row"><h2>${text(test,score)}</h2><button class="link" data-cancel>Cancel</button></div>
      <p class="note">Select a number to verify this result. The test keeps running.</p>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${runners.map(p=>`<button class="btn alt" data-runner="${p.id}">${p.id}</button>`).join('')}</div>${button('manual','Add new runner')}</div>`;
    popup.querySelector('[data-session]').disabled=snapshot.size<=snapshot.people.length||snapshot.locked;
    popup.showModal();
    popup.onclick=async e=>{
      const b=e.target.closest('button');if(!b||busy)return;
      popup.close();if(b.hasAttribute('data-cancel'))return;
      busy=true;
      try{
        const seat=Number(b.dataset.runner)||(await request(session,'add')).seat;
        snapshot=await request(session,'save',{test,seat,score,rev:0});
        if(!dead)toast('No. '+seat+' · '+text(test,score)+' saved')
      }catch{if(!dead)toast('Check class list before retrying · '+text(test,score))}
      finally{busy=false}
    }
  }
  return {onFinish,cleanup(){dead=true;clearInterval(poll);popup.remove()}}
}
