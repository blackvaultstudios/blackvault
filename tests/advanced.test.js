const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const cases=require("../cases/collection"),advanced=require("../cases/advanced"),ar=require("../cases/ar"),core=require("../investigation-core"),q=require("../cases/checkpoints"),game=require("../multiplayer/game"),written=require("../cases/written-answers");
for(const c of Object.values(cases))test(c.id+" expanded expert case and second written answer gate",()=>{
 assert.equal(c.difficulty,"Expert");assert.equal(c.timeline.length,8);assert.ok(c.evidence.length>=10);assert.ok(c.evidence.some(e=>e.video));
 const a=ar.localize(c);assert.equal(a.timeline.length,8);assert.equal(a.evidence.length,c.evidence.length);
 for(const stage of ["evidence","suspects"]){const ch=advanced.challenge(c.id,stage),chAr=advanced.challenge(c.id,stage,"ar");assert.ok(ch.prompt&&chAr.prompt);assert.ok(advanced.verify(c.id,stage,ch.answer));assert.ok(advanced.verify(c.id,stage,ch.answer.replace(/[0-9]/g,n=>"٠١٢٣٤٥٦٧٨٩"[n])));assert.equal(advanced.verify(c.id,stage,"wrong"),false)}
 const {room,token}=game.create(c.id,"Host","ABCDEFGHIJ");room.state.checkpoints=["brief"];room.state.discovered=c.evidence.map(e=>e.id);
 const en=q.question(c.id,"evidence","en");const ans=en.options[en.correct];
 assert.equal(game.act(room,token,{type:"check",stage:"evidence",answer:ans,advancedAnswer:"wrong",revision:room.revision}).outcome,"wrong");
 assert.equal(room.state.checkpoints.length,1);
 assert.equal(game.act(room,token,{type:"check",stage:"evidence",answer:ans,advancedAnswer:advanced.challenge(c.id,"evidence").answer,revision:room.revision}).outcome,"ok");
 assert.equal(room.state.checkpoints.length,2);
 for(const field of ["motive","method"]){assert.ok(written.report(c,field,c.answers[field].find(x=>x[0]===c.solution[field])[1]));assert.ok(written.report(c,field,a.answers[field].find(x=>x[0]===c.solution[field])[1]))}
 for(const e of c.evidence.filter(x=>x.video||x.image))assert.ok(fs.statSync(path.join(__dirname,"..",e.video||e.image)).size>10000);
});
test("old completed scores survive expanded case migration, unfinished cases reopen new evidence",()=>{
 const c=cases["last-train"],s=core.initial(c);s.edition=8;s.discovered=c.evidence.slice(0,7).map(e=>e.id);s.timeline=c.timeline.filter(t=>t.id.startsWith("t")).map(t=>t.id);s.interviews=c.suspects.flatMap(p=>p.questions.slice(0,3).map((_,i)=>p.id+":"+i));s.checkpoints=["brief","evidence","suspects","timeline","board"];
 const unfinished=core.normalize(c,s);assert.deepEqual(unfinished.checkpoints,["brief"]);assert.equal(unfinished.discovered.length,7);assert.equal(unfinished.timeline.length,8);
 s.result={answers:{suspect:c.solution.suspect,motive:c.solution.motive,method:c.solution.method,evidence:c.solution.keyEvidence.slice(0,3)},score:100,parts:{theory:60,discoveries:10,interviews:5,timeline:10,deduction:9,proof:6},correct:{suspect:true,motive:true,method:true},solved:true};
 const closed=core.normalize(c,s);assert.equal(closed.result.score,100);assert.equal(closed.result.historical,true);assert.equal(core.normalize(c,closed).result.score,100);
});
test("HTTP video requests support media byte ranges for all six cases",async()=>{
 const server=require("../multiplayer/server").createServer();await new Promise(r=>server.listen(0,"127.0.0.1",r));const base="http://127.0.0.1:"+server.address().port;
 try{for(const c of Object.values(cases))for(const e of c.evidence.filter(x=>x.video)){
  const r=await fetch(base+"/"+e.video,{headers:{Range:"bytes=0-127"}});assert.equal(r.status,206);assert.equal(r.headers.get("content-type"),"video/mp4");assert.equal((await r.arrayBuffer()).byteLength,128);
 }}finally{server.close()}
});
test("written suspect checker permits a small typo but rejects another suspect",()=>{
 const c=cases["last-train"];assert.ok(written.report(c,"suspect","Soren Voss"));assert.ok(written.report(c,"suspect","Soren Vos"));assert.equal(written.report(c,"suspect","Mira Haddad"),false);
});

test("briefing allows natural bilingual paraphrases without weakening essential concepts",()=>{
 const id="last-train",stage="brief";
 for(const answer of ["Who arranged Adrian Cole’s disappearance and why they wanted him to miss the confidential meeting","Determine who orchestrated the abduction of Adrian Cole and what they were attempting to suppress.","من دبّر اختفاء أدريان كول لإفشال الاجتماع؟"])assert.ok(written.checkpoint(id,stage,answer),answer);
 for(const answer of ["A missing sandwich","Cole disappeared","A meeting was cancelled"])assert.equal(written.checkpoint(id,stage,answer),false,answer);
});
