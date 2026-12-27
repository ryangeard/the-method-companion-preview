// Self-study workspace. The only recall source outside this module is the
// existing HHD study deck supplied by the shell. No student text goes to it.
const key = 'method.hhd.practice.v1';
const clean = v => typeof v === 'string' ? v.slice(0, 1800) : '';
const esc = v => clean(v).replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';');
const tasks = {
  cases: [
    {
      id:'radio', title:'School radio',
      evidence:[
        'Sam worries about reading announcements in front of the school.',
        'A friend joins Sam to rehearse each week. Sam becomes more confident about speaking.',
        'Sam starts inviting other students to co-host and builds new friendships.'
      ],
      prompt:'How might social and mental health and wellbeing influence each other for Sam? Trace both directions.',
      fields:['From social to mental','From mental to social'],
      checks:[
        'I used the rehearsal detail to explain how support could influence Sam’s confidence.',
        'I explained how confidence could help Sam connect with others.'
      ],
      hint:'Try starting with the friendships. What changed in Sam’s thinking? Then reverse the direction. What could that change help Sam do with others?'
    },
    {
      id:'routes', title:'Routes to work',
      evidence:[
        'A fictional Australia-wide pilot follows workers returning to work after injury.',
        'Workers describe greater mobility and less difficulty completing a shift.',
        'Across participating workplaces, fewer shifts go unfilled.'
      ],
      prompt:'How could improved physical health and wellbeing act as a resource for Australia at a national level?',
      fields:['What better health could enable','How Australia could benefit'],
      checks:[
        'I linked a change in physical health to a specific work activity.',
        'I explained how that change across many workplaces could benefit Australia.'
      ],
      hint:'Start with something a worker can now do. If the same change occurred across many workplaces, what could it mean for the goods or services Australia can produce?'
    }
  ],
  data: [
    {
      id:'years', title:'A longer life?',
      group:'One fictional Australian district', columns:['2015','2025'], rows:[[80.2,82.3],[70.4,69.8]],
      prompt:'Do both indicators suggest that health improved in this district? Use both years to support your judgement.',
      fields:['How each indicator changed','Your judgement'],
      checks:[
        'I compared the same measure across both years, citing figures and units for each.',
        'I explained why the two measures give a mixed picture of change.'
      ],
      hint:'Life expectancy rose while expected years in full health fell. Check that your judgement accounts for both directions.'
    },
    {
      id:'places', title:'Two districts',
      group:'Fictional Australian districts in 2025', columns:['North','South'], rows:[[81.6,81.6],[72.1,69.9]],
      prompt:'Does the same life expectancy mean that both populations can expect the same number of years in full health? Compare both districts.',
      fields:['A similarity and a difference','What the comparison shows'],
      checks:[
        'I used figures and units from both districts for each indicator.',
        'I compared expected years in full health without assuming why they differ.'
      ],
      hint:'Both districts report the same life expectancy. Compare the HALE figures. What can you conclude about expected years in full health? The table cannot establish the cause.'
    }
  ]
};
const names = {cases:'Cases',data:'Data',recall:'Recall'};
const icons = {
  cases:'M4 4h16v13H9l-5 4ZM8 9h8M8 13h5',
  data:'M3 4v17h18M7 16v-4m5 4V6m5 10V9',
  recall:'M7 7h14v13H7ZM3 15V3h14M11 12h6m-6 4h4'
};
const icon = id => '<svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+icons[id]+'"/></svg>';
const button = (id,label,cls='btn',extra='') => '<button type="button" data-hhd="'+id+'" class="'+cls+'" '+extra+'>'+label+'</button>';
const title = (label,right='') => '<div class="pagehead"><h1 tabindex="-1">'+label+'<span>.</span></h1>'+right+'</div>';
const style = `<style>
.hwork{--accent:#1f6a50;--soft:#eaf3ee;overflow-wrap:anywhere}
.hwork h1:focus,.hwork [tabindex="-1"]:focus{outline:none}
.hwork .hleft{align-items:flex-start}
.hwork .hhero{position:relative;isolation:isolate;background:#113f32;color:white;border-radius:18px;overflow:hidden;padding:22px;display:grid;align-content:center;justify-items:start;gap:14px;min-height:215px}
.hwork .hhero h2{font:400 clamp(2rem,8vw,2.75rem)/1.12 Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:0;max-width:70%;text-wrap:balance}
.hwork .hhero .eyebrow{color:#c4ebd3}
.hwork .hhero .btn{width:auto;border:none;min-height:44px;font-size:.95rem}
.hwork .hhero svg{position:absolute;right:-15px;bottom:-21px;width:min(49%,260px);z-index:-1}
.hwork .item strong{font-size:1.04rem}
.hwork .htoggle{display:grid;grid-template-columns:1fr 1fr;padding:4px;border-radius:12px;background:#e8eae4;margin-bottom:14px;gap:3px}
.hwork .htoggle button{padding:6px 4px;font-size:.91rem;min-height:44px;line-height:1.3;border-radius:9px}
.hwork .htoggle [aria-pressed=true]{color:var(--accent);background:white;font-weight:700}
.hwork .choice[aria-pressed=true]{background:var(--soft);border-color:var(--accent)}
.hwork .choice[aria-pressed=true] b{background:var(--accent);color:white}
.hwork .hmark{align-items:flex-start;display:flex;gap:10px;cursor:pointer;min-height:44px;line-height:1.45;font-weight:500}
.hwork .hmark input{flex:none;min-height:22px;width:22px;height:22px;accent-color:var(--accent);margin:1px 0}
.hwork .hp{font-size:.95rem;line-height:1.47}
.hwork label{line-height:1.38}
.hwork textarea{line-height:1.42;resize:vertical;font-size:1rem}
.hwork details{margin-top:0}
.hwork summary{color:var(--accent);min-height:44px;padding:10px 0}
.hwork .hmeta{font-size:.85rem;color:var(--dim);padding-top:12px}
.hwork .hpanel{margin-top:12px}
.hwork .hpanel h2{font-size:1.16rem;line-height:1.3}
.hwork .hcol{display:grid;align-items:start;grid-template-columns:minmax(0,1fr);gap:14px}
.hwork table{border-collapse:collapse;width:100%;font-size:.9rem;font-variant-numeric:tabular-nums}
.hwork th,.hwork td{padding:10px 4px;border-bottom:1px solid var(--line);text-align:right}
.hwork th:first-child{text-align:left;font-weight:550;padding-left:0}
.hwork td{font-weight:700;color:var(--accent)}
.hwork .hplot{display:grid;grid-template-columns:auto minmax(36px,1fr) auto;align-items:center;gap:7px;font-size:.88rem;font-variant-numeric:tabular-nums}
.hwork .hplot strong{grid-column:1/-1;margin-top:4px}
.hwork .hplot i{height:12px;background:#e9eeea;border-radius:4px;overflow:hidden}
.hwork .hplot i span{display:block;height:100%;background:var(--accent);border-radius:4px}
.hwork .hrecall{background:var(--soft);padding:20px;border-radius:14px;display:grid;gap:12px;min-height:158px;align-content:center}
.hwork .hverbatim{white-space:pre-wrap}
.hwork .herror{background:#fff0d3;color:#692900;padding:10px 12px;border-radius:9px}
.hwork .herror:empty{display:none}
.hwork .hchoice{font-weight:bold;color:var(--accent);font-size:.86rem}
.hwork .hline{border-top:1px solid var(--line);padding-top:10px}
.hwork .hcards{max-height:360px;overflow-y:auto}
.hwork .hcards .hp{padding-bottom:10px}
@media(min-width:760px){.hwork .hcol{grid-template-columns:1fr 1fr;gap:22px}.hwork .hhero{min-height:256px;padding:25px}}
</style>`;

export function mount(root,ctx) {
  let mode = Object.hasOwn(names,ctx.detail?.mode) ? ctx.detail.mode : '';
  let index = 0, review = false, queue = [], revealed = false, round = 0, known = 0, added = false, plot=false;
  const defaults = (Array.isArray(ctx.bank)?ctx.bank:[]).filter(q=>q?.concept && q.why).map((q,i)=>({id:'b'+i,term:q.concept,note:q.why}));
  let local = true, s;
  try { s = JSON.parse(localStorage.getItem(key)); } catch { local = false; }
  if (!s || typeof s!=='object' || Array.isArray(s)) s={};
  s.custom = Array.isArray(s.custom) ? s.custom.filter(c=>c && /^c[0-9]+$/.test(c.id) && clean(c.term) && clean(c.note)).slice(0,50) : [];
  s.status = s.status && typeof s.status==='object' ? s.status : {};
  const deck = () => [...defaults,...s.custom];
  const find = sel => root.querySelector(sel);
  const all = sel => [...root.querySelectorAll(sel)];
  const task = () => tasks[mode]?.[index];
  function draft() {
    const id = task().id;
    if(!s[id] || typeof s[id]!=='object' || Array.isArray(s[id])) s[id]={};
    const d = s[id];
    if (!Array.isArray(d.pins)) d.pins=[];
    if (!Array.isArray(d.checks)) d.checks=[];
    return d;
  }
  function save() {
    try { localStorage.setItem(key,JSON.stringify(s)); local=true; }
    catch { local=false; }
    showStorage();
  }
  function showStorage(){
    const el=find('[data-save]');
    if(el) el.textContent=local?'':'Device storage unavailable. Keep this screen open to keep working.';
  }
  const list = (id,label,note,status) => button(id,'<span class="ico">'+icon(id)+'</span><span class="itemcopy"><strong>'+label+'</strong><span class="note">'+note+'</span></span><span class="hchoice">'+status+' ›</span>','item');
  function home(){
    const complete = id => tasks[id].filter(t=>s[t.id]?.done).length;
    const total=complete('cases')+complete('data');
    const selected = Object.values(tasks).flat().find(t => t.id===s.last && !s[t.id]?.done);
    const target = selected || Object.values(tasks).flat().find(t=>!s[t.id]?.done) || tasks.cases[0];
    const repeat = deck().filter(c=>s.status[c.id]==='again').length;
    return title('Practice','<span class="eyebrow">HHD</span>')+
      '<div class="hcol"><div class="hhero"><svg aria-hidden="true" viewBox="0 0 175 205" fill="none" stroke="#73bf9a" stroke-width="1.35">'+
      Array.from({length:11},(_,i)=>'<path d="M'+(i*8)+' 210 Q '+ (43+i*7)+' 95 90 '+(115+i*7)+' T185 '+(8+i*8)+'"/>').join('')+
      '</svg><span class="eyebrow">'+(total===4?'Review':selected?'Continue':'Start here')+' · Unit 3</span><h2>'+target.title+'</h2>'+
      button('open-'+target.id, (target.evidence?'Open case':'Explore data')+' →','btn alt')+'</div>'+
      '<div class="stack"><div class="list">'+list('cases','Case studies','Highlight evidence and explain a link.',complete('cases')+'/2')+
      list('data','Data interpretation','Compare life expectancy and HALE.',complete('data')+'/2')+
      list('recall','Recall cards','Revise terms or build your own deck.',repeat?repeat+' due':deck().length)+'</div>'+
      '<p class="note">Ungraded practice. Your notes stay in this browser and are visible to anyone using it. Use fictional examples only.</p></div></div>';
  }
  function evidence(t,d) {
    if (t.evidence) return '<span class="eyebrow">Fictional case</span><h2>'+t.title+'</h2><p class="note">Tap details you want to use in your response.</p>'+
      t.evidence.map((e,i)=>button('pin-'+i,'<b>'+String.fromCharCode(65+i)+'</b><span>'+e+'</span>','choice','aria-pressed="'+d.pins.includes(i)+'"')).join('');
    const chart='<div class="hplot" data-chart '+(plot?'':'hidden')+'>'+t.rows.map((row,i)=>'<strong>'+(i?'HALE':'Life expectancy')+' at birth</strong>'+row.map((v,j)=>'<span>'+t.columns[j]+'</span><i aria-hidden="true"><span style="width:'+v+'%"></span></i><b>'+v.toFixed(1)+'</b>').join('')).join('')+'<span class="note" style="grid-column:1/-1">Scale from 0 to 100 years</span></div>';
    return '<span class="eyebrow">Constructed data · Practice</span><h2>'+t.group+'</h2>'+
      '<table data-table '+(plot?'hidden':'')+'><caption class="sr">'+t.title+' · Years at birth</caption><thead><tr><th scope="col">At birth</th>'+t.columns.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+
      t.rows.map((r,i)=>'<tr><th scope="row">'+(i?'HALE':'Life expectancy')+'</th>'+r.map(n=>'<td>'+n.toFixed(1)+'</td>').join('')+'</tr>').join('')+
      '</tbody></table>'+chart+'<div class="row"><p class="note">All figures are in years.</p>'+button('plot',plot?'Show table':'Show chart','link')+'</div>'+
      '<details><summary>What do these indicators measure?</summary><p class="hp">Life expectancy at birth estimates how long a newborn could expect to live on average under current mortality patterns. Health-adjusted life expectancy (HALE) estimates the equivalent number of those years spent in full health.</p></details>';
  }
  function textArea(id,label,value,rows=3){
    return '<label>'+label+'<textarea rows="'+rows+'" data-field="'+id+'" maxlength="1800" autocomplete="off">'+esc(value)+'</textarea></label>';
  }
  function activity(){
    const t=task(), d=draft();
    const right = d.done ? '<span class="hchoice">Self-review complete</span>' : '<span class="note">'+(local?'Device only':'Session only')+'</span>';
    const answers = t.fields.map((f,i)=>review?'<h3>'+f+'</h3><p class="hp hverbatim">'+esc(d['a'+i])+'</p>':textArea('a'+i,f,d['a'+i])).join('');
    const checklist = '<div class="stack hline"><h2>Check your reasoning</h2><p class="hp">'+t.hint+'</p>'+t.checks.map((c,i)=>'<label class="hmark"><input type="checkbox" data-check="'+i+'" '+(d.checks.includes(i)?'checked':'')+'><span>'+c+'</span></label>').join('')+
      textArea('reflection','One change for next time (optional)',d.reflection,2)+
      '<div class="herror" role="alert" data-err></div>'+button('edit','Edit my response','btn alt')+
      (d.done?button('next',t.id==='places'?'Back to practice':'Next activity →')+button('to-card','Make a revision card','btn alt'):button('finish','Complete self-review'))+'</div>';
    return title(names[mode],button('hub','‹ Practice','link'))+
      '<div class="htoggle" role="group" aria-label="Choose activity">'+tasks[mode].map((x,i)=>button('task-'+i,x.title,'','aria-pressed="'+(i===index)+'"')).join('')+'</div>'+
      '<div class="hcol"><div class="stack"><section class="panel stack">'+evidence(t,d)+'</section><p class="note">Use the example only. Leave personal health information out of your response.</p></div>'+
      '<section class="panel stack"><div class="row"><span class="eyebrow">Unit 3 · AOS 1</span>'+right+'</div><h2>'+t.prompt+'</h2>'+answers+
      (review?checklist:'<div class="herror" role="alert" data-err></div>'+button('review','Review my response'))+
      '<div class="row"><span class="note" data-draft>'+(d.edited&&local?'Saved in this browser':'Ungraded practice')+'</span>'+button('clear','Clear response','link')+'</div></section></div>';
  }
  function recall(){
    const allCards=deck();
    const due=allCards.filter(c=>s.status[c.id]==='again');
    let content='';
    if (queue.length) {
      const c=queue[0];
      content='<div class="row"><span class="eyebrow">Card '+(round-queue.length+1)+' of '+round+'</span>'+button('exit','End round','link')+'</div>'+
        '<div class="hrecall"><h2 class="hverbatim">'+esc(c.term)+'</h2>'+(revealed?'<p class="hp hverbatim">'+esc(c.note)+'</p>':'<p class="note">Explain it in your own words, then check.</p>')+'</div>'+
        (revealed?'<div class="duo">'+button('again','Revisit','btn alt')+button('known','Got it')+'</div>':button('reveal','Show explanation'));
    } else {
      content=(round?'<div class="hrecall"><span class="eyebrow">Round complete</span><h2>'+known+' of '+round+' felt familiar.</h2><p class="note">Based on your own ratings.</p></div>':'<h2>'+allCards.length+' recall cards</h2><p class="note">Try a definition or an example. Choose Revisit to keep a card in your revision list.</p>')+
        (due.length?button('due','Revisit '+due.length+(due.length===1?' card':' cards')):'')+(allCards.length?button('start','Review all cards',due.length?'btn alt':'btn'):'')+
        '<details><summary>Browse glossary</summary><div class="hcards">'+allCards.map(c=>'<details class="hline"><summary>'+esc(c.term)+'</summary><p class="hp hverbatim">'+esc(c.note)+'</p>'+(c.id.startsWith('c')?button('delete-'+c.id,'Delete card','link'):'')+'</details>').join('')+'</div></details>';
    }
    return title('Recall',button('hub','‹ Practice','link'))+'<div class="hcol"><section class="panel stack">'+content+'</section>'+
      '<section class="panel stack"><h2>My cards</h2><p class="note">Use your own class notes. Cards stay in this browser.</p>'+
      '<label>Term or question<input data-field="term" maxlength="120" autocomplete="off" value="'+esc(s.term)+'"></label>'+
      textArea('note','Explanation or example',s.note,3)+'<div class="herror" role="alert" data-err></div>'+button('add','Add to deck','btn alt')+
      '<span class="note" role="status">'+(added?'Card added. ':'')+s.custom.length+' of 50 personal cards'+(queue.length?' · New cards appear next round.':'')+'</span></section></div>';
  }
  function render(move=true){
    root.innerHTML=style+'<div class="hwork">'+(!mode?home():mode==='recall'?recall():activity())+'<p class="herror gap" data-save role="alert"></p></div>';
    showStorage();
    if(move){ window.scrollTo(0,0); find('h1').focus({preventScroll:true}); }
  }
  function openTask(id){
    mode=tasks.cases.some(t=>t.id===id)?'cases':'data';
    index=Math.max(0,tasks[mode].findIndex(t=>t.id===id));
    review=!!draft().done;
    s.last=task().id; save(); render();
  }
  function error(msg){
    const el=find('[data-err]'); el.textContent=msg;
    el.scrollIntoView({block:'nearest'});
  }
  function updateStatus(d){
    s.last=task().id;
    d.edited=true; d.done=false;
    if(!review) d.checks=[];
    save();
    find('[data-draft]').textContent=local?'Saved in this browser':'Session only';
  }
  function input(e){
    const f=e.target.dataset.field, check=e.target.dataset.check;
    if (f==='term'||f==='note'){s[f]=e.target.value; save(); return;}
    if (!task()) return;
    const d=draft();
    if (check!==undefined){
      d.checks=all('[data-check]:checked').map(el=>+el.dataset.check);
      const was=d.done;
      updateStatus(d);
      if(was) render(false);
    } else if(f){
      d[f]=e.target.value;
      if(f==='reflection'){save();return;}
      updateStatus(d);
    }
  }
  function click(e) {
    const el=e.target.closest('[data-hhd]');
    if(!el) return;
    const action=el.dataset.hhd, [a,b]=action.split('-');
    added=false;
    if(a==='hub'){mode=''; queue=[]; round=0; return render();}
    if(a==='cases'||a==='data') {
      return openTask(tasks[a].find(t=>t.id===s.last)?.id||tasks[a].find(t=>!s[t.id]?.done)?.id||tasks[a][0].id);
    }
    if(a==='open')return openTask(b);
    if(a==='recall'){mode=a;return render();}
    if(mode==='recall'){
      if(a==='add'){
        const term=clean(s.term).trim().slice(0,120), note=clean(s.note).trim();
        if(!term||!note)return error('Add a term and an explanation.');
        if(s.custom.length>=50)return error('Delete a personal card from the glossary to make space.');
        if(deck().some(c=>c.term.toLowerCase()===term.toLowerCase()))return error('This term already exists in the glossary.');
        s.custom.unshift({term,note,id:'c'+Date.now()}); s.term='';s.note='';added=true;save();
        return render(false);
      }
      if(a==='delete'){
        if(!confirm('Delete this personal card?'))return;
        s.custom=s.custom.filter(c=>c.id!==b);delete s.status[b];save();
      }
      if(a==='start'||a==='due'){ queue=deck().filter(c=>a==='start'||s.status[c.id]==='again');round=queue.length;known=0;revealed=false;}
      if(a==='exit'){queue=[];round=0;}
      if(a==='reveal')revealed=true;
      if((a==='known'||a==='again')&&revealed&&queue.length){
        const c=queue.shift();s.status[c.id]=a;if(a==='known')known++;
        revealed=false;save();
        if(!queue.length)ctx.record({title:'HHD recall',score:round,unit:round===1?'card reviewed':'cards reviewed',test:'hhd-recall'});
      }
      return render();
    }
    if(!task())return;
    const t=task(),d=draft();
    if(a==='plot'){
      plot=!plot;
      find('[data-table]').hidden=plot;
      find('[data-chart]').hidden=!plot;
      el.textContent=plot?'Show table':'Show chart';
      return;
    }
    if(action==='to-card'){
      if((clean(s.term).trim()||clean(s.note).trim())&&!confirm('Replace your unsaved card draft?'))return;
      s.term=t.title+' · What should I check next time?';
      s.note=clean(d.reflection).trim()||t.checks.join('\n');
      save();mode='recall';render();
      find('[data-field="term"]').focus();
      return;
    }
    if(a==='task')return openTask(tasks[mode][+b].id);
    if(a==='pin'){
      const current=d.pins.includes(+b);
      d.pins=current?d.pins.filter(n=>n!==+b):[...d.pins,+b];
      el.setAttribute('aria-pressed',String(!current));
      if(!review)updateStatus(d);else save();
      return;
    }
    if(a==='clear'){
      if(!confirm('Clear this response and its notes? Past completions remain in Progress.'))return;
      delete s[t.id];review=false;save();return render();
    }
    if(a==='review'){
      if(!clean(d.a0).trim()||!clean(d.a1).trim())return error('Write something for both parts before reviewing.');
      review=true;
    }
    if(a==='edit'){review=false;d.done=false;d.checks=[];save();}
    if(a==='next'){
      const ordered=Object.values(tasks).flat(), next=ordered[ordered.indexOf(t)+1];
      if(next)return openTask(next.id);
      mode='';
    }
    if(a==='finish'&&!d.done){
      if(!d.checks.includes(0)||!d.checks.includes(1))return error('Check each part of your response or edit it first.');
      d.done=true;save();
      if(!d.logged){
        ctx.record({title:t.title,score:1,unit:mode==='cases'?'case reviewed':'comparison reviewed',test:'hhd-'+t.id});
        d.logged=true;save();
      }
      ctx.toast('Self-review complete');
    }
    render();
    if((a==='review'||a==='finish')&&find('.hline'))find('.hline').scrollIntoView({block:'start'});
  }
  root.addEventListener('click',click);
  root.addEventListener('input',input);
  if(task()){
    const last=tasks[mode].findIndex(t=>t.id===s.last);
    index=last>=0?last:0;review=!!draft().done;
  }
  render(false);
  return ()=>{root.removeEventListener('click',click);root.removeEventListener('input',input);};
}
