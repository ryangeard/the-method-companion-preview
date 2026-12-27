import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const origin='http://localhost:8124';
const host='http://127.0.0.1:8652';
const child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT:'8652',COMPANION_ORIGIN:origin}});
async function doAct(act,s={},x={},status=200){
 const res=await fetch(host+'/trial',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin,...(s.token?{Authorization:'Bearer '+s.token}:{})},body:JSON.stringify({act,code:s.code,...x})});
 const body=await res.json();assert.equal(res.status,status,JSON.stringify(body));return body;
}
try{
 for(let i=0;i<20;i++){if(await fetch(host+'/healthz').catch(()=>false))break;await new Promise(r=>setTimeout(r,60))}
 const t=await doAct('create',{},{size:3,tests:['beep','jump']});
 const a=await doAct('join',{code:t.code}),b=await doAct('join',{code:t.code});
 const val={seat:a.seat,test:'beep',score:31,rev:0};
 await doAct('save',a,{...val,score:1000},400);
 await doAct('save',b,val,403);await doAct('save',a,val);
 const roster=await doAct('read',t);
 assert.equal(roster.people[0].results.beep.score,31);
 assert.equal((await doAct('read',b)).people.length,1);
 assert.equal(JSON.stringify(roster).includes(a.token),false);
 await doAct('verify',a,val,403);
 await doAct('verify',t,val,409);
 const rev=roster.people[0].results.beep.rev;
 await doAct('return',t,{...val,rev});
 const re=await doAct('save',a,{...val,rev:rev+1,score:32});
 const ok=await doAct('verify',t,{...val,rev:re.people[0].results.beep.rev});
 await doAct('save',a,{...val,rev:ok.people[0].results.beep.rev},403);
 await doAct('add',t);await doAct('join',{code:t.code},{},409);
 await doAct('lock',t,{locked:true});await doAct('save',b,{...val,seat:b.seat},403);
 await doAct('end',a,{},403);await doAct('end',t);await doAct('read',a,{},404);
 console.log('PASS anonymous class lifecycle, isolation, limits, revisions, return, verify, lock, erase');
} finally{child.kill()}
