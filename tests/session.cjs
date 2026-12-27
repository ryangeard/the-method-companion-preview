const base=require('node:path').resolve(__dirname,'..');
const dir=base+'/site/';
const {JSDOM}=require('jsdom');
const fs=require('fs'),vm=require('vm'),cp=require('child_process'),assert=require('assert').strict;
const origin='http://localhost:8124', health='http://127.0.0.1:8787/healthz';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let proc;const sessions=[];
async function serve(){
  if(await fetch(health).catch(()=>null))return;
  proc=cp.spawn(process.execPath,[base+'/api/server.mjs'],{env:{...process.env,PORT:8787,COMPANION_ORIGIN:origin},stdio:'inherit'});
  for(let i=0;i<25;i++){await wait(50);if(await fetch(health).catch(()=>null))return}
  throw Error('No local API');
}
async function build(name,detail={}){
  const dom=new JSDOM('<!doctype html><main id="main"></main>',{url:origin,pretendToBeVisual:true,runScripts:'outside-only'});
  const win=dom.window;
  const context=dom.getInternalVMContext();
  const m=name=>new vm.SourceTextModule(fs.readFileSync(dir+name,'utf8'),{context,identifier:name});
  const entry=m('classes.js');await entry.link(spec=>m(spec));await entry.evaluate();
  const logs=[],downloads=[],payloads=[];
  win.AbortController=AbortController;
  const nativeInterval=win.setInterval.bind(win);win.setInterval=(cb,ms)=>nativeInterval(cb,Math.min(ms,175));
  win.fetch=async(url,options)=>{
    assert.equal(url,'http://127.0.0.1:8787/trial');
    const r=await fetch(url,{...options,headers:{...options.headers,Origin:origin}}).catch(e=>{console.error(e);throw e});
    payloads.push({act:JSON.parse(options.body).act,status:r.status});
    return r;
  };
  win.scrollTo=()=>{};win.prompt=()=>{};win.confirm=()=>true;
  win.URL.createObjectURL=()=>'';win.URL.revokeObjectURL=()=>{};
  win.Blob=class Capture {constructor(parts){downloads.push(parts.join(''))}};
  win.HTMLAnchorElement.prototype.click=()=>{};
  const find=sel=>win.document.querySelector(sel);
  const ctx={detail,toast:s=>logs.push(s),open:()=>{}};
  const stop=entry.namespace.mount(find('main'),ctx);
  const click=id=>{
    const b=find('[data-session="'+id+'"]');if(!b||b.disabled)throw Error(name+' no '+id+': '+find('main').innerHTML.slice(-520));b.click();
  };
  const waitFor=async(fn,msg)=>{
    for(let i=0;i<120;i++){
      if(fn())return;
      await wait(40);
    }
    throw Error(name+' failed '+msg+' '+JSON.stringify(logs)+' '+find('main').innerHTML.slice(-1100));
  };
  const change=station=>{find('#station').value=station;find('#station').dispatchEvent(new win.Event('change',{bubbles:true}))};
  const submit=id=>{
    const f=find('#'+id);assert.ok(f.checkValidity(),'Invalid '+id);f.requestSubmit()
  };
  const get=id=>find('[data-session="'+id+'"]');
  const ready=id=>waitFor(()=>get(id)&&!get(id).disabled,id+' button');
  const status=(txt,sel='#entries')=>waitFor(()=>find(sel)?.textContent.includes(txt),sel+' '+txt);
  const score=async(id,value)=>{
    click('edit-'+id);
    find('[name=score]').value=value;
    find('[name=score]').dispatchEvent(new win.Event('input',{bubbles:true}));
    submit('sendScore');
    await waitFor(()=>!find('#sendScore'),'save '+id);
  };
  const obj={root:find('main'),find,get,click,ready,submit,score,change,waitFor,status,logs,downloads,payloads,
    current:entry.namespace.current,stop(){stop();win.close()}};
  sessions.push(obj);return obj;
}
async function run(){
  await serve();
  const t=await build('teacher');
  t.click('create');
  t.find('[name=size]').value=6;
  t.find('[value=sprint]').checked=true;
  t.submit('newClass');await t.ready('copy');
  const code=t.current().code;
  assert.ok(t.find('.invitation svg path').getAttribute('d').length>500);
  const s=await build('student',{join:code});
  assert.equal(s.find('[name=code]').value,code);
  s.submit('joinClass');await s.ready('edit-1');
  assert.equal(s.current().seat,1);
  assert.equal(t.find('#inviteUrl').value,origin+'/#join-'+code);
  s.click('edit-1');const l=s.find('#classLevel'),h=s.find('#classShuttle'),n=s.find('[name=score]');
  assert.ok(l&&h&&n);
  let total=0;
  for(let lev=1;lev<=21;lev++){
   l.value=lev;l.onchange();
   assert.equal(n.value,'');
   for(let x=1;x<h.options.length;x++){h.value=x;h.onchange();assert.equal(n.valueAsNumber,++total)}
  }
  assert.equal(total,247);
  for(let value=1;value<=247;value++){
   n.value=value;n.oninput();const {value:a}=l,{value:b}=h;
   assert.ok(a&&b);h.onchange();assert.equal(n.valueAsNumber,value)
  }
  n.value=48;n.oninput();assert.equal(l.value,'6');assert.equal(h.value,'7');
  s.click('cancel');console.log('PASS join link and round-trip conversion of all 247 shuttles');
  await s.score(1,24);await s.status('For review');
  t.click('add');await t.ready('edit-2');
  assert.ok(t.get('verify-1'));assert.ok(!s.get('edit-2'));
  console.log('PASS Teacher setup, QR, invite, student pending and manual runner');
  t.click('return-1');
  await s.status('Check score');
  await s.score(1,26);await t.status('26 shuttles');
  t.click('verify-1');await s.status('Verified');
  assert.ok(!s.get('edit-1'));
  await t.score(1,27);await s.status('27 shuttles');
  console.log('PASS return, correction, verification, teacher correction and student display');
  await t.score(2,41);
  t.change('sprint');s.change('sprint');
  await s.score(1,4.73);await t.status('4.73 s');
  t.click('verify-1');await t.status('Verified');
  assert.ok(!s.find('#grid'));const pick=t.find('[data-cell="beep-1"]');
  assert.ok(pick.textContent.includes('27 shuttles'));assert.ok(t.find('[data-cell="sprint-2"]').textContent.includes('Missing'));
  t.find('#runner-1').ownerDocument.defaultView.HTMLElement.prototype.scrollIntoView=()=>{};
  pick.click();assert.equal(t.find('#station').value,'beep');assert.equal(t.find('main').ownerDocument.activeElement.id,'runner-1');
  t.change('sprint');console.log('PASS teacher grid and station navigation');t.click('export');
  const csv=t.downloads.at(-1);
  assert.ok(csv.includes('1,20 m shuttle run,27,shuttles,verified,joined'));
  assert.ok(csv.includes('2,20 m shuttle run,41,shuttles,verified,teacher device'));
  assert.ok(csv.includes('1,20 m sprint,4.73,s,verified,joined'));
  assert.ok(csv.includes('2,20 m sprint,,s,missing,teacher device'));
  console.log('PASS multi-station CSV, verified and missing, participant source');
  t.click('return-1');
  await s.status('Check score');s.click('edit-1');s.find('[name=score]').value='4.67';
  await t.score(1,4.81);
  s.submit('sendScore');await s.status('4.81 s');
  console.log('PASS revised score cannot overwrite verified result');
  t.click('remove-1');await s.status('Waiting');
  await s.score(1,5.12);await t.status('5.12 s');
  console.log('PASS removal and resubmission');
  t.click('lock');await s.status('Entries closed','#sync');
  assert.ok(!s.get('edit-1'));console.log('PASS edits hidden for pending score on lock');
  t.click('lock');await s.status('Open for entries','#sync');
  s.click('leave');assert.equal(s.current(),null);assert.ok(s.find('#joinClass'));
  console.log('PASS lock, reopen, student leaves');
  s.submit('joinClass');await s.ready('edit-3');s.click('edit-3');
  s.click('leave');s.submit('joinClass');
  await s.waitFor(()=>s.find('#entries'),'return after unsaved score');
  assert.ok(s.get('edit-4'),'rejoin after leaving in the middle of an edit');
  t.click('end');await t.waitFor(()=>t.find('#joinClass'),'teacher end');
  await s.waitFor(()=>s.find('#joinClass'),'student end');
  assert.equal(t.current(),null);assert.equal(s.current(),null);
  console.log('PASS session end and both roles signed out');
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{for(const s of sessions)s.stop();proc?.kill()});
