// PE tools share a monotonic clock. Session detail remains in memory until exported.
const menu = {
  intervals: ['Circuit timer', 'Set work, rest and rounds with sound cues.', '<path d="M12 3a9 9 0 1 0 9 9M12 7v5l3 2m1-11h5v5M21 3l-5 5"/>'],
  stopwatch: ['Stopwatch', 'Time a run and compare lap splits.', '<circle cx="12" cy="14" r="8"/><path d="M10 2h4m-2 0v4m6 2 2-2m-8 8 3-3"/>'],
  observation: ['Activity analysis', 'Track work, rest and skill success.', '<path d="M3 20h18M5 16v-6m7 6V4m7 12v-3"/>'],
  teams: ['Teams & stations', 'Shuffle groups and plan station rotations.', '<circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20v-2a6 6 0 0 1 12 0v2m2-6a5 5 0 0 1 6 5v1"/>']
};
const styles = `<style>
.pt-tools{max-width:680px;margin:auto;font-variant-numeric:tabular-nums}
.pt-tools .pagehead{align-items:center}
.pt-tools h1{font-size:clamp(2rem,8.2vw,3.5rem)}
.pt-tools .link{flex:none}
.pt-tools .duo{gap:10px}
.pt-tools .btn{min-height:51px;padding:12px 8px}
.pt-tools .pt-clock{border-radius:17px;background:#151714;color:white;text-align:center;padding:24px 16px 19px;display:grid;gap:12px;justify-items:center}
.pt-tools .pt-state{font-size:.86rem;font-weight:700;text-transform:uppercase;letter-spacing:.11em}
.pt-tools .pt-state::before{content:'';display:inline-block;margin-right:9px;vertical-align:middle;background:#ff2447;width:5px;height:14px;transform:skew(-15deg)}
.pt-tools [role=timer]{font:400 clamp(2.65rem,14vw,5.5rem)/1.17 Anton,Impact,sans-serif;letter-spacing:.01em}
.pt-tools .pt-clock .note{color:#ddd}
.pt-tools .pt-track{display:flex;background:#41443e;height:6px;border-radius:5px;overflow:hidden;width:100%}
.pt-tools .pt-track i{background:#ff2447}
.pt-tools .pt-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.pt-tools .pt-grid label{font-size:.9rem}
.pt-tools .pt-grid input{padding-inline:8px}
.pt-tools .pt-row{display:flex;gap:10px;justify-content:space-between;align-items:center;flex-wrap:wrap}
.pt-tools .pt-check{display:flex;align-items:center;gap:9px;min-height:44px}
.pt-tools input[type=checkbox]{min-height:0;width:21px;height:21px;accent-color:var(--accent);margin:0}
.pt-tools .pt-table{max-height:340px;overflow:auto;border:1px solid var(--line);border-radius:11px}
.pt-tools table{width:100%;border-collapse:collapse;background:white;text-align:left;font-size:.92rem}
.pt-tools th,.pt-tools td{padding:10px 11px;vertical-align:top}
.pt-tools th{position:sticky;top:0;color:var(--accent);background:var(--soft)}
.pt-tools tr+tr{border-top:1px solid var(--line)}
.pt-tools .pt-pair{display:grid;align-items:center;text-align:center;gap:5px;min-height:91px}
.pt-tools .pt-count{font-size:1.85rem;font-weight:700}
.pt-tools .pt-inline{display:flex;flex-wrap:wrap;gap:8px}
.pt-tools .pt-inline span{display:block;border-radius:8px;padding:6px 9px;background:var(--soft);color:var(--accent);font-weight:700;font-size:.9rem}
.pt-tools .pt-ratio{font-weight:700;color:var(--accent)}
.pt-tools textarea{min-height:110px;resize:vertical}
.pt-tools .pt-legend{display:grid;gap:4px}
.pt-tools .pt-legend b{font-size:1.19rem}
.pt-tools .pt-low.btn{border-color:var(--line);background:transparent;color:var(--ink)}
@media(max-width:365px){.pt-tools .btn{font-size:.92rem}.pt-tools th,.pt-tools td{padding-inline:7px}.pt-tools .pt-grid label{font-size:.8rem}}
</style>`;
const btn = (id, label, cls = 'btn', disabled = false) =>
  `<button type="button" data-pt="${id}" class="${cls}" ${disabled?'disabled':''}>${label}</button>`;
const duo = (a,b) => `<div class="duo">${a}${b}</div>`;
const number = (key,title,value,min,max) =>
  `<label>${title}<input name="${key}" type="number" inputmode="numeric" value="${value}" required min="${min}" max="${max}" step="1"></label>`;
const table = (head,rows) => `<div class="pt-table"><table><thead><tr>${head.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(val=>'<td>'+val+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
const pad = n => String(n).padStart(2,'0');
function clock(ms, hundredths=false){
  const t = Math.max(0, Math.floor(ms/10));
  const s = Math.floor(t/100);
  return pad(Math.floor(s/60))+':'+pad(s%60)+(hundredths?'.'+pad(t%100):'');
}
function download(name, text, type='text/plain'){
  const href = URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));
  const link = document.createElement('a');
  link.download = name;
  link.href = href;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(href),30000);
}

export function mount(root,ctx){
  const $ = selector => root.querySelector(selector);
  const set = (key,value) => {
    const node = $('[data-pt-text="'+key+'"]');
    if(node && node.textContent!==String(value)) node.textContent=value;
  };
  let mode = Object.hasOwn(menu, ctx.detail?.mode) ? ctx.detail.mode : '';
  let plan = {work:30,rest:15,rounds:6,sound:true};
  let groups = [], rotation = 0, stations = false;
  let session, interval, audio, wake, disposed = false, lockRequest = 0;
  const newSession = () => ({running:false, finished:false, saved:false, started:0, elapsed:0, splits:[], events:[], work:0, isWork:true, changed:0, stage:''});
  session = newSession();

  const elapsed = () => session.elapsed + (session.running ? performance.now()-session.started : 0);
  function suspend(){
    clearInterval(interval);
    session.elapsed=elapsed();
    session.running=false;
    ++lockRequest;
    wake?.release().catch(()=>{});
    wake=null;
  }
  async function keepAwake(){
    const id = ++lockRequest;
    try{
      const lock = await navigator.wakeLock.request('screen');
      if(disposed||id!==lockRequest||!session.running) await lock.release();
      else wake=lock;
    }catch{/* Browser support and permissions vary. */}
  }
  function enableSound(){
    try{
      audio ??= new (window.AudioContext||window.webkitAudioContext)();
      audio.resume().catch(()=>ctx.toast('Sound unavailable. Follow the timer on screen.'));
      return true;
    }catch{ctx.toast('Sound unavailable. Follow the timer on screen.');return false}
  }
  function cue(frequency=790,duration=.16){
    if(!audio || disposed)return;
    const osc=audio.createOscillator(), amp=audio.createGain(), t=audio.currentTime;
    osc.frequency.value=frequency;
    amp.gain.setValueAtTime(.001,t);
    amp.gain.exponentialRampToValueAtTime(.18,t+.01);
    amp.gain.exponentialRampToValueAtTime(.001,t+duration);
    osc.connect(amp);amp.connect(audio.destination);
    osc.start(t);osc.stop(t+duration+.02);
  }
  function resume(){
    if(session.running||session.finished)return;
    if(mode==='intervals'&&plan.sound&&!enableSound())plan.sound=false;
    session.running=true;
    session.started=performance.now();
    keepAwake();
    draw();
    interval=setInterval(tick,mode==='stopwatch'?32:80);
  }
  function pause(){
    suspend();
    draw();
  }
  function hide(event){
    if((document.hidden||event.type==='pagehide')&&session.running){
      suspend();draw();
      ctx.toast('Paused while the app was in the background.');
    }
  }
  function clear(nextMode,withStations=false){
    if(!session.saved && (session.running||session.elapsed>0) && !window.confirm('Discard this unsaved session?'))return;
    suspend();
    session=newSession();
    mode=nextMode;
    stations=withStations;
    if(stations)plan.rounds=groups.length;
    draw();
    root.querySelector('h1').focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function landing(){
    return `<div class="list">${Object.entries(menu).map(([key,[title,copy,icon]])=>
      `<button type="button" class="item" data-pt="${key}"><span class="ico"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">${icon}</svg></span><span class="itemcopy"><strong>${title}</strong><span class="note">${copy}</span></span><span class="badge" aria-hidden="true">→</span></button>`).join('')}</div>
      <p class="note gap">Keep this screen open during a session. Save results to Progress or export details before switching tools.</p>`;
  }
  function circuitSetup(){
    return `<form class="panel stack" data-pt-form="plan">
      <h2>${stations?'Run the station rotation':'Build a session'}</h2>
      <p class="note">${stations?'Each team visits every station once. Use rest time to rotate.':'Set work and rest in seconds. Use 0 for no rest. The final round ends after work.'}</p>
      <div class="pt-grid">${number('work','Work (s)',plan.work,1,3600)}${number('rest','Rest (s)',plan.rest,0,3600)}
        ${stations?'<div class="pt-legend"><span>Rounds</span><b>'+groups.length+'</b></div>':number('rounds','Rounds',plan.rounds,1,99)}</div>
      <p class="note" data-pt-text="total"></p>
      <div class="pt-row"><label class="pt-check"><input name="sound" type="checkbox" ${plan.sound?'checked':''}>Sound cues</label>${btn('sound','Test sound','link')}</div>
      <button class="btn" type="submit">Start countdown</button>
      <p class="note">Keep this screen open. Switching apps pauses the timer.</p>
    </form>${stations?stationPlan(0)+btn('back-teams','Back to teams','link'):''}`;
  }
  function planFromForm(){
    const f = $('[data-pt-form=plan]');
    const {work,rest,rounds,sound}=f.elements;
    return {work:work.valueAsNumber,rest:rest.valueAsNumber,rounds:stations?groups.length:rounds.valueAsNumber,sound:sound.checked};
  }
  const total = p => p.work*p.rounds + p.rest*(p.rounds-1);
  function estimate(){
    const elements = $('[data-pt-form=plan]')?.elements;
    if(!elements)return;
    const valid = [...elements].every(x=>x.validity?.valid!==false);
    set('total',valid?clock(total(planFromForm())*1000)+' total, plus a 3 second countdown.':'Choose whole seconds and whole rounds within the limits.');
  }
  function stageAt(ms){
    const seconds=ms/1000-3;
    if(seconds<0)return {id:'prep',name:'Get ready',left:-seconds,duration:3,n:0};
    if(seconds>=total(plan))return null;
    const cycle=plan.work+plan.rest, n=Math.floor(seconds/cycle), phase=seconds-cycle*n;
    const work=phase<plan.work;
    return {id:n+(work?'w':'r'),name:work?'Work':'Rest',left:(work?plan.work:cycle)-phase,duration:work?plan.work:plan.rest,n};
  }
  function dial(){
    return `<div class="pt-clock"><div class="pt-state" role="status" data-pt-text="phase"></div><div role="timer" data-pt-text="time"></div>
      <div class="pt-track" ${mode==='stopwatch'?'hidden':''}><i></i></div>
      <span class="note" data-pt-text="detail"></span></div>`;
  }
  function controls(){
    const s=session;
    if(s.finished)return duo(btn('reset','New session','btn alt'),btn('save',s.saved?'Saved':'Save summary','btn',s.saved));
    if(!s.running&&!s.elapsed)return btn('start',mode==='observation'?'Start work period':'Start stopwatch');
    return duo(btn('toggle',s.running?'Pause':'Resume'),mode==='intervals'?btn('reset','Reset','btn alt'):btn('finish','Finish','btn alt'));
  }
  function circuit(){
    const s=session;
    if(!s.elapsed&&!s.running&&!s.finished)return circuitSetup();
    return `<div class="stack">${dial()}${controls()}
      <p class="note">${plan.rounds} rounds · ${plan.work}s work · ${plan.rest}s rest · ${plan.sound?'Sound on':'Silent'}</p>
      ${stations&&!s.finished?'<div data-pt-map></div>':''}
      ${stations&&s.finished?btn('back-teams','Back to teams','link'):''}
    </div>`;
  }
  function splitRows(){
    const times=[...session.splits];
    if(session.finished && times.at(-1)!==session.elapsed)times.push(session.elapsed);
    return times.map((ms,i)=>[i+1,clock(ms-(times[i-1]||0),true),clock(ms,true)]);
  }
  function stopwatch(){
    const s=session, rows=splitRows();
    return `<div class="stack">${dial()}
      ${s.running?duo(btn('split','Lap','btn alt'),btn('toggle','Pause')):controls()}
      ${!s.running&&!s.finished&&s.elapsed?btn('reset','Reset','link'):''}
      ${rows.length?table(['Lap','Lap time','Total'],rows.slice().reverse()):'<p class="note">Tap Lap at each marker. Pause and finish to include the final split.</p>'}
      ${s.finished?btn('csv-laps','Export splits (.csv)','btn alt'):''}
    </div>`;
  }
  function stats(ms){
    const s=session;
    const work=s.work+(s.isWork?ms-s.changed:0);
    const rest=Math.max(0,ms-work);
    const hits=s.events.filter(Boolean).length, attempts=s.events.length;
    return {work,rest,hits,attempts,success:attempts?Math.round(hits*100/attempts)+'%':'—',ratio:rest&&work?(work/rest).toFixed(2)+' : 1':'—'};
  }
  function observation(){
    const s=session, {hits,attempts,success}=stats(s.elapsed);
    return `<div class="stack">${dial()}
      ${s.running?btn('change',s.isWork?'Switch to rest':'Switch to work'):''}
      ${!s.elapsed&&!s.running?'<p class="note">Choose one skill, such as passing. Decide what counts as success. Start when play begins, then switch between work and rest as you observe.</p>':''}
      ${controls()}
      <section class="panel stack"><div class="row"><h2>Skill attempts</h2><strong class="pt-ratio">${success}</strong></div>
        ${duo(btn('hit','<span>Successful</span><span class="pt-count">'+hits+'</span>','btn alt pt-pair',!s.running||!s.isWork),btn('miss','<span>Unsuccessful</span><span class="pt-count">'+(attempts-hits)+'</span>','btn alt pt-pair',!s.running||!s.isWork))}
        <div class="pt-row"><span class="note">${attempts} attempts</span>${!s.finished?btn('undo','Undo last','link',!attempts):''}</div>
        ${!s.finished?'<p class="note">Tap once per attempt during work. The bar shows the share of time spent working.</p>':''}
      </section>
      ${s.finished?`<section class="panel stack"><h2>Reflection</h2>
        <label>How could you match the work and rest pattern in a training drill?<textarea data-pt-note maxlength="1200" placeholder="Use an observation to support your answer."></textarea></label>
        <p class="note">Leave out names and personal details. Only the export includes your reflection. Save the summary separately in Progress.</p>
        ${btn('report','Export analysis (.txt)','btn alt')}</section>`:''}
    </div>`;
  }
  const station = (team,round) => (team+round)%groups.length+1;
  const mapRows = round => groups.map((g,i)=>[i+1,g.join(', '),station(i,round)]);
  function stationPlan(round){
    return `<section class="stack gap"><h2>Round ${round+1} of ${groups.length}</h2>${table(['Team','Numbers','Station'],mapRows(round))}</section>`;
  }
  function teams(){
    const n = groups.flat().length;
    return `<div class="stack"><form class="panel stack" data-pt-form="groups">
      <h2>Number off first</h2>
      <p class="note">Give each participant a number from 1 upwards. Each team starts at a different station, then moves up one station each round.</p>
      <div class="duo">${number('people','Participants',n||24,2,120)}${number('teams','Teams',groups.length||4,2,16)}</div>
      <p class="note" data-pt-error role="alert"></p>
      <button class="btn" type="submit">${n?'Shuffle again':'Create teams'}</button>
    </form>
    ${n?stationPlan(rotation)+duo(btn('prev','Previous','btn alt',rotation===0),btn('next','Next round','btn alt',rotation===groups.length-1))+
      btn('stations','Set timer from round 1')+btn('csv-teams','Export all rounds (.csv)','btn alt'):''}
    </div>`;
  }
  function draw(){
    const label=mode?menu[mode][0]:'Practical tools';
    root.innerHTML=styles+`<div class="pt-tools"><div class="pagehead"><h1 tabindex="-1">${label}</h1>${btn('back',mode?'All tools':'Practicals','link')}</div>`+
      (({intervals:circuit,teams,stopwatch,observation})[mode]||landing)()+'</div>';
    estimate();
    tick();
  }
  function tick(){
    const timer=$('[data-pt-text=time]');
    if(!timer)return;
    const s=session, ms=elapsed();
    const bar=$('.pt-track i');
    if(mode==='intervals'){
      const a=stageAt(ms);
      if(!a){
        if(!s.finished){
          suspend();s.finished=true;
          if(plan.sound)cue(1060,.5);
          draw();return;
        }
        set('phase','Session complete');set('time',clock(total(plan)*1000));bar.style.width='100%';
        set('detail',plan.rounds+' rounds completed');return;
      }
      if(s.stage!==a.id){
        if(plan.sound && s.running)cue(a.id==='prep'?530:a.name==='Rest'?440:890);
        s.stage=a.id;
      }
      set('phase',(s.running?'':'Paused · ')+a.name);
      set('time',clock(Math.ceil(a.left)*1000));
      set('detail','Round '+(a.n+1)+' of '+plan.rounds+' · '+clock(Math.ceil(3+total(plan)-ms/1000)*1000)+' remaining');
      bar.style.width=100*(1-a.left/a.duration)+'%';
      const node=$('[data-pt-map]');
      if(node){
        const r=a.name==='Rest'?a.n+1:a.n;
        if(node.dataset.round!==String(r)){node.dataset.round=r;node.innerHTML=stationPlan(r)}
      }
    }else if(mode==='stopwatch'){
      set('phase',s.finished?'Finished':s.running?'Running':s.elapsed?'Paused':'Ready');
      set('time',clock(ms,true));
      set('detail',s.finished?'Total time':'Lap '+(s.splits.length+1)+' · '+clock(ms-(s.splits.at(-1)||0),true));
    }else if(mode==='observation'){
      const {work,rest,ratio}=stats(ms);
      set('phase',s.finished?'Finished':s.running?s.isWork?'Work':'Rest':s.elapsed?'Paused':'Ready');
      set('time',clock(ms));bar.style.width=(ms?100*work/ms:0)+'%';
      set('detail','Work '+clock(work)+' · Rest '+clock(rest)+' · Ratio '+ratio);
    }
  }
  function record(){
    const s=session;
    if(!s.finished||s.saved)return;
    const result=mode==='observation' ? [clock(s.elapsed), 'observed'] :
      mode==='intervals' ? [plan.rounds,'round'+(plan.rounds===1?'':'s')] :
      [clock(s.elapsed,true),'elapsed'];
    const observed=stats(s.elapsed);
    const title=mode==='intervals'?'Circuit · '+plan.work+'s / '+plan.rest+'s':
      mode==='observation'?'Activity analysis · '+Math.round(100*observed.work/Math.max(1,s.elapsed))+'% work'+
        (observed.attempts?' · '+observed.hits+'/'+observed.attempts+' successful':''):
      'Stopwatch · '+splitRows().length+(splitRows().length===1?' lap':' laps');
    const saved=ctx.record({title,score:result[0],unit:result[1],test:'tool-'+mode});
    if(saved===false)return;
    s.saved=true;
    const b=$('[data-pt=save]');
    if(b){b.disabled=true;b.textContent='Saved'}
  }
  function click(e){
    const b=e.target.closest('button[data-pt]');
    if(!b||b.disabled)return;
    const k=b.dataset.pt,s=session;
    if(Object.hasOwn(menu,k))return clear(k);
    if(k==='back')return mode?clear(''):ctx.open('practicals');
    if(k==='back-teams')return clear('teams');
    if(k==='stations')return clear('intervals',true);
    if(k==='reset')return clear(mode,stations);
    if(k==='start'||k==='toggle')return s.running?pause():resume();
    if(k==='sound'){if(enableSound())cue();return}
    if(k==='finish'){suspend();s.finished=true;draw();return}
    if(k==='save')return record();
    if(k==='split'){s.splits.push(elapsed());draw();$('[data-pt=split]').focus({preventScroll:true});return}
    if(k==='change'){
      const ms=elapsed();
      if(s.isWork)s.work+=ms-s.changed;
      s.isWork=!s.isWork;
      s.changed=ms;draw();return;
    }
    if(k==='hit'||k==='miss'||k==='undo'){
      if(k==='undo')s.events.pop();else s.events.push(k==='hit');
      draw();
      $('[data-pt="'+k+'"]')?.focus({preventScroll:true});
      return;
    }
    if(k==='prev'||k==='next'){
      rotation+=k==='prev'?-1:1;draw();return;
    }
    if(k==='csv-laps')download('method-laps.csv','Lap,Lap time,Total time\r\n'+splitRows().map(row=>row.join(',')).join('\r\n'),'text/csv');
    if(k==='csv-teams'){
      const rows=['Round,Participant,Team,Station'];
      groups.forEach((_,r)=>groups.forEach((g,i)=>g.forEach(n=>rows.push([r+1,n,i+1,station(i,r)].join(',')))));
      download('method-stations.csv',rows.join('\r\n'),'text/csv');
    }
    if(k==='report'){
      const {work,rest,hits,attempts,success,ratio}=stats(s.elapsed);
      download('method-activity-analysis.txt',[
        'THE METHOD | PE | Activity analysis','',
        'Observed time   '+clock(s.elapsed,true),
        'Work   '+clock(work,true),'Rest   '+clock(rest,true),
        'Work to rest ratio   '+ratio,
        'Successful attempts   '+hits+' of '+attempts+' ('+success+')','',
        'How could you match the work and rest pattern in a training drill?',
        $('[data-pt-note]').value
      ].join('\n'));
    }
  }
  function submit(e){
    const f=e.target;
    if(!f.dataset.ptForm)return;
    e.preventDefault();
    if(f.dataset.ptForm==='plan'){
      if(session.running)return;
      plan=planFromForm();
      resume();
    }else{
      const n=f.elements.people.valueAsNumber, size=f.elements.teams.valueAsNumber;
      if(size>n){$('[data-pt-error]').textContent='Choose at least one participant per team.';return}
      const numbers=Array.from({length:n},(_,i)=>i+1);
      for(let i=n-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [numbers[i],numbers[j]]=[numbers[j],numbers[i]];
      }
      groups=Array.from({length:size},()=>[]);
      numbers.forEach((num,i)=>groups[i%size].push(num));
      groups.forEach(g=>g.sort((a,b)=>a-b));
      rotation=0;
      draw();
      $('.pt-table')?.scrollIntoView({block:'nearest'});
    }
  }
  root.addEventListener('click',click);
  root.addEventListener('submit',submit);
  root.addEventListener('input',estimate);
  document.addEventListener('visibilitychange',hide);
  window.addEventListener('pagehide',hide);
  draw();
  return ()=>{
    disposed=true;
    suspend();
    audio?.close().catch(()=>{});
    root.removeEventListener('click',click);
    root.removeEventListener('submit',submit);
    root.removeEventListener('input',estimate);
    document.removeEventListener('visibilitychange',hide);
    window.removeEventListener('pagehide',hide);
  };
}
