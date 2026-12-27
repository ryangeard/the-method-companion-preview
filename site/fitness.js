// Course configurations used by both the PE runner and the class result sheet.
// Range checks are entry limits only. They are not fitness norms or grades.
export const beepCounts = [7,8,8,9,9,10,10,11,11,11,12,12,13,13,13,14,14,15,15,16,16];
const beepSource = 'https://www.ourhealthhb.nz/assets/Uploads/BEEP-TEST-PROTOCOL-UPLOADED.pdf';
const irSource = 'https://www.theyoyotest.thissportlife.com/table-YYIR1.htm';
const fitSource = 'https://www.fitbackeurope.eu/en-us/fitness-report/about-testing';
export const tests = [
  {id:'beep', name:'20 m shuttle run', unit:'shuttles', min:1, max:247, step:1, mode:'paced',
   area:'Aerobic power', label:'Beep test', source:beepSource, ref:'20 m beep test protocol (PDF)',
   setup:'Mark two lines 20 m apart on a flat, non-slip surface. Give each runner a clear lane.',
   steps:['Run to the opposite line on the start tone. Reach it with a foot by each beep and wait for the signal to turn. A double tone starts a new level.',
   'Start at 8.5 km/h. The speed increases by 0.5 km/h each level for up to 21 levels.',
   'Finish after two consecutive misses or whenever you need to stop. Record the last line reached on time.']},
  {id:'yoyo',name:'Yo-Yo IR1',unit:'m',min:40,max:3640,step:40,mode:'paced',area:'Intermittent running',label:'Recovery level 1',source:irSource,ref:'Yo-Yo IR1 speed and distance table',
   setup:'Mark a turn line 20 m ahead of the start and a recovery cone 5 m behind it. Allow a lane per runner.',
   steps:['Run out on the double tone. Turn at the single beep and return by the low tone.',
   'During the 10-second recovery, move around the rear cone and back to the start. Repeat on the double tone.',
   'Give a warning on the first missed return and finish on the second miss. Count complete 40 m runs only. Exclude recovery distance.']},
  {id:'run12',name:'12-minute run',unit:'m',min:1,max:10000,step:1,mode:'countdown',duration:720,area:'Aerobic power',label:'Distance',
   setup:'Use a measured track with distance markers. Agree on a lap length and nominate a lap counter.',
   steps:['Cover as much distance as you comfortably can in 12 minutes. Pace yourself. Walk if needed.',
   'Mark your position at the finish tone. Add the partial lap to the completed laps and record total metres.']},
  {id:'sprint',name:'20 m sprint',unit:'s',min:0.01,max:600,step:0.01,mode:'watch',lower:true,area:'Speed',label:'Stopwatch',
   setup:'Mark start and finish lines 20 m apart. Leave clear space after the finish for slowing down.',
   steps:['Start standing behind the line. A partner starts the watch on the first movement and stops it as the torso crosses the finish.',
   'Repeat with the same timing method. Hand timing includes the observer’s reaction time.']},
  {id:'agility',name:'4 × 10 m shuttle',unit:'s',min:0.01,max:600,step:0.01,mode:'watch',lower:true,area:'Change of direction',label:'Stopwatch',
   setup:'Mark two lines 10 m apart with clear space beyond each. This class version uses line touches.',
   steps:['From a standing start, run out and back twice. Touch each line with a foot before turning.',
   'A partner times from the first movement until your torso crosses the start line on the fourth length.']},
  {id:'jump',name:'Standing long jump',unit:'cm',min:1,max:600,step:1,mode:'measure',area:'Muscular power',label:'Best of two',source:fitSource,ref:'FitBack field tests',
   setup:'Mark a take-off line. Lay out a tape beside a flat, non-slip landing area with room to land safely.',
   steps:['Start with both feet behind the line. Jump forwards from both feet and land on both feet with control.',
   'Measure from the line to the nearer heel. Record the better valid jump to the nearest centimetre.']},
  {id:'vertical',name:'Vertical jump',unit:'cm',min:0.1,max:200,step:0.1,mode:'measure',area:'Muscular power',label:'Jump height',
   setup:'Use a jump board and a clear, non-slip landing area. Mark the highest point you can reach standing flat-footed.',
   steps:['Jump from both feet without a run-up. Reach with the same hand. Land on both feet with control.',
   'Subtract the standing reach from the jump reach. Enter the difference in centimetres.']},
  {id:'push',name:'60-second push-ups',unit:'reps',min:0,max:300,step:1,mode:'countdown',duration:60,area:'Muscular endurance',label:'Repetition count',
   setup:'Use a mat and have a partner count. Agree on the version and depth with your teacher before starting.',
   steps:['Begin with arms extended and the body straight. Lower to the agreed depth and return to the starting position.',
   'Count only complete repetitions within 60 seconds. Stop if you can no longer maintain the agreed technique.']},
  {id:'plank',name:'Plank hold',unit:'s',min:0.01,max:3600,step:0.01,mode:'watch',area:'Muscular endurance',label:'Stopwatch',
   setup:'Use a mat. Ask a partner to check your position from the side and time the hold.',
   steps:['Support yourself on forearms and toes, with elbows under shoulders. Start timing when shoulders, hips and ankles line up.',
   'Breathe normally. Stop the watch as soon as you lose the position or choose to finish.']},
  {id:'grip',name:'Handgrip',unit:'kg',min:0.1,max:250,step:0.1,mode:'measure',area:'Muscular strength',label:'Dynamometer',source:fitSource,ref:'FitBack field tests',
   setup:'Use a handgrip dynamometer with the handle adjusted for your hand. Check that the display is in kilograms.',
   steps:['Use the same hand each time. Stand with the arm straight, clear of the body. Squeeze smoothly without swinging.',
   'Release and record the reading. Use the same device, handle setting and hand when you retest.']},
  {id:'reach',name:'Sit and reach',unit:'cm',min:0,max:100,step:0.1,mode:'measure',area:'Flexibility',label:'Box reading',
   setup:'Set a sit-and-reach box against a fixed surface. Check the scale with your teacher. Use the same box for repeats.',
   steps:['Sit with both feet flat against the box and legs straight. Reach forward slowly with hands together, without bouncing or forcing the stretch.',
   'Hold briefly. Enter the box reading in centimetres using its printed scale.']}
];

function makeBeep(){
  const runs=[];
  let time=0;
  beepCounts.forEach((n,i)=>{
    const speed=8.5+i/2;
    for(let s=1;s<=n;s++){
      const start=time;
      time+=72/speed; // 20 m ÷ (speed in km/h ÷ 3.6)
      runs.push({start,end:time,level:i+1,shuttle:s,speed,phase:'Run',tone:s===1?'double':'turn',done:runs.length});
    }
  });
  return runs;
}
function makeYoYo(){
  const runs=[];
  let time=0;
  for(let n=0;n<91;n++){
    const speed=n<1?10:n<2?12:n<4?13:n<7?13.5:n<11?14:14.5+Math.floor((n-11)/8)*0.5;
    const leg=72/speed;
    const part=(phase,tone,duration,done)=>{
      const start=time;time+=duration;
      runs.push({start,end:time,phase,tone,speed,done,run:n+1});
    };
    part('Out','double',leg,n);
    part('Return','turn',leg,n);
    if(n<90)part('Recover','low',10,n+1);
  }
  return runs;
}
const sequences={beep:makeBeep(),yoyo:makeYoYo()};
export function shuttleLabel(count) {
  const b=sequences.beep[count-1];
  return b?'L'+b.level+' · S'+b.shuttle:'';
}

const style=`<style>
.mfit{max-width:800px;margin:auto;line-height:1.45}
.mfit .mf-back{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0 3px}
.mfit .mf-back .eyebrow{font-size:.72rem;text-align:right}
.mfit h1{margin-bottom:17px}
.mfit .mf-columns{display:grid;gap:14px;align-items:start;grid-template-columns:minmax(0,1fr)}
.mfit .mf-deck{background:#161814;color:#fff;border-radius:17px;padding:20px;position:relative;overflow:hidden;isolation:isolate}
.mfit .mf-deck:before{content:"";position:absolute;right:10%;top:-12%;height:145%;width:23%;transform:skew(-18deg);background:repeating-linear-gradient(90deg,#ff2447 0 4px,transparent 4px 28px);opacity:.18;z-index:-1}
.mfit .mf-deck h2{font:400 clamp(1.7rem,8vw,2.6rem)/1.15 Anton,sans-serif;text-transform:uppercase;letter-spacing:0}
.mfit .mf-deck .eyebrow{color:#ff899a}
.mfit .mf-deck p{font-size:.95rem;color:#e8eae5}
.mfit .mf-deck .btn{background:#fff;color:#111;width:auto;justify-self:start}
.mfit .mf-icon{font-variant-numeric:tabular-nums;font-size:.91rem;font-weight:bold}
.mfit .mf-steps{padding-inline-start:22px;margin:0;display:grid;gap:.65rem;font-size:.97rem}
.mfit .mf-steps li::marker{font-weight:700;color:var(--accent)}
.mfit details{margin:0}
.mfit .mf-info{background:var(--soft);color:var(--ink);font-size:.89rem;border-radius:12px;padding:12px 14px}
.mfit .mf-run{text-align:center;justify-items:center;gap:18px}
.mfit .mf-run strong{font-weight:600}
.mfit .mf-run .metric{font-size:clamp(3.1rem,14vw,5.2rem);overflow-wrap:anywhere}
.mfit .mf-run progress{width:100%;height:12px;accent-color:#ff2447}
.mfit .mf-run .mf-marker{font-size:1.15rem;font-weight:700}
.mfit .mf-run .mf-read{font:600 1.2rem/1.35 Geist,sans-serif;font-variant-numeric:tabular-nums}
.mfit .mf-stop{min-height:65px;font-size:1.18rem}
.mfit .mf-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.mfit .mf-row{border-bottom:1px solid var(--line);padding:10px 0;gap:5px}
.mfit .mf-row:last-child{border-bottom:none;padding-bottom:0}
.mfit .mf-score{font-size:1.16rem;font-weight:700}
.mfit .mf-row .note{font-size:.84rem}
.mfit .mf-error{font-weight:600;color:var(--accent)}
.mfit .mf-position{font-size:.93rem;color:var(--dim)}
.mfit .mf-end{justify-self:end}
.mfit .mf-title{margin-top:12px}
.mfit .mf-neutral{font-size:.91rem;color:var(--dim);text-align:center}
@media(min-width:720px){.mfit .mf-columns{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}}
</style>`;
const btn=(key,text,cls='btn')=>`<button type="button" data-mf="${key}" class="${cls}">${text}</button>`;
const date=ms=>new Date(ms).toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric'});
const watchTime=sec=>`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(Math.floor(sec%60)).padStart(2,'0')}`;
const labelScore=(t,score)=>t.id==='beep'?`${shuttleLabel(score)} · ${score*20} m`:`${score} ${t.unit}`;
const historyKey='method.fit.results.v1';
const valid=(t,v)=>Number.isFinite(v)&&v>=t.min&&v<=t.max&&Math.abs(v/t.step-Math.round(v/t.step))<0.000001;
function fitnessHistory(t){
  try{
    const data=JSON.parse(localStorage.getItem(historyKey));
    return Array.isArray(data)?data.filter(row=>{
      const test=tests.find(x=>x.id===row?.test);
      return test&&(!t||t.id===test.id)&&valid(test,row.score)&&Number.isSafeInteger(row.time);
    }):[];
  }catch{return []}
}
function save(t,score){
  try{
    localStorage.setItem(historyKey,JSON.stringify([{time:Date.now(),score,test:t.id},...fitnessHistory()].slice(0,500)));
    return true;
  }catch{return false}
}

// Short original timing cues synthesised locally. No audio files or network fetches.
function cue(ac,when,type){
  const pitch={tick:490,low:460,double:1140,turn:920,finish:640}[type];
  for(let i=0;i<(type==='double'?2:1);i++){
    const at=when+i*0.185;
    const duration=type==='finish'?0.58:type==='low'?0.3:0.115;
    const tone=ac.createOscillator(),volume=ac.createGain();
    tone.frequency.value=pitch;
    volume.gain.setValueAtTime(0,at);
    volume.gain.linearRampToValueAtTime(0.24,at+0.007);
    volume.gain.setValueAtTime(0.24,at+duration-0.02);
    volume.gain.linearRampToValueAtTime(0,at+duration);
    tone.connect(volume).connect(ac.destination);
    tone.start(at);
    tone.stop(at+duration+0.01);
  }
}

export function mount(root,ctx){
  const teacher=!!ctx.detail?.classRun;
  const q=selector=>root.querySelector(selector);
  let test=tests.find(t=>t.id===ctx.detail?.test);
  let active=null,audio=null,frame=0,lock=null,disposed=false,epoch=0,previewTimeout;
  function paint(html){
    if(disposed)return;
    root.innerHTML=style+'<div class="mfit">'+html+'</div>';
    window.scrollTo(0,0);
  }
  function back(label='Fitness tests',key='library'){
    return `<div class="mf-back">${btn(teacher?'classes':key,'‹ '+(teacher?'Class session':label),'link')}<span class="eyebrow">${teacher?'Teacher':'PE · Fitness'}</span></div>`;
  }
  function library(){
    reset();
    paint(back('PE Lab','lab')+`<h1>Fitness <span>tests</span></h1>
      <div class="mf-columns"><div class="stack">
        <div class="mf-deck stack">
          <span class="eyebrow">Beep test</span>
          <h2>20 m shuttle run</h2>
          <p>Follow the audio cues, see each level and keep a record of your last successful shuttle.</p>
          ${btn('open-beep','Set up the test')}
        </div>
        <div class="duo">${btn('classes','Class session','btn alt')}${btn('history','My results','btn alt')}</div>
        <p class="note">For class testing, use one device for the cues. Keep individual results private.</p>
      </div><div><h2>More tests</h2><div class="list gap">${tests.slice(1).map((t,i)=>
        `<button type="button" class="item" data-mf="open-${t.id}"><span class="ico mf-icon">${String(i+2).padStart(2,'0')}</span><span class="itemcopy"><b>${t.name}</b><span class="note">${t.area} · ${t.label}</span></span><b aria-hidden="true">›</b></button>`).join('')}</div></div></div>`);
  }
  function recent(t){
    const list=fitnessHistory(t);
    if(!list.length)return '';
    const best=list.reduce((a,b)=>(t.lower?b.score<a.score:b.score>a.score)?b:a);
    return `<div class="panel"><h3>Personal best</h3><p class="mf-score">${labelScore(t,best.score)}</p><p class="note">${date(best.time)} · ${list.length} saved</p>${btn('results','See results','link')}</div>`;
  }
  function results(t){
    reset();
    const list=fitnessHistory(t);
    paint((t?back(t.name,'setup'):back())+`<h1>My <span>results</span></h1>
      <div class="stack"><label>Show<select id="mf-filter"><option value="">All tests</option>${tests.map(x=>`<option value="${x.id}" ${t===x?'selected':''}>${x.name}</option>`).join('')}</select></label>
      <p class="note">Stored on this device. Compare attempts made under the same conditions.</p>
      ${t?recent(t).replace(btn('results','See results','link'),''):''}
      <div class="panel">${list.length?list.map((row,i)=>{
        const x=tests.find(v=>v.id===row.test),previous=list[i+1];
        const delta=t&&previous?Number((row.score-previous.score).toFixed(2)):0;
        return `<div class="mf-row stack"><div class="row"><b>${x.name}</b><span class="note">${date(row.time)}</span></div>
           <span class="mf-score">${labelScore(x,row.score)}</span>
           ${delta?`<span class="note">${delta>0?'+':''}${delta} ${x.unit} since previous test</span>`:''}</div>`;
      }).join(''):'No attempts saved yet.'}</div>
      ${list.length?btn('clear','Clear fitness history','link'):''}</div>`);
    q('#mf-filter').onchange=e=>{test=tests.find(v=>v.id===e.target.value);results(test)};
  }
  function setup(note=''){
    reset();
    const t=test, sound=t.mode==='countdown'||t.mode==='paced';
    const action=t.mode==='watch'?'Start stopwatch':t.mode==='measure'?'Enter result':'Start test';
    paint(back()+`<h1>${t.name}</h1>
      <div class="mf-columns"><div class="stack">
        <div class="panel stack"><p class="eyebrow">${t.area} · ${t.label}</p>
          <h2>Set up</h2><p>${t.setup}</p>
          <ol class="mf-steps">${t.steps.map(text=>'<li>'+text+'</li>').join('')}</ol>
          ${t.source?`<a href="${t.source}" class="note" target="_blank" rel="noopener noreferrer">${t.ref} ↗</a>`:''}
        </div>
        <p class="mf-info">Warm up and check the area first. Students should test under supervision. Stop and get help if you feel unwell or have pain.</p>
      </div>
      <div class="stack">
        ${note?'<p role="alert" class="mf-info">'+note+'</p>':''}
        ${sound?`<p class="note">Check the volume before starting. Keep the app visible and the screen awake. A three-second countdown leads into the first double tone.</p>${btn('sound','Test sound','btn alt')}`:''}
        <p id="mf-warning" role="alert" class="mf-error" hidden></p>
        ${teacher&&t.mode==='measure'?'':btn(t.mode==='measure'?'entry':'start',action)}
        ${teacher?btn('classes','Record class results','btn alt'):t.mode==='measure'?'':btn('entry','Enter a result manually','btn alt')}
        ${!teacher?recent(t):''}
      </div></div>`);
  }
  function error(text){
    const el=q('#mf-warning');
    if(el){el.hidden=false;el.textContent=text}else ctx.toast(text);
  }
  function reset(){
    epoch++;active=null;
    cancelAnimationFrame(frame);
    clearTimeout(previewTimeout);
    if(audio){
      audio.onstatechange=null;
      audio.close().catch(()=>{});
      audio=null;
    }
    if(lock){lock.release().catch(()=>{});lock=null}
  }
  async function prepare(preview){
    reset();
    const runEpoch=epoch;
    let ac=null;
    if(test.mode!=='watch'){
      try{
        ac=audio=new (window.AudioContext||window.webkitAudioContext)();
        const wake=ac.resume();
        await Promise.race([wake,new Promise((_,reject)=>setTimeout(reject,2100))]);
        if(disposed||epoch!==runEpoch)return;
        if(ac.state!=='running')throw new Error();
        if(preview){
          cue(ac,ac.currentTime+0.05,'double');
          q('#mf-warning').hidden=true;
          ctx.toast('Sound check · two tones');
          previewTimeout=setTimeout(reset,850);
          return;
        }
      }catch{
        if(disposed||epoch!==runEpoch)return;
        reset();
        return error('Sound is unavailable. Check your audio settings or record a result manually.');
      }
    }
    if(disposed||epoch!==runEpoch||document.hidden)return reset();
    const t=test,seq=sequences[t.id],limit=seq?.at(-1).end||t.duration||t.max;
    const start=ac?ac.currentTime+3.15:performance.now()/1000;
    if(ac){
      try{
        for(let i=1;i<=3;i++)cue(ac,start-i,'tick');
        if(seq)for(const phase of seq)cue(ac,start+phase.start,phase.tone);
        else cue(ac,start,'double');
        cue(ac,start+limit,'finish');
      }catch{reset();return error('This device could not schedule the tones. Try manual entry.')}
    }
    active={seq,start,limit,at:0,total:0};
    if(ac)ac.onstatechange=()=>{if(active&&ac.state!=='running')interrupted()};
    if(navigator.wakeLock?.request)navigator.wakeLock.request('screen').then(s=>{
      if(epoch===runEpoch)lock=s;
      else s.release().catch(()=>{});
    }).catch(()=>{});
    paint(`<div class="mf-back"><span class="eyebrow">${teacher?'Class session':'PE · Fitness'}</span><span class="note">Keep this screen open</span></div>
      <div class="stack"><div class="mf-deck stack mf-run"><h2>${t.name}</h2>
        <span id="mf-phase" class="eyebrow" aria-live="polite"></span><div class="metric" id="mf-value"></div>
        <p class="mf-read" id="mf-status"></p><progress max="1" value="0" aria-label="Current interval"></progress>
        <div class="mf-marker" id="mf-marker"></div></div>
        ${teacher&&ctx.onFinish&&(seq||t.mode==='watch')?btn('finisher','Record a finisher','btn mf-stop'):''}
        ${btn('stop','Stop test',teacher?'btn alt':'btn mf-stop')}
        <p class="mf-neutral">${seq?'Cues show the scheduled pace. Check the last successful run before recording a score.':'Stop the timer when the attempt ends.'}</p>
      </div>`);
    refresh();
  }
  function elapsed(){
    return (audio?audio.currentTime:performance.now()/1000)-active.start;
  }
  function currentPhase(sec){
    const a=active,seq=a.seq;
    if(!seq)return;
    while(a.at<seq.length&&seq[a.at].end<=sec)a.at++;
    const phase=seq[a.at];
    a.total=phase?phase.done:(test.id==='beep'?247:91);
    return phase;
  }
  function refresh(){
    if(!active)return;
    const sec=elapsed(),t=test,a=active;
    if(sec>=a.limit)return finish(true);
    let title,value,subtitle,position,mark;
    if(sec<0){
      title='Get ready';value=String(Math.min(3,Math.ceil(-sec)));subtitle='Start on the double tone';position=1+sec/3.15;mark='Stand by';
    }else if(a.seq){
      const p=currentPhase(sec);
      const recover=p.phase==='Recover';
      title=t.id==='beep'?'Level '+p.level+' · Shuttle '+p.shuttle+' of '+beepCounts[p.level-1]:'Run '+p.run+' · '+p.phase;
      value=(p.end-sec).toFixed(1)+' s';
      subtitle=recover?'5 m out and back':p.speed.toFixed(1)+' km/h · '+(t.id==='beep'?'Next line':p.phase==='Out'?'To turn line':'To start');
      position=(sec-p.start)/(p.end-p.start);
      mark=(t.id==='beep'?a.total+' shuttles · '+a.total*20+' m':a.total+' runs · '+a.total*40+' m')+' · '+watchTime(sec);
    }else{
      const counting=t.mode==='countdown';
      title=counting?'Remaining':'Elapsed';
      value=counting?watchTime(Math.ceil(a.limit-sec)):watchTime(sec)+'.'+String(Math.floor((sec%1)*100)).padStart(2,'0');
      subtitle=counting?'Finish on the long tone':'Manual stopwatch';
      position=counting?sec/a.limit:(sec%60)/60;
      mark=t.label;
    }
    for(const [key,text] of Object.entries({phase:title,value,status:subtitle,marker:mark})){
      const node=q('#mf-'+key);if(node.textContent!==text)node.textContent=text;
    }
    q('progress').value=position;
    frame=requestAnimationFrame(refresh);
  }
  function interrupted(){
    if(active)setup('Timing was interrupted. Use a fresh attempt or enter an independently measured result.');
    else reset();
  }
  function finish(auto=false){
    if(!active)return;
    const sec=elapsed(),a=active,t=test;
    if(sec<0)return setup('Countdown cancelled. No result was saved.');
    if(a.seq)currentPhase(sec);
    let score=a.seq?a.total*(t.id==='beep'?1:40):t.mode==='watch'?Math.min(t.max,Number(sec.toFixed(2))):undefined;
    const early=t.mode==='countdown'&&sec<a.limit;
    if(auto&&audio){
      // Let the scheduled finish tone ring out. There are no more cues after it.
      const ac=audio;audio=null;ac.onstatechange=null;
      setTimeout(()=>ac.close().catch(()=>{}),850);
    }
    reset();
    if(early)return setup('The timer stopped before the end. No result was saved.');
    if(teacher){
      return paint(back()+`<div class="stack"><h1>Session <span>ended</span></h1>
        <div class="panel stack"><p class="eyebrow">${t.name}</p>
        ${score===undefined?'<h2>Time is up</h2>':'<h2>'+(!score?'No completed runs':labelScore(t,score))+'</h2>'}
        <p class="note">Confirm each student’s own result in the class table. No personal result was saved.</p></div>
        ${btn('classes','Return to class')}${btn('setup','New attempt','btn alt')}</div>`);
    }
    entry(score);
  }
  function entry(score){
    reset();
    if(teacher)return ctx.open('classes');
    const t=test,beep=t.id==='beep',yoyo=t.id==='yoyo';
    const current=valid(t,score)?score:'';
    const initial=sequences.beep[current-1];
    paint(back(t.name,'setup')+`<h1>Check <span>result</span></h1>
      <form class="panel stack" id="mf-form">
        <h2>${t.name}</h2>
        ${beep?`<p class="note">Choose the last shuttle you reached on time. The timer only knows the pace of the tones.</p>
          <div class="mf-pair"><label>Level<select id="mf-level" required>
          ${beepCounts.map((n,i)=>`<option value="${i+1}" ${initial?.level===i+1?'selected':''}>${i+1}</option>`).join('')}</select></label>
          <label>Shuttle<select id="mf-shuttle" required></select></label></div>
          <span id="mf-calc" class="mf-score" aria-live="polite"></span>`:
          `<label>${yoyo?'Completed distance':t.id==='push'?'Complete repetitions':t.id==='run12'?'Total distance':'Your result'} (${t.unit})<input id="mf-result" type="number" min="${t.min}" max="${t.max}" required inputmode="${t.step<1?'decimal':'numeric'}" step="${t.step}" value="${current}"></label>
          ${yoyo?'<p class="note">Check your last complete 40 m run. Exclude recovery distance.</p>':''}`}
        <p class="note">Only keep your personal results on a private device. Use the class session to share a score with your teacher.</p>
        <p id="mf-warning" class="mf-error" role="alert" hidden></p>
        <button type="submit" class="btn">Save my result</button>
        ${btn('setup','Discard','link')}
      </form>`);
    const total=()=>{
      if(!beep)return q('#mf-result').valueAsNumber;
      const level=Number(q('#mf-level').value),s=Number(q('#mf-shuttle').value);
      if(!s||s>beepCounts[level-1])return NaN;
      return beepCounts.slice(0,level-1).reduce((a,b)=>a+b,0)+s;
    };
    if(beep){
      const update=()=>{const n=total();q('#mf-calc').textContent=n?n+' shuttles · '+n*20+' m':'Choose a shuttle'};
      const options=s=>{
        const max=beepCounts[Number(q('#mf-level').value)-1];
        q('#mf-shuttle').innerHTML='<option value="">Select</option>'+Array.from({length:max},(_,i)=>
          `<option value="${i+1}" ${s===i+1?'selected':''}>${i+1}</option>`).join('');
        update();
      };
      options(initial?.shuttle);
      q('#mf-level').onchange=()=>options();
      q('#mf-shuttle').onchange=update;
    }
    q('#mf-form').onsubmit=e=>{
      e.preventDefault();
      const score=total();
      if(!valid(t,score))return error('Check your result and try again.');
      const stored=save(t,score);
      ctx.record({test:t.id,title:t.name,score,unit:t.unit});
      paint(back()+`<div class="stack"><h1>${stored?'Result <span>saved</span>':'Your <span>result</span>'}</h1>
      <div class="panel stack"><p class="eyebrow">${t.name}</p><h2>${labelScore(t,score)}</h2>
      ${beep?'<b>'+score+' shuttles</b>':''}
      <p class="note">${stored?'Saved in your fitness history on this device.':'This browser could not save your fitness history. Keep a copy before leaving.'}</p></div>
      ${btn('classes','Class session')}${btn('results','See results','btn alt')}${btn('library','All fitness tests','link')}</div>`);
    };
  }
  function recordFinisher(){
    if(!teacher||!active||!ctx.onFinish)return;
    const sec=elapsed();
    if(active.seq)currentPhase(sec);
    const score=active.seq?active.total*(test.id==='beep'?1:40):Number(sec.toFixed(2));
    if(!valid(test,score))return ctx.toast('Wait for the first completed run.');
    ctx.onFinish(score);
  }
  function click(e){
    const action=e.target.closest('[data-mf]')?.dataset.mf;
    if(!action)return;
    if(action.startsWith('open-')){
      test=tests.find(t=>t.id===action.slice(5));
      return setup();
    }
    switch(action){
      case 'lab':return ctx.open('practicals');
      case 'library':return library();
      case 'classes':return ctx.open('classes');
      case 'setup':return setup();
      case 'history':return results();
      case 'results':return results(test);
      case 'entry':return entry();
      case 'sound':return prepare(true);
      case 'start':return prepare(false);
      case 'stop':return finish();
      case 'finisher':return recordFinisher();
      case 'clear':
        if(!confirm('Clear all fitness tests from this device’s fitness history? Progress and class records are separate.'))return;
        try{localStorage.removeItem(historyKey);results()}catch{ctx.toast('Unable to clear fitness history.')}
    }
  }
  const hide=()=>{if(document.hidden)interrupted()};
  root.addEventListener('click',click);
  document.addEventListener('visibilitychange',hide);
  window.addEventListener('pagehide',interrupted);
  if(test)setup();else library();
  return ()=>{
    disposed=true;reset();
    root.removeEventListener('click',click);
    document.removeEventListener('visibilitychange',hide);
    window.removeEventListener('pagehide',interrupted);
  };
}
