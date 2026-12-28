"use strict";
const cases=require("../cases/collection"),core=require("../investigation-core"),lab=require("../cases/forensics"),written=require("../cases/written-answers");
const advanced=require("../cases/advanced"),field=require("../field-core");
const crypto=require("node:crypto");
const stages=core.checkpointStages;
const key=()=>crypto.randomBytes(32).toString("hex");
const cleanName=s=>String(s??"").trim().slice(0,40);
function fault(code){throw Object.assign(new Error(code),{code})}
function create(caseId,name,code,mode="classic"){
 if(!Object.hasOwn(cases,caseId)||!cleanName(name))fault("invalid");
 const player={id:crypto.randomUUID(),name:cleanName(name),token:key(),...(mode==="field"?{role:"field"}:{})};
 return {room:{code,caseId,host:player.id,players:[player],state:core.initial(cases[caseId]),revision:0,attempts:0,updated:Date.now(),messages:[],report:null,...(mode==="field"?{mode:"field",field:field.initial(cases[caseId])}:{})},token:player.token};
}
function join(room,name,mode="classic"){
 if((room.mode||"classic")!==mode)fault("mode");
 if(room.state.result||room.field?.result||room.players.length===0)fault("closed");
 if(room.players.length>=6)fault("full");
 if(!cleanName(name))fault("invalid");
 const player={id:crypto.randomUUID(),name:cleanName(name),token:key(),...(room.mode==="field"?{role:field.roleFor(room.players)}:{})};
 room.players.push(player);room.revision++;room.updated=Date.now();return player.token;
}
function migrate(room){
 const c=cases[room.caseId];if(c&&!room.state.result&&room.state.edition!==c.edition){room.state=core.normalize(c,room.state);room.revision++}
 return room;
}
function member(room,token){const p=room.players.find(p=>p.token===token);if(!p)fault("unauthorized");return p}
function view(room,token){
 const p=member(room,token);
 return {code:room.code,caseId:room.caseId,self:p.id,host:room.host,players:room.players.map(({id,name,role})=>({id,name,...(role?{role}:{})})),...(room.mode==="field"?{mode:"field",field:room.field}:{}),state:room.state,revision:room.revision,attempts:room.attempts,messages:room.messages,report:room.report};
}
function act(room,token,a){
 const player=member(room,token);
 if(!a||typeof a.type!=="string")fault("invalid");
 const s=room.state,c=cases[room.caseId];
 const known=id=>c.evidence.find(e=>e.id===id);
 const requireStage=stage=>{if(!core.canOpen(s,stage))fault("locked")};
 const add=(list,v)=>{if(!list.includes(v))list.push(v)};
 let outcome="ok";
 if(a.type==="leave"){
  room.players=room.players.filter(p=>p.id!==player.id);
  if(room.host===player.id)room.host=room.players[0]?.id||null;
  room.revision++;room.updated=Date.now();return {outcome:"left"};
 }else if(a.type==="chat"){
  const text=String(a.text??"").trim();if(!text||text.length>500)fault("invalid");
  room.messages.push({id:crypto.randomUUID(),name:player.name,text});room.messages=room.messages.slice(-100);
 }else if(room.mode==="field"){
  if(!a.type.startsWith("field:"))fault("invalid");
  if(a.type==="field:report"&&a.revision!==room.revision)fault("stale");
  outcome=field.act(c,room.field,{...a,type:a.type.slice(6)},{players:room.players,self:player.id,host:room.host});
 }else{
  if(s.result)fault("closed");
  // Idempotent discoveries can merge; ordering/verification and reports require the latest state.
  if(["move","link","unlink","check","report"].includes(a.type)&&a.revision!==room.revision)fault("stale");
  switch(a.type){
  case "frame": {
   requireStage("evidence");const e=known(a.id);
   if(!e?.frames||!Number.isInteger(a.index)||a.index<0||a.index>=e.frames.length)fault("invalid");
   add(s.cameraFrames[e.id]??=[],a.index);break;
  }
  case "lab": {
   requireStage("evidence");const g=lab.exhibit(c.id,a.id);
   if(!known(a.id)||!g)fault("invalid");
   const order=lab.order(c.id,a.id,s.choiceSeed,core);
   const number=Number(String(a.answer).trim().replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)));
   if(!Number.isInteger(number)||!lab.verify(s,c.id,a.id,order[number-1])){room.attempts++;outcome="wrong"}break;
  }
  case "collect": {
   requireStage("evidence");const e=known(a.id);if(!e)fault("invalid");
   if(e.frames&&(s.cameraFrames[e.id]?.length||0)!==e.frames.length)fault("incomplete");
   if(lab.exhibit(c.id,e.id)&&!s.forensics.includes(e.id))fault("incomplete");
   add(s.discovered,e.id);break;
  }
  case "ask":{
   requireStage("suspects");const suspect=c.suspects.find(x=>x.id===a.id);
   if(!suspect||!Number.isInteger(a.index)||!suspect.questions[a.index])fault("invalid");
   add(s.interviews,a.id+":"+a.index);break;
  }
  case "move":{
   requireStage("timeline");const i=s.timeline.indexOf(a.id),j=i+a.delta;
   if(i<0||![-1,1].includes(a.delta)||j<0||j>=s.timeline.length)fault("invalid");
   [s.timeline[i],s.timeline[j]]=[s.timeline[j],s.timeline[i]];core.invalidateFrom(s,"timeline");break;
  }
  case "link":{
   requireStage("board");if(a.a===a.b||!s.discovered.includes(a.a)||!s.discovered.includes(a.b))fault("invalid");
   add(s.connections,core.pair(a.a,a.b));core.invalidateFrom(s,"board");break;
  }
  case "unlink":{
   requireStage("board");s.connections=s.connections.filter(p=>p!==a.pair);core.invalidateFrom(s,"board");break;
  }
  case "check":{
   const stage=a.stage;if(!stages.includes(stage)||!core.canOpen(s,stage))fault("locked");
   if(s.checkpoints.includes(stage))break;
   if(!core.stageReady(c,s,stage))fault("incomplete");
   const answer=written.checkpoint(c.id,stage,a.answer)&&advanced.verify(c.id,stage,a.advancedAnswer)?0:-1;
   const result=core.verifyCheckpoint(c,s,stage,answer,0);
   if(!result.ok){room.attempts++;outcome="wrong"}break;
  }
  case "report":{
   requireStage("accuse");if(player.id!==room.host)fault("host_only");
   if(!["suspect","motive","method","evidence"].every(k=>typeof a[k]==="string"&&a[k].trim()&&a[k].length<=1000))fault("invalid");
   const evidence=written.evidenceIds(c,a.evidence);
   if(!evidence||!evidence.every(id=>s.discovered.includes(id)))fault("proof");
   const correct=Object.fromEntries(["suspect","motive","method"].map(k=>[k,written.report(c,k,a[k])]));
   const proof=evidence.filter(x=>c.solution.keyEvidence.includes(x)).length;
   const score=(correct.suspect?25:0)+(correct.motive?10:0)+(correct.method?10:0)+Math.round(20*proof/3)+15+10+Math.max(0,10-2*room.attempts);
   room.report={score,correct,proof,rank:score>=90?"master":score>=75?"senior":score>=60?"detective":"rookie"};
   s.result={solved:Object.values(correct).every(Boolean),score};break;
  }
  default:fault("invalid");
  }
 }
 room.revision++;room.updated=Date.now();
 return {outcome,room:view(room,token)};
}
module.exports={create,join,view,act,migrate};
