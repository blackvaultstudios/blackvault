const test=require("node:test"),assert=require("node:assert/strict"),{createServer}=require("../multiplayer/server");
const cases=require("../cases/collection"),ar=require("../cases/ar"),q=require("../cases/checkpoints"),lab=require("../cases/forensics"),core=require("../investigation-core"),written=require("../cases/written-answers"),game=require("../multiplayer/game");
for(const c of Object.values(cases)){
 test(c.id+" written bilingual multiplayer end-to-end",()=>{
  const {room,token}=game.create(c.id,"Host","ABCDEF1234"),guest=game.join(room,"Guest");
  const post=(a,who=guest)=>game.act(room,who,{revision:room.revision,...a});
  assert.throws(()=>post({type:"collect",id:c.evidence[0].id}),/locked/);
  assert.equal(post({type:"check",stage:"brief",answer:"unrelated nonsense"}).outcome,"wrong");
  assert.equal(room.state.checkpoints.length,0);
  const check=(stage,lang="en")=>{const x=q.question(c.id,stage,lang);return post({type:"check",stage,answer:x?.options[x.correct],advancedAnswer:require("../cases/advanced").challenge(c.id,stage,lang)?.answer})};
  assert.equal(check("brief","ar").outcome,"ok");
  for(const e of c.evidence){
   if(e.frames)for(let i=0;i<e.frames.length;i++)post({type:"frame",id:e.id,index:i});
   const g=lab.exhibit(c.id,e.id);
   if(g){const number=lab.order(c.id,e.id,room.state.choiceSeed,core).indexOf(g.correct)+1;post({type:"lab",id:e.id,answer:String(number)});}
   post({type:"collect",id:e.id});
  }
  assert.equal(check("evidence").outcome,"ok");
  for(const s of c.suspects)s.questions.forEach((_,i)=>post({type:"ask",id:s.id,index:i}));
  assert.equal(check("suspects","ar").outcome,"ok");
  for(let i=0;i<c.timeline.length;i++)while(room.state.timeline.indexOf(c.timeline[i].id)>i)post({type:"move",id:c.timeline[i].id,delta:-1});
  assert.equal(check("timeline").outcome,"ok");
  for(const l of c.links)post({type:"link",a:l.a,b:l.b});
  assert.equal(check("board").outcome,"ok");
  const translated=ar.localize(c),r={type:"report",suspect:translated.suspects.find(x=>x.id===c.solution.suspect).name,motive:translated.answers.motive.find(x=>x[0]===c.solution.motive)[1],method:c.answers.method.find(x=>x[0]===c.solution.method)[1],evidence:c.solution.keyEvidence.slice(0,3).map(id=>c.evidence.find(x=>x.id===id).code).join(", ")};
  assert.throws(()=>post(r),/host_only/);
  const result=post(r,token).room;assert.equal(result.report.score,98);assert.equal(result.state.result.solved,true);
  assert.equal(game.view(room,guest).report.score,98);
  assert.ok(!JSON.stringify(result).includes(token));assert.ok(!JSON.stringify(result).includes(guest));
 });
}
test("HTTP room creation, join, read auth, shared chat, stale update and rejoin",async()=>{
 const server=createServer();await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));const base="http://127.0.0.1:"+server.address().port+"/api/rooms";
 async function request(path,body,token){const r=await fetch(base+path,{method:body?"POST":"GET",headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,...await r.json()}}
 try{
  const h=await request("",{caseId:"last-train",name:"Host"});assert.equal(h.status,201);
  const path="/"+h.room.code,g=await request(path+"/join",{name:"Guest"});assert.equal(g.status,200);
  assert.equal((await request(path)).status,401);
  const x=await request(path+"/action",{type:"chat",text:"Compare the records",revision:g.room.revision},g.token);assert.equal(x.status,200);
  const y=await request(path,undefined,h.token);assert.equal(y.room.messages[0].text,"Compare the records");
  assert.equal((await request(path+"/action",{type:"check",stage:"brief",answer:"no",revision:0},h.token)).status,409);
  assert.equal((await request(path,undefined,g.token)).room.players.length,2);
 }finally{server.close()}
});
test("typed responses reject numeric option IDs and unrelated answers",()=>{
 for(const id of Object.keys(cases))for(const stage of ["brief","evidence","suspects"]){assert.equal(written.checkpoint(id,stage,"1"),false);assert.equal(written.checkpoint(id,stage,"unrelated"),false)}
});
test("room sessions and progress survive a local server restart",async()=>{
 const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"blackvault-")),roomFile=path.join(dir,"rooms.json");
 let server;
 const launch=async()=>{server=createServer({roomFile});await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));return "http://127.0.0.1:"+server.address().port+"/api/rooms"};
 const close=()=>new Promise(resolve=>server.close(resolve));
 try{
  let base=await launch();const create=await fetch(base,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({caseId:"last-train",name:"Host"})});const {token,room}=await create.json();
  const answer=q.question("last-train","brief","en");await fetch(base+"/"+room.code+"/action",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({type:"check",stage:"brief",answer:answer.options[answer.correct],revision:room.revision})});
  await close();base=await launch();
  const restored=await fetch(base+"/"+room.code,{headers:{Authorization:"Bearer "+token}});assert.equal(restored.status,200);assert.deepEqual((await restored.json()).room.state.checkpoints,["brief"]);
 }finally{if(server?.listening)await close();fs.rmSync(dir,{recursive:true,force:true})}
});
