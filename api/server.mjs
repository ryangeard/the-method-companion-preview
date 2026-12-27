// Class trials only. No names, accounts, contact details, files or free text.
// A single process is intentional. Redeploy/restart drops every trial.
import {createServer} from 'node:http';
import {randomBytes,randomInt} from 'node:crypto';
const origin = process.env.COMPANION_ORIGIN || 'https://the-method-companion-preview.onrender.com';
const tokens = () => randomBytes(24).toString('base64url');
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const makeCode = () => Array.from({length:7},()=>alphabet[randomInt(alphabet.length)]).join('');
const sessions=new Map(), counts=new Map();
const allowed = new Set('beep yoyo run12 sprint agility jump vertical push reach plank grip'.split(' '));
const age=2*60*60*1000;
const purge=()=>{for(const [k,s] of sessions)if(s.until<=Date.now())sessions.delete(k)};
setInterval(()=>{counts.clear();purge()},60000).unref();
function check(condition,msg='Check your entry.',status=400){
  if(!condition)throw Object.assign(new Error(msg),{status});
}
function limit(req,act){
  const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',').at(-1).trim();
  const key=ip+(act==='create'?'create':act==='join'?'join':'live');
  const n=(counts.get(key)||0)+1;
  check(n<=(act==='create'?20:act==='join'?180:4000)&&counts.size<25000,'Please try again in a minute.',429);
  counts.set(key,n);
}
function dispatch(req,b){
  const {act,code,tests,size,seat,test,score,rev}=b;
  limit(req,act);
  const secret=(req.headers.authorization||'').replace(/^Bearer /,'');
  if(act==='create'){
    purge();
    check(sessions.size<250,'The preview is busy. Try again shortly.',503);
    check(Array.isArray(tests)&&tests.length>0&&tests.length<=6&&tests.every(t=>allowed.has(t))&&new Set(tests).size===tests.length);
    check(Number.isInteger(size)&&size>=1&&size<=60);
    let code=makeCode();while(sessions.has(code))code=makeCode();
    const teacher=tokens(),until=Date.now()+age;
    sessions.set(code,{tests,size,teacher,until,people:[],locked:false,version:0});
    return {token:teacher,code,until,role:'teacher'};
  }
  const s=sessions.get(code);
  check(s&&s.until>Date.now(),'This session is unavailable. Check the code or ask for a new session.',404);
  const teacher=secret===s.teacher;
  const who=s.people.find(p=>p.secret===secret);
  if(act==='join'||act==='add'){
    check(act==='join'||teacher,'Teacher only.',403);
    check(!s.locked,'This session is closed for entries.',409);
    check(s.people.length<s.size,'This session is full.',409);
    const p={id:s.people.length+1,secret:tokens(),manual:teacher,results:{}};
    s.people.push(p);s.version++;
    return teacher?{seat:p.id}:{token:p.secret,code,seat:p.id,role:'student',until:s.until};
  }
  check(teacher||who,'Rejoin this session.',403);
  if(act==='end'){
    check(teacher,'Teacher only.',403);sessions.delete(code);return {ended:true};
  }else if(act==='lock'){
    check(teacher&&typeof b.locked==='boolean','Teacher only.',403);
    s.locked=b.locked;s.version++;
  }else if(['save','verify','return','remove'].includes(act)){
    check(teacher||(act==='save'&&!s.locked&&seat===who.id),'Entries are closed or you do not have access.',403);
    const person=s.people.find(p=>p.id===seat);
    check(person&&s.tests.includes(test));
    const row=person.results[test];
    check((row?.rev||0)===rev,'This result changed. Refresh and review it first.',409);
    check(teacher||row?.state!=='verified','The teacher has verified this result.',403);
    if(act==='save'){
      check(typeof score==='number'&&Number.isFinite(score)&&score>=0&&score<=50000&&Math.abs(score*1000-Math.round(score*1000))<1e-6);
      if(test==='beep')check(Number.isInteger(score)&&score>=1&&score<=247);
      if(test==='yoyo')check(score>=40&&score<=3640&&score%40===0);
      if(test==='push')check(Number.isInteger(score));
      person.results[test]={score,state:teacher?'verified':'pending',rev:++s.version};
    }else{
      check(row);
      if(act==='remove'){delete person.results[test];s.version++}
      else{row.state=act==='verify'?'verified':'returned';row.rev=++s.version}
    }
  }else check(act==='read');
  const rows=teacher?s.people:[who];
  return {tests:s.tests,until:s.until,locked:s.locked,version:s.version,size:s.size,
    people:rows.map(({id,results,manual})=>({id,results,manual}))};
}
const server=createServer(async(req,res)=>{
  const send=(data,code=200)=>{res.writeHead(code);res.end(JSON.stringify(data))};
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Type','application/json');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  if(req.url==='/healthz'&&req.method==='GET')return send({ready:true});
  if(req.headers.origin!==origin)return send({error:'Use the companion app.'},403);
  res.setHeader('Access-Control-Allow-Origin',origin);
  res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');
  res.setHeader('Access-Control-Max-Age','600');
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
  try{
    check(req.url==='/trial'&&req.method==='POST'&&req.headers['content-type']==='application/json');
    let raw='';req.setEncoding('utf8');
    for await(const part of req){raw+=part;check(raw.length<1024)}
    const input=JSON.parse(raw);
    check(input&&typeof input==='object');
    send(dispatch(req,input));
  }catch(e){send({error:e.status?e.message:'Invalid request.'},e.status||400)}
});
server.requestTimeout=10000;
server.listen(Number(process.env.PORT)||8787,'0.0.0.0');
