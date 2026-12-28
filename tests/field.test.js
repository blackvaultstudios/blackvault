const test=require("node:test"),assert=require("node:assert/strict"),cases=require("../cases/collection"),F=require("../field-core"),K=require("../investigation-core"),L=require("../cases/forensics"),A=require("../cases/ar"),game=require("../multiplayer/game");
function collect(c,s,id,ctx){const e=c.evidence.find(e=>e.id===id),g=L.exhibit(c.id,id);if(e.frames)for(let i=0;i<e.frames.length;i++)F.act(c,s,{type:"frame",id,index:i},ctx);if(g)assert.equal(F.act(c,s,{type:"lab",id,answer:String(L.order(c.id,id,s.seed,K).indexOf(g.correct)+1)},ctx),"ok");return F.act(c,s,{type:"collect",id},ctx)}
for(const c of Object.values(cases))test(c.id+" open investigation lead chain, challenges, saved state and scoring",()=>{
 const s=F.initial(c),p=F.plans[c.id];assert.equal(c.evidence.filter(e=>F.available(c,s,e.id)).length,4);assert.equal(Object.keys(p.leads).length,c.evidence.length-4);
 assert.throws(()=>collect(c,s,Object.keys(p.leads)[0]),/locked/);
 let loops=0;while(s.discovered.length<c.evidence.length&&loops++<20){if(F.searchReady(c,s)&&!s.searches.includes(p.terminal.target)){assert.equal(F.act(c,s,{type:"search",query:"incorrect value"}),"wrong");assert.equal(F.act(c,s,{type:"search",query:p.terminal.answers[0]}),"ok")}const next=c.evidence.find(e=>!s.discovered.includes(e.id)&&F.available(c,s,e.id));assert.ok(next,"no dead-end "+c.id);collect(c,s,next.id)}
 assert.equal(s.discovered.length,c.evidence.length);
 for(const x of p.clashes){const suspect=c.suspects.find(s=>s.id===x.suspect);assert.ok(suspect.questions[x.question]);F.act(c,s,{type:"ask",id:x.suspect,index:x.question});assert.equal(F.act(c,s,{type:"confront",id:x.suspect,evidence:x.evidence}),"ok");assert.ok(x.reply.en&&x.reply.ar);}
 assert.equal(s.confronted.length,2);for(const l of c.links.slice(0,2))F.act(c,s,{type:"link",a:l.a,b:l.b});
 const saved=F.normalize(c,JSON.parse(JSON.stringify(s)));assert.deepEqual(saved,s);
 const loc=A.localize(c);
 assert.equal(F.act(c,s,{type:"report",suspect:loc.suspects.find(x=>x.id===c.solution.suspect).name,motive:c.answers.motive.find(x=>x[0]===c.solution.motive)[1],method:loc.answers.method.find(x=>x[0]===c.solution.method)[1],evidence:c.solution.keyEvidence.slice(0,3).map(id=>c.evidence.find(e=>e.id===id).code).join(",")}),"ok");
 assert.equal(s.result.score,100);assert.equal(s.result.rank,"master");assert.throws(()=>F.act(c,s,{type:"pin",id:c.evidence[0].id}),/closed/);
});
test("independent team roles, shared evidence and classic rooms protected",()=>{
 const c=cases["last-train"],{room,token}=game.create(c.id,"Host","AABBCCDDEE","field");
 assert.throws(()=>game.join(room,"Classic"),/mode/);
 const guest=game.join(room,"Analyst","field"),third=game.join(room,"Interrogator","field");
 assert.deepEqual(game.view(room,token).players.map(p=>p.role),["field","analyst","interviewer"]);
 assert.throws(()=>game.act(room,token,{type:"field:collect",id:"message"}),/specialist/);
 assert.throws(()=>game.act(room,guest,{type:"field:collect",id:"ticket"}),/specialist/);
 game.act(room,guest,{type:"field:collect",id:"message"});assert.ok(game.view(room,token).field.discovered.includes("message"));
 assert.throws(()=>game.act(room,guest,{type:"field:ask",id:"voss",index:0}),/specialist/);
 game.act(room,third,{type:"field:ask",id:"voss",index:0});assert.ok(game.view(room,guest).field.asked.includes("voss:0"));
 assert.equal(game.act(room,third,{type:"field:confront",id:"voss",evidence:"message"}).outcome,"wrong");
 game.act(room,guest,{type:"leave"});assert.equal(game.act(room,token,{type:"field:frame",id:"camera",index:0}).outcome,"ok");
 assert.throws(()=>game.act(room,third,{type:"field:report",revision:room.revision}),/host_only/);
});
test("field mode is served locally with scripts and portrait sheet",async()=>{
 const server=require("../multiplayer/server").createServer();await new Promise(r=>server.listen(0,"127.0.0.1",r));const u="http://127.0.0.1:"+server.address().port;
 try{for(const page of ["field.html","field-core.js","field-client.js","field.css","cases/field-data.js","assets/field-suspects.webp"]){const r=await fetch(u+"/"+page);assert.equal(r.status,200,page);assert.ok((await r.arrayBuffer()).byteLength>100,page)}
 const response=await fetch(u+"/api/rooms",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({caseId:"room-17",name:"QA",mode:"field"})});assert.equal(response.status,201);const {room}=await response.json();assert.equal(room.mode,"field");
 }finally{server.close()}
});
