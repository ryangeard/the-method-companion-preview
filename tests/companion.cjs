const {JSDOM}=require('jsdom');
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
async function run(){
const html=fs.readFileSync('site/index.html','utf8');
const dom=new JSDOM(html,{url:'http://localhost:8124',pretendToBeVisual:true,runScripts:'outside-only'});
let win=dom.window;const doc=win.document,context=dom.getInternalVMContext(),mods={};
win.scrollTo=()=>{};win.HTMLElement.prototype.scrollIntoView=()=>{};win.confirm=()=>true;win.prompt=()=>{};
win.HTMLDialogElement.prototype.showModal=function(){this.open=true};win.HTMLDialogElement.prototype.close=function(){this.open=false};
let errs=[];win.addEventListener('error',e=>{console.error(e.message);errs.push(e.message)});
for(const s of doc.scripts)if(s.textContent)vm.runInContext(s.textContent,context);
function module(name){
 const id=name.replace('./','');
 return mods[id]??=new vm.SourceTextModule(fs.readFileSync('site/'+id,'utf8'),{context,identifier:id});
}
const entry=module('app.js');await entry.link(name=>module(name));await entry.evaluate();
const $=s=>doc.querySelector(s), click=s=>{assert.ok($(s),s);$(s).click()},tab=t=>click('#tabs [data-go='+t+']'),nav=()=>[...doc.querySelectorAll('#tabs button')].map(e=>e.textContent).join('|');
assert.equal(nav(),'Home|Study|Scan|PE Lab|Progress');
console.log(nav());
click('[data-go="fitness"]');assert.ok($('h1'));console.log($('h1').textContent);
tab('practicals'); click('[data-go="tools/teams"]');console.log($('h1').textContent);
tab('practicals'); click('[data-go="notebook"]');assert.ok($('#labbox'));
tab('practicals');click('[data-go="classes"]');click('[data-session="create"]');assert.equal(doc.querySelectorAll('.tests input').length,11);
click('[data-course=hhd]');console.log(nav());assert.equal(nav(),'Home|Study|Scan|Practice|Progress');
assert.ok($('.hhero'));assert.equal($('[data-go=practicals]'),null);
tab('home');click('[data-go="hhd/data"]');assert.ok($('h1').textContent.includes('Data'));
tab('home');click('[data-go="hhd/cases"]');assert.ok($('h1').textContent.includes('Cases'));
tab('study');click('[data-go=common]');assert.ok($('#cr-count').textContent.startsWith('100 of'));
click('[data-group=Unwind]');click('[data-bookmark]');click('[data-group=Saved]');assert.equal($('#cr-count').textContent,'1 of 100');
click('[data-block]');assert.ok($('#remaining'));click('[data-act=toggle]');click('[data-act=leave]');assert.ok($('#cr-search'));assert.ok($('#focusFlag'));
tab('progress');assert.ok($('#official'));click('[data-course=pe]');assert.ok($('#official'));
tab('study');click('[data-act=quiz]');click('[data-act=pick-0]');assert.ok($('#answer'));
tab('home');click('[data-act=dates]');assert.ok($('#sacForm'));
tab('scan');assert.ok(!$('#scan-home').hidden);click('[data-start]');assert.ok($('dialog.sc-dialog[open]'));
assert.ok($('#submitLink').href.includes('physical_education'));
click('[data-course=hhd]');assert.ok($('#submitLink').href.includes('health_and_human_development'));
tab('home');win.location.hash='join-ABC2345';await new Promise(r=>setTimeout(r,60));assert.equal($('#joinClass input').value,'ABC2345');
assert.equal(errs.length,0);console.log('PASS integrated navigation, fitness, teams, notebook, class wizard, HHD deep links, Common Room bookmarks and timer, dates, quiz, scanner, subject routing, join code');win.close();
}
run().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
