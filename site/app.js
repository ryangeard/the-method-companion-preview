import * as fitness from './fitness.js';
import * as tools from './tools.js';
import * as classes from './classes.js';
import * as hhd from './hhd.js';
import * as common from './common.js';

const bank={"pe":[{"q":"A student holds a dumbbell still with the elbow bent. Which contraction describes the elbow flexors while the position is held?","options":["Concentric","Isometric","Eccentric"],"answer":1,"why":"In the held position, muscle tension is produced without a change in muscle length. Movement direction alone does not describe the contraction.","concept":"Contraction types","group":"movement"},{"q":"Which evidence best supports an improvement in learning a skill?","options":["A better score during one practice session","A good performance after one demonstration","Retaining the improvement in a later comparable test"],"answer":2,"why":"Learning is a relatively lasting change. A later comparable test helps distinguish retention from a temporary practice performance.","concept":"Learning and performance","group":"movement"},{"q":"During exercise, how do the energy systems contribute?","options":["They contribute simultaneously, with the relative contribution changing","Only one works at a time","The aerobic system begins only after two minutes"],"answer":0,"why":"All energy systems contribute. Exercise intensity and duration change the relative contribution; they do not switch the systems on one at a time.","concept":"Energy-system interplay","group":"physiology"},{"q":"Which is an acute cardiovascular response to exercise?","options":["An increase in the number of capillaries after months of training","An increase in heart rate during the exercise bout","A long-term increase in left ventricle size"],"answer":1,"why":"Acute responses happen during a bout of exercise. Structural training adaptations develop over repeated sessions.","concept":"Acute responses and adaptations","group":"physiology"},{"q":"A question asks you to explain why a change improves performance. What does the response need?","options":["Only the name of the change","Every fact you can recall about the topic","A cause-and-effect link applied to the performer and task"],"answer":2,"why":"Explain requires the link between the change and the outcome. Use the context to show why that link matters.","concept":"Cause-and-effect explanations","group":"evidence"},{"q":"Successful attempts increase from 5 to 9 out of 10 in one session. Which statement is best supported?","options":["Observed performance improved by four successful attempts","Permanent learning is proved","Every future attempt will improve"],"answer":0,"why":"The data establish an observed performance change. A stronger claim about lasting learning needs further evidence.","concept":"Interpreting performance evidence","group":"evidence"}],"hhd":[{"q":"Which example best demonstrates emotional health and wellbeing?","options":["A student has high self-esteem.","A student feels sad after receiving disappointing results.","A student recognises their disappointment and manages their emotions constructively.","A student can concentrate for long periods."],"answer":2,"why":"Emotional health and wellbeing includes recognising emotions and managing them constructively. Feeling an emotion alone does not demonstrate how it is understood or managed.","concept":"Emotional health and wellbeing","group":"dimensions"},{"q":"Which example best demonstrates a two-way relationship between social and spiritual health and wellbeing?","options":["Supportive friendships strengthen a sense of belonging, which encourages further social participation and helps build friendships.","Having supportive friendships demonstrates both social and spiritual health and wellbeing.","Supportive friendships may increase a person's confidence.","Social and spiritual health and wellbeing are identical."],"answer":0,"why":"This explains both directions: friendships strengthen belonging, and belonging encourages participation that helps build friendships.","concept":"Two-way relationships between dimensions","group":"dimensions"},{"q":"Which scenario best demonstrates the dynamic nature of health and wellbeing?","options":["Two students have different opinions about their physical fitness.","A student believes social health is the most important dimension.","Two students experience the same illness differently.","A student's stress levels decrease after developing effective study routines."],"answer":3,"why":"Dynamic means changing over time. The student’s stress changes after developing effective study routines.","concept":"Dynamic health and wellbeing","group":"nature"},{"q":"Which example best demonstrates the subjective nature of health and wellbeing?","options":["A student experiences reduced stress after completing exams.","Two students have similarly supportive friendships, but assess their social health and wellbeing differently.","A student recovers from an ankle injury over several weeks.","A student's fitness improves after regular training."],"answer":1,"why":"Subjective means personal perceptions can differ, even when circumstances are similar. The students assess their social health and wellbeing differently.","concept":"Subjective health and wellbeing","group":"nature"},{"q":"Which statement correctly distinguishes illness from disease?","options":["Illness and disease always mean the same thing.","Illness is an objectively diagnosed condition, while disease is a personal feeling.","Disease is a physical or mental disturbance, while illness relates to a person's subjective experience of disease or injury.","Illness can only occur when a disease has been diagnosed."],"answer":2,"why":"Disease refers to a physical or mental disturbance; illness concerns the person’s subjective experience of disease or injury.","concept":"Illness and disease","group":"resource"},{"q":"How could optimal health and wellbeing act as a resource at a national level?","options":["An individual may have more opportunities to enjoy recreational activities.","Improved health automatically guarantees higher productivity across Australia.","Countries may experience fewer interruptions to international travel.","Reduced preventable illness may increase workforce participation and the total goods and services produced in Australia."],"answer":3,"why":"Reduced preventable illness may support workforce participation and national production. These benefits are possible, rather than automatic.","concept":"Health as a national resource","group":"resource"}]};
const Model = (()=>{
  const DAY=86400000;
  const iso=n=>new Date(n*DAY).toISOString().slice(0,10);
  const day=s=>Date.parse(s+"T00:00:00Z")/DAY;
  const today=(d=new Date())=>{
    const p=Object.fromEntries(new Intl.DateTimeFormat('en-AU',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Australia/Melbourne'}).formatToParts(d).map(x=>[x.type,x.value]));
    return day([p.year,p.month,p.day].join('-'));
  };
  const date=(d,opts={day:'numeric',month:'short'})=>new Date(d*DAY).toLocaleDateString('en-AU',{...opts,timeZone:'UTC'});
  const validHistory=(data,d)=>(Array.isArray(data)?data:[]).filter(r=>Array.isArray(r)&&Number.isInteger(r[0])&&r[0]<=d&&r[0]>d-366&&Number.isInteger(r[1])&&r[1]>=0&&r[1]<30&&[0,1].includes(r[2])&&[0,1].includes(r[3])).slice(-366*30);
  function daily(d,count,hist){
    const done=hist.find(r=>r[0]===d&&r[3]&&r[1]<count);
    if(done)return done[1];
    const order=[];let next=6;
    for(let i=0;i<6;i++){order.push(i);while(order.length<Math.floor((i+1)*count/6))order.push(next++);}
    return order[d%count];
  }
  function record(hist,d,id,correct,isDaily){
    const rows=validHistory(hist,d).map(row=>row.slice());
    const prior=rows.find(r=>r[0]===d&&r[1]===id);
    if(!prior)rows.push([d,id,Number(correct),Number(isDaily)]);
    else if(isDaily)prior[3]=1;
    return rows;
  }
  const stat=rows=>({n:rows.length,correct:rows.filter(r=>r[2]).length,pct:rows.length?Math.round(100*rows.filter(r=>r[2]).length/rows.length):null});
  function week(hist,d){
    const days=Array.from({length:7},(_,i)=>d-6+i);
    const recent=hist.filter(r=>r[0]>=d-6&&r[0]<=d);
    const previous=hist.filter(r=>r[0]>=d-13&&r[0]<d-6);
    return {...stat(recent),prior:stat(previous),active:new Set(recent.map(r=>r[0])).size,days:days.map(day=>({day,...stat(recent.filter(r=>r[0]===day))}))};
  }
  const clock=ms=>[Math.floor(ms/60000),Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':');
  const areas=s=>s==='pe'?['31','32','41','42','43']:['31','32','41','42'];
  function validSac(s,p){
    return p&&typeof p.topic==='string'&&p.topic.length<=75&&areas(s).includes(p.area)&&Number.isInteger(p.end)&&p.end>0&&p.end<100000;
  }
  return {day,iso,today,date,validHistory,daily,record,stat,week,clock,areas,validSac};
})();

// A personal scratchpad. No account, school records or browser storage.
const Lab = (() => {
  const units = ['s', 'ms', 'min', 'm', 'cm', 'km', 'm/s', 'km/h', 'bpm', 'reps', 'count', '%', 'kg', 'W'];
  const blank = () => ({ base: 0, start: null, laps: [], trials: [], value: '', unit: 's', reflection: '' });
  let state = blank(), tick = 0;
  const el = id => document.getElementById('lab-' + id);
  const esc = text => String(text).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
  const active = () => state.start !== null;
  // Time is computed from the start instant, never counted from screen refreshes.
  const elapsed = () => Math.max(state.laps.at(-1) || 0, state.base + (active() ? Math.max(0, Date.now() - state.start) : 0));
  function clock(ms) {
    const pad = n => String(Math.floor(n)).padStart(2, '0');
    const hours = ms >= 3600000 ? pad(ms / 3600000) + ':' : '';
    return hours + pad(ms / 60000 % 60) + ':' + pad(ms / 1000 % 60) + '.' + pad(ms / 10 % 100);
  }
  const timerUsed = () => active() || state.base || state.laps.length;
  const hasData = () => timerUsed() || state.trials.length || state.value.trim() || state.reflection.trim();
  const current = () => el('clock');
  function refresh() {
    clearTimeout(tick);
    if (typeof document === 'undefined' || document.hidden) return;
    const display = current();
    if (!display || display.closest('[hidden]')) return;
    display.textContent = clock(elapsed());
    if (active()) tick = setTimeout(refresh, 40);
  }
  function sync() {
    if (!current()) return;
    el('status').textContent = active() ? 'Running' : timerUsed() ? 'Paused' : 'Ready';
    el('toggle').textContent = active() ? 'Pause' : timerUsed() ? 'Resume' : 'Start';
    el('lap').disabled = !active();
    el('reset').disabled = !timerUsed();
    el('export').disabled = el('clear').disabled = !hasData();
    refresh();
  }
  const split = i => clock(state.laps[i] - (state.laps[i - 1] || 0));
  function lapRows() {
    if (!state.laps.length) return '';
    return `<div class="lab-records" tabindex="0" role="region" aria-label="Lap times, latest first">
      <table><thead><tr><th>Lap</th><th>Split</th><th>Total</th></tr></thead><tbody>${state.laps.map((ms,i) =>
        `<tr><th scope="row">${i+1}</th><td>${split(i)}</td><td>${clock(ms)}</td></tr>`).reverse().join('')}</tbody></table></div>`;
  }
  function trialRows() {
    return state.trials.map(({ value, unit },i) =>
      `<div class="row lab-trial"><span>Trial ${i+1}</span><b>${esc(value)} ${esc(unit)}</b><button type="button" class="lab-link" data-lab="remove" data-index="${i}" aria-label="Remove trial ${i+1}">Remove</button></div>`).reverse().join('');
  }
  const confirmBox = (name, message, label) => `<div id="lab-${name}-confirm" class="lab-ask" hidden>
    <p>${message}</p><div class="duo"><button type="button" class="btn alt" data-lab="cancel-${name}">Cancel</button>
    <button type="button" class="btn" data-lab="yes-${name}">${label}</button></div></div>`;
  function view() {
    // The host may have replaced the tab while the stopwatch kept running.
    if (typeof document !== 'undefined') { clearTimeout(tick); tick = setTimeout(refresh, 0); }
    return `<div id="labbox" class="stack">
      <style>
        #labbox .lab-title{font:inherit;font-size:1.15rem;font-weight:700;line-height:1.3;margin:0;letter-spacing:-.025em;text-transform:none}
        #labbox .lab-time{display:block;font:600 clamp(1.85rem,10vw,3.2rem)/1.3 Geist,system-ui,sans-serif;letter-spacing:-.045em;font-variant-numeric:tabular-nums;text-align:center;padding:.25rem 0;overflow-wrap:anywhere}
        #labbox .lab-link{border:0;background:none;color:inherit;font:inherit;font-size:.9rem;font-weight:600;text-decoration:underline;text-underline-offset:3px;min-height:44px;padding:4px 0}
        #labbox button:disabled{opacity:.45;cursor:default}
        #labbox .lab-records{max-height:13rem;overflow:auto;font-variant-numeric:tabular-nums}
        #labbox .lab-trial{border-top:1px solid #dedfd8;gap:8px;flex-wrap:wrap;font-size:.925rem}
        #labbox table{width:100%;border-collapse:collapse;font-size:.9rem;white-space:nowrap}
        #labbox th,#labbox td{padding:8px 3px;border-bottom:1px solid #dedfd8;text-align:right}
        #labbox th:first-child{text-align:left}
        #labbox label{display:grid;gap:6px;min-width:0;font-size:.925rem;font-weight:600}
        #labbox input,#labbox select,#labbox textarea{box-sizing:border-box;width:100%;min-width:0;min-height:46px;font:400 1rem/1.4 Geist,system-ui,sans-serif;color:inherit;background:#fff;border:1px solid #b6bcb6;border-radius:9px;padding:10px}
        #labbox textarea{resize:vertical}
        #labbox .lab-ask{padding:12px;background:#f6f5f1;border-radius:10px}
        #labbox .lab-ask p{margin:0 0 10px}
        #labbox [hidden],#labbox #lab-laps:empty,#labbox .lab-records:empty,#labbox [role=alert]:empty{display:none}
        #labbox [role=alert]{color:#95152d;font-size:.95rem}
        #labbox .note{margin:0}
        #labbox .lab-pair{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:10px}
        #labbox .duo{grid-template-columns:repeat(2,minmax(0,1fr))}
        #labbox .btn{min-height:46px;padding-inline:8px}
      </style>
      <section class="panel stack" aria-label="Stopwatch">
        <div class="row"><h3 class="lab-title">Stopwatch</h3><button type="button" class="lab-link" data-lab="reset" id="lab-reset" ${timerUsed()?'':'disabled'}>Reset</button></div>
        <div style="text-align:center"><span class="eyebrow" id="lab-status" role="status">${active()?'Running':timerUsed()?'Paused':'Ready'}</span>
          <span class="lab-time" id="lab-clock" role="timer" aria-label="Elapsed time">${clock(elapsed())}</span></div>
        <div class="duo"><button type="button" id="lab-toggle" class="btn" data-lab="toggle">${active()?'Pause':timerUsed()?'Resume':'Start'}</button>
          <button type="button" id="lab-lap" class="btn alt" data-lab="lap" ${active()?'':'disabled'}>Lap</button></div>
        ${confirmBox('reset','Reset the stopwatch and remove all laps? Your readings and reflection will stay.','Reset')}
        <div id="lab-laps" class="stack">${lapRows()}</div>
      </section>
      <section class="panel stack" aria-label="Record trials">
        <h3 class="lab-title">Trial readings</h3>
        <p class="note">Your readings stay on this device. Download them before reloading or closing the app.</p>
        <div class="lab-pair"><label>Reading<input id="lab-value" type="text" inputmode="decimal" autocomplete="off" maxlength="14" placeholder="0.00" value="${esc(state.value)}" aria-describedby="lab-error"></label>
          <label>Unit<select id="lab-unit">${units.map(u=>`<option ${u===state.unit?'selected':''}>${u}</option>`).join('')}</select></label></div>
        <div id="lab-error" role="alert"></div>
        <button type="button" class="btn alt" data-lab="add">Add reading</button>
        <div id="lab-trials" class="lab-records" aria-label="Recorded trials, latest first" aria-live="polite">${trialRows()}</div>
        <label>Reflection<textarea id="lab-reflection" rows="4" maxlength="1600" autocomplete="off" placeholder="What changed between trials? What would you try next?">${esc(state.reflection)}</textarea></label>
        <p class="note">Leave names and personal details out. This record won’t go to your school folio.</p>
        <button type="button" id="lab-export" data-lab="export" class="btn" ${hasData()?'':'disabled'}>Download record (.txt)</button>
        <div id="lab-result" class="stack" hidden><label>Copy if the download didn’t open<textarea id="lab-report" readonly rows="5"></textarea></label></div>
        <button type="button" id="lab-clear" class="lab-link" data-lab="clear" ${hasData()?'':'disabled'}>Clear record</button>
        ${confirmBox('clear','Clear all readings, reflections, laps and elapsed time?','Clear all')}
      </section>
    </div>`;
  }
  function report() {
    const lines = ['THE METHOD | Practical record', new Date().toLocaleString('en-AU')];
    if (timerUsed()) lines.push('', 'Elapsed time: ' + clock(elapsed()) + (active() ? ' (running)' : ''));
    if (state.laps.length) lines.push('Lap\tSplit\tTotal', ...state.laps.map((ms,i)=> [i+1, split(i), clock(ms)].join('\t')));
    if (state.trials.length) lines.push('', 'Trial\tReading\tUnit', ...state.trials.map((r,i)=>[i+1,r.value,r.unit].join('\t')));
    if (state.reflection.trim()) lines.push('', 'Reflection', state.reflection.trim());
    return lines.join('\n') + '\n';
  }
  function expireReport() {
    el('result').hidden = true;
    el('report').value = '';
  }
  function addReading() {
    const n = state.value.trim().replace(',', '.');
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(n) || n.length>14 || !units.includes(state.unit)) {
      el('error').textContent = 'Enter a number such as 8.25 and choose a unit.';
      el('value').focus();
      return false;
    }
    state.trials.push({value:n,unit:state.unit});
    el('trials').innerHTML = trialRows();
    el('trials').scrollTop = 0;
    el('error').textContent = state.value = el('value').value = '';
    return true;
  }
  function clear() {
    state = blank();
    clearTimeout(tick);
    if (typeof document === 'undefined' || !current()) return;
    const root = document.getElementById('labbox');
    root.outerHTML = view();
  }
  function act(action, button) {
    if (!current()) return;
    expireReport();
    if (action==='clear' || action==='reset') {
      const box = el(action+'-confirm');
      box.hidden = false;
      box.querySelector('button').focus();
      return;
    }
    for(const k of ['reset','clear']) el(k+'-confirm').hidden = true;
    if(action.startsWith('cancel-')) { el(action.slice(7)).focus(); return; }
    if(action==='yes-clear') { clear(); el('toggle').focus(); return; }
    if (action==='toggle') {
      if (active()) { state.base = elapsed(); state.start = null; }
      else state.start = Date.now();
    } else if (action==='lap' && active()) {
      state.laps.push(elapsed());
      el('laps').innerHTML = lapRows();
    } else if (action==='yes-reset') {
      state.base = 0; state.start = null; state.laps = [];
      el('laps').textContent = '';
      el('toggle').focus();
    } else if (action==='add') {
      if (addReading()) el('value').focus();
    } else if (action==='remove') {
      const i = Number(button.dataset.index);
      if (Number.isInteger(i) && i>=0 && i<state.trials.length) state.trials.splice(i,1);
      el('trials').innerHTML = trialRows();
      (el('trials').querySelector('button') || el('value')).focus();
    } else if (action==='export' && hasData()) {
      if (state.value.trim() && !addReading()) return;
      const text = report();
      el('report').value = text;
      el('result').hidden = false;
      try {
        const url = URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'The-Method-Practical-' + new Date().toLocaleDateString('en-CA', {timeZone:'Australia/Melbourne'}).replace(/[^0-9-]/g, '-') + '.txt';
        document.body.append(link); link.click(); link.remove();
        setTimeout(()=>URL.revokeObjectURL(url),60000);
      } catch { el('report').select(); }
    }
    sync();
  }
  if (typeof document !== 'undefined') {
    const update = event => {
      const input = event.target;
      if (!['lab-reflection','lab-value','lab-unit'].includes(input.id) || !input.closest('#labbox')) return;
      state[input.id.slice(4)] = input.value;
      expireReport();
      if (input.id==='lab-value') el('error').textContent = '';
      el('export').disabled = el('clear').disabled = !hasData();
    };
    document.addEventListener('input', update);
    document.addEventListener('change', update);
    document.addEventListener('visibilitychange', refresh);
    document.addEventListener('keydown', event => {
      if (event.key==='Enter' && event.target.id==='lab-value' && !event.isComposing) {
        event.preventDefault(); act('add');
      }
    });
  }
  return { view, act, clear };
})();

const $=s=>document.querySelector(s);
const main=$('#screen'),scan=$('#scan-home'),host='https://themethodeducation.com.au';
const same=location.origin===host;

const paths={
 hhd:'M5 4h14v16H5zM9 2v4h6V2zM8 12h2l2-3 2 6 1-3h2',
 group:'M5 8a3 3 0 1 0 6 0 3 3 0 0 0-6 0M1 20c0-8 14-8 14 0M15 5a3 3 0 0 1 0 6M17 14c3 0 5 2 5 6',
 common:'M3 4h6v7H3zM14 4h7v7h-7zM3 15h6v5H3zM14 15h7v5h-7z',
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 study:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 scan:'M3 8V4a1 1 0 0 1 1-1h4m8 0h4a1 1 0 0 1 1 1v4m0 8v4a1 1 0 0 1-1 1h-4m-8 0H4a1 1 0 0 1-1-1v-4M2 12h20M8 8h8M8 16h5',
 progress:'M4 21V11m6 10V3m6 18v-7m5 7V7',
 practicals:'M9 2h6m-3 3V2m6 5 2-2M12 10v4l3 1m5-1a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
 calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2',
 card:'M7 7h14v13H7ZM3 15V3h14M11 12h6m-6 4h4',
 check:'M4 12l5 5L20 6', quiz:'M3 3h18v18H3ZM7 8h.2m4 0h6m-10 4h.2m4 0h6m-10 4h.2m4 0h6',
 folder:'M3 5h7l2 2h9v13H3zM3 10h18', edit:'m15 5 4 4M4 20l4-1L21 6l-3-3L5 16z',
 mark:'M3 4h18v13H9l-5 4v-4H3zM7 9h10m-10 4h6',
 flag:'M5 21V4q4-3 8 0 3 2 7-1v10q-5 2-8 0-3-2-7 0',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21c0-9 16-9 16 0',
 close:'M6 6l12 12M18 6 6 18',plus:'M12 4v16M4 12h16',play:'M7 4v16l13-8Z'
};
const icon=k=>'<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const key=n=>'tm.companion.v1.'+n;
const cache=new Map();
const issue=()=>{$('#warn').hidden=false;$('#warn').textContent='Storage is unavailable. New practice and dates will last only until you close the app.'};
function read(k,def=null){if(cache.has(k))return cache.get(k);try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}}
function save(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));cache.delete(k)}catch{cache.set(k,v);issue()}}
const getSubject=()=>course==='pe'?'physical_education':'health_and_human_development';
const label=()=>course.toUpperCase();

const portal=(view='feedback',id='')=>host+'/portal?view='+view+'&amp;subject='+getSubject()+(id?'#work-'+encodeURIComponent(id):'');
const loadHist=()=>Model.validHistory(read('method.practice.v1.'+course,[]),dateNow);
const to=(url,text,cls='btn alt')=>'<a class="'+cls+'" href="'+url+'">'+text+'</a>';
const btn=(a,text,cls='btn')=>'<button type="button" class="'+cls+'" data-act="'+a+'">'+text+'</button>';
const jump=(t,text,cls='btn alt')=>'<button type="button" class="'+cls+'" data-go="'+t+'">'+text+'</button>';
const section=(title,more='')=>'<div class="row section"><h2>'+title+'</h2>'+more+'</div>';
const title=(txt,meta='')=>'<div class="pagehead"><h1>'+txt+'<span>.</span></h1>'+meta+'</div>';
const eyebrow=s=>'<span class="eyebrow">'+s+'</span>';
const item=(ic,name,note,attr,extra='')=>{let tag=attr.startsWith('href')?'a':'button';return '<'+tag+' class="item" '+attr+'><span class="ico">'+icon(ic)+'</span><span class="itemcopy"><strong>'+safe(name)+'</strong><span class="note">'+safe(note)+'</span></span>'+extra+'</'+tag+'>'};
let course=read(key('subject'))==='hhd'?'hhd':'pe';
let tab='home',view='',dateNow=Model.today(),practice=null,editing='',access=null,verified=false,epoch=0;
const studyState={pe:null,hhd:null};

const bankNow=()=>bank[course];
const dailyId=()=>Model.daily(dateNow,bankNow().length,loadHist());
const areaTag=a=>'Unit '+a[0]+' · AOS '+a[1];
const dayLabel=n=>n===0?'Today':n===1?'Tomorrow':n+' days';
const planKey=()=>key('dates.'+course);
const histKey=()=>'method.practice.v1.'+course;
function dates(){
 const raw=read(planKey(),[]);
 const entries=Array.isArray(raw)?raw.filter(p=>Model.validSac(course,p)&&typeof p.id==='string'&&/^[a-z0-9-]+$/.test(p.id)).slice(0,60):[];
 const linked=read('method.sac.v1.'+course)?.plan;
 if(Model.validSac(course,linked)&&!entries.some(p=>p.end===linked.end&&p.area===linked.area))entries.push({...linked,id:'web'});
 return entries.sort((a,b)=>a.end-b.end);
}
function dateEntry(p){
 const text=(p.topic||label()+' SAC');
 const attr=p.id==='web'?'href="'+host+'/sac-countdown?subject='+course+'"':'data-act="edit-'+p.id+'"';
 return item('calendar',text,areaTag(p.area)+' · '+Model.date(p.end),attr,'<b class="badge">'+(p.end>=dateNow?dayLabel(p.end-dateNow):'Past')+'</b>');
}
function schedule(){
 const upcoming=dates().filter(p=>p.end>=dateNow),past=dates().filter(p=>p.end<dateNow).reverse();
 const p=editing?dates().find(p=>p.id===editing):null;
 const options=Model.areas(course).map(a=>'<option value="'+a+'" '+(p?.area===a?'selected':'')+'>'+areaTag(a)+'</option>').join('');
 return title('SAC dates',btn('leave','Done','link'))+
 '<div class="split"><div><form id="sacForm" class="panel stack"><h2>'+(p?'Edit':'Add')+' a '+label()+' SAC</h2>'+
 '<label>Topic <span class="note">(optional)</span><input name="topic" value="'+safe(p?.topic)+'" maxlength="75" placeholder="e.g. '+(course==='pe'?'Energy systems':'Health and wellbeing')+'"></label>'+
 '<label>Area of study<select name="area">'+options+'</select></label>'+
 '<label>SAC date<input type="date" required name="date" min="'+Model.iso(dateNow)+'" max="'+Model.iso(dateNow+730)+'" value="'+(p?Model.iso(p.end):'')+'"></label>'+
 '<p class="note">Your dates stay on this device.</p><p id="formError" role="alert" hidden></p><button class="btn" type="submit">Save date</button>'+
 (p?btn('remove-date','Remove date','btn alt'):'')+'</form></div><div>'+section('Upcoming')+
 (upcoming.length?'<div class="list">'+upcoming.map(dateEntry).join('')+'</div>':'<p class="note">No upcoming '+label()+' SACs saved.</p>')+
 (past.length?'<details><summary>Past dates</summary><div class="list">'+past.map(dateEntry).join('')+'</div></details>':'')+
 '<div class="panel stack gap"><h3>Plan your revision</h3><p class="note">Choose your available days and session length in SAC Countdown. Set the date there to build your timetable.</p>'+
 to(host+'/sac-countdown?subject='+course,'Open SAC Countdown')+'</div></div></div>';
}
function dailyCard(){
 const q=bankNow()[dailyId()],done=loadHist().some(r=>r[0]===dateNow&&r[3]);
 return '<section class="feature"><div class="featurebody">'+eyebrow('The Method Daily')+'<h2>'+safe(q.concept)+'</h2>'+
 btn('daily',done?'Review answer':'Try today’s question','btn dailybtn')+'</div></section>';
}
function recent(){
 const rows=loadHist().filter(r=>bankNow()[r[1]]).reverse().slice(0,3);
 return rows.length?'<div class="list">'+rows.map(([day,i,hit])=>item(hit?'check':'card',bankNow()[i].concept,(day===dateNow?'Today':Model.date(day))+' · '+(hit?'Correct on first try':'Review the answer'),'data-act="retry-'+i+'"')).join('')+'</div>':
 '<div class="list">'+item('quiz','Start your first quiz','Five questions with explanations','data-act="quiz"')+'</div>';
}
function home(){
 const next=dates().find(p=>p.end>=dateNow);
 return title('Today','<span class="date">'+Model.date(dateNow,{weekday:'short',day:'numeric',month:'short'})+'</span>')+
 '<div class="homegrid"><div>'+dailyCard()+homeLinks()+
 section('Next SAC',btn('dates',next?'All dates':'Add date','link'))+
 '<div class="list">'+(next?dateEntry(next):item('calendar','Set a '+label()+' SAC date','See how many days you have left.','data-act="dates"',icon('plus')))+'</div></div><div>'+
 section('Quick study')+'<div class="duo quick">'+btn('cards',icon('card')+'Flashcards','tile')+btn('quiz',icon('quiz')+'Quick quiz','tile')+'</div>'+
 section('Recent activity',jump('progress','Progress','link'))+recent()+'</div></div>';
}
function study(){
 const q=studyState[course],count=bankNow().length;
 const tools=[
 ['study','The Method Recipes','Find worked examples by topic','/recipes'],
 ['mark','The Marking Room','Compare two answers and uncover the feedback','/marking-room'],
 ['flag','Challenge a Mate','Share a five-question round','/challenge?subject='+course],
 ['calendar','SAC Countdown','Build a personalised revision timetable','/sac-countdown?subject='+course],
 ['group','Class Cup','Play a PE or HHD round with a friend','/class-cup'],
 ['practicals','After Dark','Join the evening study session','/after-dark']];
 return title('Study',eyebrow(label()))+
 '<div class="split"><div class="stack">'+(q?btn('resume','Resume '+q.name.toLowerCase()+' · '+(q.at+1)+' of '+q.ids.length):'')+
 '<div class="list">'+item('common','The Common Room','Search 100 sheets, bookmark favourites and plan a break','data-go="common"')+
 item('play','Today’s question',bankNow()[dailyId()].concept,'data-act="daily"')+
 item('quiz','Quick quiz','Five questions with instant feedback','data-act="quiz"')+
 item('card','Flashcards',count+' cards · Reveal, recall and repeat','data-act="cards"')+
 item('practicals','Focus timer','Set a study block and take a break','data-act="focus"')+
 item('calendar','My SAC dates','Add a date or check your next deadline','data-act="dates"')+'</div>'+
 to(portal('products'),icon('folder')+' My '+label()+' resources','btn')+'</div><div>'+
 section('More from The Method')+'<div class="list">'+tools.map(([i,n,d,p])=>item(i,n,d,'href="'+host+p+'"')).join('')+'</div></div></div>';
}
function start(mode,index){
 const previous=studyState[course];
 if(previous&&previous.mode===mode&&mode!=='review'&&mode!=='daily'){practice=previous;view='practice';return render()}
 const id=dailyId(),q=bankNow(),daily=mode==='daily',cards=mode==='cards';
 const ids=mode==='quiz'?Array.from({length:5},(_,i)=>(id+1+i)%6):cards?q.map((_,i)=>i):[daily?id:index];
 const prior=loadHist().find(r=>r[0]===dateNow&&r[1]===id&&r[3]);
 practice={ids,mode,name:daily?'Daily':cards?'Flashcards':mode==='quiz'?'Quick quiz':'Review',at:0,score:0,pick:daily&&prior?-1:null,errors:[],shown:false,done:false};
 view='practice';if(cards||mode==='quiz')studyState[course]=practice;render();
}
function exercise(){
 const p=practice,flash=p.mode==='cards',q=bankNow()[p.ids[p.at]],answered=p.pick!==null;
 if(p.done)return title('Session complete')+'<div class="panel stack finish">'+eyebrow(label()+' · '+p.name)+'<h2>'+p.score+' / '+p.ids.length+'</h2><p>'+(flash?'Cards recalled':'Correct answers')+'</p>'+
 (p.errors.length?btn('mistakes','Practise again ('+p.errors.length+')'):'')+jump('progress','See progress')+jump('study','Back to Study')+'</div>';
 const opts=q.options.map((option,i)=>{
  const correct=i===q.answer,chosen=p.pick===i;
  return '<button class="choice '+(answered?correct?'correct':chosen?'wrong':'':'')+'" data-act="pick-'+i+'" '+(answered?'disabled':'')+'><b>'+String.fromCharCode(65+i)+'</b><span>'+safe(option)+'</span>'+(answered&&correct?icon('check'):answered&&chosen?icon('close'):'')+'</button>';
 }).join('');
 const top=title(p.name,btn('leave','Close','link'))+'<section class="panel stack exercise"><div class="row">'+eyebrow(label()+' · '+(p.at+1)+' of '+p.ids.length)+'<progress aria-label="Session progress" max="'+p.ids.length+'" value="'+(p.at+1)+'"></progress></div><h2>'+safe(q.q)+'</h2>';
 if(flash)return top+(p.shown?'<div class="answer"><strong>'+safe(q.options[q.answer])+'</strong><p>'+safe(q.why)+'</p></div><div class="duo">'+btn('miss','Revisit','btn alt')+btn('knew','Got it')+'</div>':'<div class="recall">'+icon('card')+'<p>Answer from memory, then turn the card over.</p></div>'+btn('reveal','Reveal answer'))+'</section>';
 return top+'<div class="options">'+opts+'</div>'+
 (answered?'<div class="answer" id="answer" role="status" tabindex="-1"><strong>'+(p.pick===-1?'Today’s answer':p.pick===q.answer?'Correct':'Check the explanation')+'</strong><p>'+safe(q.why)+'</p></div>'+
 (p.mode==='quiz'?btn('next',p.at===p.ids.length-1?'See results':'Next question'):jump('study','Keep studying','btn')):'')+'</section>';
}
function advance(){
 if(practice.at+1>=practice.ids.length){practice.done=true;studyState[course]=null;}
 else{practice.at++;practice.pick=null;practice.shown=false}
 render();
}
function chart(){
 const w=Model.week(loadHist(),dateNow);
 const diff=w.prior.n&&w.n?w.pct-w.prior.pct:null;
 const comparison=diff===null?'First try per question each day.':diff===0?'Level with the previous seven days.':Math.abs(diff)+' percentage points '+(diff>0?'above':'below')+' the previous seven days.';
 const days=w.days.map(d=>'<div class="bar" aria-label="'+Model.date(d.day)+' '+d.correct+' of '+d.n+' correct"><b>'+(d.n?d.correct+'/'+d.n:'–')+'</b><div><i style="height:'+(d.pct||0)+'%"></i></div><span>'+Model.date(d.day,{weekday:'short'})+'</span></div>').join('');
 return '<div class="panel stack"><div class="row">'+eyebrow('Last seven days')+'<b>'+label()+'</b></div><div class="row"><strong class="metric">'+(w.n?w.pct+'%':'0 tries')+'</strong><span class="note">'+w.correct+' of '+w.n+' correct<br>'+w.active+' active '+(w.active===1?'day':'days')+'</span></div><div class="bars">'+days+'</div><p class="note">'+comparison+'</p></div>';
}
function official(){
 const intro=(msg,link)=>'<div class="panel stack"><p>'+msg+'</p>'+to(portal(),link)+'</div>';
 if(!same)return intro('Your marks, feedback and corrections are kept in your secure Method account.','Open Submissions & feedback');
 if(!verified)return '<div class="panel" role="status">Checking your Method account…</div>';
 if(access===false)return intro('We couldn’t load your account summary. Your practice on this device is still available.','Open student portal');
 if(!access)return intro('Sign in with your Method account to see returned marks and correct a submission.','Sign in for feedback');
 if(access.held||access.role!=='student')return intro('Student marks are available in eligible student accounts.','Open my portal');
 const status={feedback_ready:'View feedback',correction_requested:'Correct submission',received:'Received',marking:'Being marked'};
 const rows=access.submissions.filter(s=>s.subject===getSubject()).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
 const eligible=access.eligible.filter(s=>s.subject===getSubject());
 const marks=rows.filter(s=>s.status==='feedback_ready'&&s.maxMarks>0&&s.marks!=null);
 const mark=m=>Math.round(100*m.marks/m.maxMarks);
 const change=marks.length>1?mark(marks[0])-mark(marks[1]):null;
 const trend=change===null?'':'<p class="note scoreline">Latest returned mark '+mark(marks[0])+'% · '+(change>0?'+':'')+change+' percentage points compared with your previous return.</p>';
 return trend+'<div class="list">'+rows.map(s=>item(s.status==='correction_requested'?'edit':'mark',s.title,status[s.status]+(s.updatedAt?' · '+Model.date(Model.today(new Date(s.updatedAt))):''),'href="'+portal('feedback',s.id)+'"',s.marks==null?'':'<b class="badge">'+s.marks+'/'+s.maxMarks+'</b>')).join('')+
 eligible.map(a=>item('scan',a.title,'Open for submission','href="'+portal()+'"')).join('')+
 (!rows.length&&!eligible.length?'<p class="note padded">No '+label()+' submissions or open assessments yet.</p>':'')+'</div>'+to(portal(),'Go to submissions','btn alt gap');
}
function progress(){
 const hist=loadHist();
 const topic=bankNow().map((q,i)=>({q,i,...Model.stat(hist.filter(r=>r[1]===i))})).filter(t=>t.n).sort((a,b)=>a.pct-b.pct);
 return title('Progress',eyebrow(label()))+'<div class="split"><div>'+chart()+
 section('Topics to revisit')+(topic.length?'<div class="list">'+topic.map(t=>item('card',t.q.concept,t.correct+' of '+t.n+' correct · Try again','data-act="retry-'+t.i+'"')).join('')+'</div>':jump('study','Try a practice question','btn'))+
 '<details><summary>Practice history on this device</summary><p class="note">Daily and quiz attempts stay in this browser for up to 366 days and are visible to anyone using it. Clearing practice also clears this subject’s Daily history here. Account marks and SAC dates stay unchanged.</p>'+btn('erase','Clear '+label()+' practice','btn alt gap')+'</details></div><div>'+
 section('Assessments')+'<div id="official">'+official()+'</div>'+journal()+section('Study activity')+recent()+'</div></div>';
}
function school(){
 const roles=access?.lab;
 if(roles?.learner||roles?.teacher)return '<div class="panel stack"><h2>Practical PE Lab</h2><p>Use your approved school workspace for assigned activities, group measurements and reflections.</p>'+
 (roles.learner?to(host+'/practical-lab?view=student','My practicals & folio','btn'):'')+(roles.teacher?to(host+'/practical-lab?view=teacher','Open teacher workspace'):'')+'</div>';
 return '<div class="panel stack"><h2>School practicals & folio</h2><p>Assigned activities and group results need an approved PE school account. Personal trials here are separate.</p>'+
 (same&&!verified?'<p role="status">Checking access…</p>':same&&access?'<p class="note">Lab access isn’t enabled on this account.</p>'+to(host+'/portal','Open my portal'):to(host+(same?'/portal':'/practical-lab?view=student'),'Sign in with The Method'))+'</div>';
}
let timer={duration:25*60,remain:25*60,until:0};
function remaining(){return timer.until?Math.max(0,Math.ceil((timer.until-Date.now())/1000)):timer.remain}
function focusView(){
 return title('Focus',btn('leave','Close','link'))+'<div class="panel stack finish">'+eyebrow('Study timer')+
 '<div class="lengths">'+[5,10,15,20,25,30,45].map(n=>'<button data-act="length-'+n+'" aria-pressed="'+(timer.duration===n*60)+'" '+(timer.until?'disabled':'')+'>'+n+' min</button>').join('')+'</div><output id="remaining" role="timer">'+Model.clock(remaining()*1000)+'</output>'+
 '<div class="duo">'+btn('toggle',timer.until?'Pause':!timer.remain?'Start again':timer.remain===timer.duration?'Start':'Resume')+btn('reset','Reset','btn alt')+'</div>'+
 '<p class="note">'+(!remaining()?'Time’s up. Pick your next block when you’re ready.':'Keep this app open. You can switch tabs while the timer runs.')+'</p></div>';
}
function tick(){
 if(!timer.until)return;
 const left=remaining();
 if(!left){timer.until=timer.remain=0;$('#live').textContent='Focus session finished.';if(view==='focus')main.innerHTML=focusView()}
 const node=$('#remaining');if(node)node.textContent=Model.clock(left*1000);
 const badge=$('#focusFlag');if(badge)badge.textContent=left?Model.clock(left*1000):'Study';
}
setInterval(tick,500);
let cleanup=null,detail={},toastId=0;
const addons={fitness,tools,classes,hhd,common};
const peTabs=['practicals','fitness','classes','tools','notebook'];
const menuFor=()=>({home:'Home',study:'Study',scan:'Scan',...(course==='pe'?{practicals:'PE Lab'}:{hhd:'Practice'}),progress:'Progress'});
const menu={...menuFor(),practicals:'PE Lab',hhd:'Practice',fitness:'Fitness tests',classes:'Class session',tools:'Practical tools',notebook:'Lab notes',common:'Common Room'};
function toast(msg){
 const flag=$('#message');flag.textContent=msg;flag.hidden=false;
 clearTimeout(toastId);toastId=setTimeout(()=>{flag.hidden=true},3600);
}
const activityKey=()=>key('activity.'+course);
function records(){
 const rows=read(activityKey(),[]);
 return Array.isArray(rows)?rows.filter(r=>r&&Number.isFinite(r.date)&&r.title&&r.test).slice(0,250):[]
}
function record(r){
 const history=records();
 history.unshift({title:String(r.title).slice(0,100),test:r.test,unit:r.unit,score:r.score,date:Date.now()});
 save(activityKey(),history.slice(0,250));
 return true;
}
function journal(){
 const rows=records();
 const name=course==='pe'?'PE Lab':'HHD practice';
 return section(name)+
 (rows.length?'<div class="list">'+rows.slice(0,5).map(r=>item('check',r.title,new Date(r.date).toLocaleDateString('en-AU',{day:'numeric',month:'short'})+' · '+r.score+' '+r.unit,'data-go="'+(course==='hhd'?'hhd':r.test.startsWith('tool-')?'tools':'fitness')+'"')).join('')+'</div>':
  '<div class="list">'+item(course==='pe'?'practicals':'hhd',course==='pe'?'Open PE Lab':'Explore HHD practice',course==='pe'?'Your personal tests and recorded activities appear here.':'Your case, data and recall activity will appear here.','data-go="'+(course==='pe'?'practicals':'hhd')+'"')+'</div>')+
 '<details><summary>Manage '+name+' on this device</summary><p class="note">Activity is visible to anyone using this browser. '+(course==='pe'?'Clearing removes personal activity and fitness scores. Trial sessions and school results are separate.':'Clearing removes activity, answers and your own recall cards.')+'</p>'+
 (rows.length?btn('log-csv','Export activity CSV','link')+'<br>':'')+btn('clear-log','Clear '+name+' data','link')+'</details>';
}
function clearLog(){
 if(!confirm('Clear all '+label()+' activity, '+(course==='pe'?'including personal fitness scores':'including answers and recall cards')+' on this device?'))return;
 save(activityKey(),null);
 save(course==='pe'?'method.fit.results.v1':'method.hhd.practice.v1',null);
 render();toast('Activity cleared');
}
function exportLog(){
 const csv=[['Date','Activity','Score','Unit'],...records().map(x=>[new Date(x.date).toISOString(),x.title,x.score,x.unit])].map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""').replace(/^[=+@-]/,"'$&")+'"').join(',')).join('\r\n');
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));link.download='The-Method-'+label()+'-activity.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000)
}
function homeLinks(){
 const isPE=course==='pe';
 return section(isPE?'PE Lab':'HHD practice',jump(isPE?'practicals':'hhd','View all','link'))+
 '<div class="duo quick launcher">'+(isPE?
 jump('fitness',icon('practicals')+'Fitness tests','tile')+jump('classes',icon('group')+(classes.current()?'Rejoin trial':'Class session'),'tile'):
 jump('hhd/cases',icon('hhd')+'Case studies','tile')+jump('hhd/data',icon('progress')+'Explore data','tile'))+
 '</div><div class="list gap">'+item('common','The Common Room','Free sheets, study sessions and breaks','data-go="common"')+'</div>'
}
function labs(){
 return title('PE Lab',eyebrow('Practical tools'))+
 '<div class="split"><div class="stack"><div class="hubhero"><svg viewBox="0 0 140 200" aria-hidden="true">'+
 Array.from({length:8},(_,i)=>'<path d="M'+(140-i*11)+' 240 v-89 Q'+(140-i*11)+' '+(25+i*9)+' 0 '+(-5+i*11)+'"/>').join('')+
 '</svg>'+eyebrow('Fitness testing')+'<h2>Run a test.</h2><p>Beep test, Yo-Yo IR1 and nine more tests with instructions and personal results.</p>'+jump('fitness','Browse all tests →','btn alt')+'</div>'+
 '<div class="list">'+item('group',classes.current()?'Resume class trial':'Class session','Run or join a trial · QR code and live scores','data-go="classes"')+
 item('edit','Lab notes','Record trials, times and a reflection','data-go="notebook"')+'</div></div><div>'+
 '<div class="row section" style="margin-top:0"><h2>Practical tools</h2>'+jump('tools','All tools','link')+'</div><div class="list">'+
 item('play','Circuit timer','Plan work, rest and station changes','data-go="tools/intervals"')+
 item('practicals','Stopwatch','Time a session and export splits','data-go="tools/stopwatch"')+
 item('progress','Activity analysis','Track work, rest and skill success','data-go="tools/observation"')+
 item('group','Teams & stations','Create groups and rotate through stations','data-go="tools/teams"')+
 '</div><div class="gap" id="school">'+school()+'</div></div></div>';
}
function render(move=true){
 if(cleanup){cleanup();cleanup=null}
 const active=view==='practice'||view==='focus'||tab==='common'?'study':peTabs.includes(tab)?'practicals':tab;
 document.documentElement.dataset.subject=course;
 $('.switch').hidden=false;
 document.querySelectorAll('[data-course]').forEach(b=>b.setAttribute('aria-pressed',String(course===b.dataset.course)));
 $('#tabs').innerHTML=Object.entries(menuFor()).map(([id,name])=>'<button data-go="'+id+'" aria-label="'+name+'" '+(active===id?'aria-current="page"':'')+'><span class="navicon">'+icon(id)+'</span><span>'+(id==='study'&&timer.until?'<span id="focusFlag">'+Model.clock(remaining()*1000)+'</span>':name)+'</span></button>').join('');
 main.hidden=tab==='scan';scan.hidden=!main.hidden;
 $('#submitLink').href=host+'/portal?view=feedback&subject='+getSubject();
 const draw={home,study,progress,practicals:labs,notebook:()=>title('Lab notes',jump('practicals','PE Lab','link'))+Lab.view(),scan:()=>'',practice:exercise,dates:schedule,focus:focusView};
 const screen=view||tab;
 if(Object.hasOwn(addons,screen)){
   main.innerHTML='<div id="module"></div>';
   const handler=detail.classRun&&screen==='fitness'?classes.picker(detail.test,toast):{};
   const unmount=addons[screen].mount($('#module'),{open:go,toast,detail,record,course,bank:bankNow(),focusing:!!timer.until,onFinish:handler.onFinish,block(minutes){
     if(!timer.until||confirm('Replace the current focus timer?'))timer={duration:minutes*60,remain:minutes*60,until:0};
     view='focus';render()
   }});
   cleanup=()=>{unmount?.();handler.cleanup?.()};
 }else main.innerHTML=draw[screen]();
 document.title='The Method | '+menu[tab]+' · '+label();
 if(move){window.scrollTo(0,0);(main.hidden?scan:main).focus({preventScroll:true})}
}
function go(route,params={},replace=false){
 const [dest,mode]=route.split('/');
 if(!Object.hasOwn(menu,dest))return;
 if(peTabs.includes(dest))course='pe';
 if(dest==='hhd')course='hhd';
 tab=dest;detail=mode?{...params,mode}:params;view='';practice=null;editing='';
 const href='#'+(dest==='home'?'home':dest)+(mode?'/'+mode:'');
 if(location.hash!==href)try{history[replace?'replaceState':'pushState'](null,'',href)}catch{}
 render();
}
function routeFromUrl(replace=false){
 const route=location.hash.slice(1);
 if(/^join-[A-HJ-NP-Z2-9]{7}$/.test(route))return go('classes',{join:route.slice(5)},true);
 const page=route.split('/')[0];go(Object.hasOwn(menu,page)?route:'home',{},replace)
}
function resetOnDayChange(){
 const now=Model.today();if(now===dateNow)return;
 dateNow=now;studyState.pe=studyState.hhd=null;
 if(view==='practice'){view='';practice=null}
 if(!view&&['home','study','progress'].includes(tab))render(false);
}
function notice(message){$('#live').textContent=message}
function removeDate(id){save(planKey(),dates().filter(p=>p.id!=='web'&&p.id!==id));editing='';render()}
function act(a,b){
 const p=practice;
 if(['daily','cards','quiz'].includes(a))return start(a);
 if(a.startsWith('retry-'))return start('review',Number(a.slice(6)));
 if(a==='resume'){practice=studyState[course];view='practice';return render()}
 if(a==='leave'){if(p===studyState[course]&&(p?.mode==='review'||p?.mode==='daily'&&p?.pick!==null))studyState[course]=null;return go(tab)}
 if(a==='focus'){view='focus';return render()}
 if(a.startsWith('length-')){if(!timer.until)timer.remain=timer.duration=Number(a.slice(7))*60;return render(false)}
 if(a==='toggle'){if(timer.until){timer.remain=remaining();timer.until=0}else{timer.until=Date.now()+(timer.remain||timer.duration)*1000}return render(false)}
 if(a==='reset'){timer.until=0;timer.remain=timer.duration;return render(false)}
 if(a==='dates'||a.startsWith('edit-')){editing=a==='dates'?'':a.slice(5);view='dates';return render()}
 if(a==='remove-date'){if(confirm('Remove this SAC date from this device?'))removeDate(editing);return}
 if(a==='clear-log')return clearLog();
 if(a==='log-csv')return exportLog();
 if(a==='erase'){if(confirm('Clear '+label()+' practice history on this device?')){save(histKey(),null);studyState[course]=null;render()}return}
 if(!p)return;
 if(a==='reveal'){p.shown=true;render(false)}
 if(a==='miss'||a==='knew'){if(a==='knew')p.score++;else p.errors.push(p.ids[p.at]);return advance()}
 if(a==='mistakes'){p.ids=p.errors.slice();p.errors=[];p.at=p.score=0;p.done=p.shown=false;p.pick=null;studyState[course]=p;return render()}
 if(a==='next'&&p.pick!==null)return advance();
 if(a.startsWith('pick-')&&p.pick===null){
   const i=p.ids[p.at],q=bankNow()[i];p.pick=Number(a.slice(5));
   const correct=p.pick===q.answer;
   if(correct)p.score++;else p.errors.push(i);
   save(histKey(),Model.record(loadHist(),dateNow,i,correct,p.mode==='daily'));
   if(p.mode!=='quiz'&&p===studyState[course])studyState[course]=null;
   render(false);
   const answer=$('#answer');answer.focus({preventScroll:true});answer.parentElement.lastElementChild.scrollIntoView({block:'nearest'});
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled||b.closest('.sc-dialog'))return;
 if(b.hasAttribute('data-go'))return go(b.dataset.go);
 if(b.hasAttribute('data-lab'))return Lab.act(b.dataset.lab,b);
 if(b.hasAttribute('data-course')){
   if(course===b.dataset.course)return;
   course=b.dataset.course;save(key('subject'),course);go(peTabs.includes(tab)||tab==='hhd'?(course==='hhd'?'hhd':'practicals'):tab);return;
 }
 if(b.hasAttribute('data-act'))act(b.dataset.act,b);
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='sacForm')return;
 e.preventDefault();const fields=new FormData(e.target);
 const p={id:editing||Date.now().toString(36),topic:String(fields.get('topic')).trim(),area:fields.get('area'),end:Model.day(fields.get('date'))};
 const others=dates().filter(d=>d.id!=='web'&&d.id!==editing);
 const error=msg=>{const el=$('#formError');el.hidden=false;el.textContent=msg};
 if(!Model.validSac(course,p)||p.end<dateNow||p.end>dateNow+730)return error('Choose a date in the next two years.');
 if(others.length>=60)return error('Remove an old date before adding another.');
 if(others.some(d=>d.area===p.area&&d.end===p.end&&d.topic===p.topic))return error('This SAC is already saved.');
 save(planKey(),[...others,p]);notice('SAC date saved');go('home');
});
function refreshPrivate(){
 if($('#official'))$('#official').innerHTML=official();
 if($('#school'))$('#school').innerHTML=school();
}
function forget(){epoch++;access=null;verified=false;refreshPrivate()}
async function checkAuth(){
 if(!same)return;
 const id=++epoch;
 try{
  const {token}=await import('/method-session.js');const auth=await token();
  if(id!==epoch)return;
  if(auth){
   const response=await fetch('/api/companion-progress',{headers:{Authorization:'Bearer '+auth},cache:'no-store',redirect:'error'});
   const data=response.ok?await response.json():response.status===401?null:false;
   if(id!==epoch)return;
   const current=await token();if(id!==epoch)return;
   if(current!==auth){access=null;verified=true;refreshPrivate();return}
   access=data;
  }else access=null;
 }catch{if(id===epoch)access=false}
 if(id===epoch){verified=true;refreshPrivate()}
}
window.addEventListener('storage',e=>{
 if(!e.key||e.key.includes('auth-token')){forget();Lab.clear?.();if(tab==='notebook')render(false);checkAuth()}
 else if(!view&&['home','progress'].includes(tab))render(false);
});
window.addEventListener('pagehide',forget);
window.addEventListener('pageshow',e=>{if(e.persisted){resetOnDayChange();checkAuth()}});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)forget();else{resetOnDayChange();checkAuth();tick()}
});

window.addEventListener('hashchange',()=>routeFromUrl(true));
routeFromUrl(true);checkAuth();
if('serviceWorker' in navigator && !same){
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
}
