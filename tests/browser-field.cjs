/* Real Chromium browser regression for V9. Runs against a local free server. */
const {chromium}=require("playwright"),assert=require("node:assert/strict"),cases=require("../cases/collection"),F=require("../field-core"),K=require("../investigation-core"),L=require("../cases/forensics"),A=require("../cases/ar"),{createServer}=require("../multiplayer/server");
(async()=>{
const server=createServer();await new Promise(r=>server.listen(0,"127.0.0.1",r));const url="http://127.0.0.1:"+server.address().port;
let browser;try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",headless:true,args:["--no-sandbox"]});
 const errors=[];const listen=p=>p.on("pageerror",e=>errors.push(e.message));const local=async(p,id)=>p.evaluate(id=>JSON.parse(localStorage.getItem("blackvault:field:1:"+id)),id);
 for(const c of Object.values(cases)){
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const p=await context.newPage();listen(p);
  await p.goto(url+"/field.html?case="+c.id+"&lang=en");await p.getByRole("heading",{name:c.title,exact:true}).waitFor();
  assert.equal(await p.locator(".hotspot").count(),4);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"mobile horizontal overflow "+c.id);
  const term=F.plans[c.id].terminal;
  for(let i=0;i<20;i++){
   let s=await local(p,c.id);if(s.discovered.length===c.evidence.length)break;
   if(F.searchReady(c,s)&&!s.searches.includes(term.target)){
    await p.locator('button[data-view="lab"]').click();await p.locator("#search input").fill("bad query");await p.locator("#search button").click();assert.ok((await p.locator("#field-toast").innerText()).includes("No matching"));
    await p.locator("#search input").fill(term.answers[0]);await p.locator("#search button").click();await p.waitForFunction(({id,target})=>JSON.parse(localStorage.getItem("blackvault:field:1:"+id)).searches.includes(target),{id:c.id,target:term.target});s=await local(p,c.id);
   }
   const e=c.evidence.find(e=>!s.discovered.includes(e.id)&&F.available(c,s,e.id));assert.ok(e,c.id+" lead stuck");
   await p.locator('button[data-view="scene"]').click();await p.locator('.record[data-id="'+e.id+'"]').click();
   if(e.frames){
    if(e.video){await p.locator('button[data-act="replay"]').click();await p.waitForFunction(()=>document.querySelector("video")?.currentTime>.05);assert.ok(await p.locator("video").evaluate(v=>!v.error&&v.duration>0))}
    for(let n=0;n<e.frames.length;n++){await p.locator('button[data-act="frame-select"][data-index="'+n+'"]').click();await p.locator('button[data-act="frame"]').click()}
   }
   const g=L.exhibit(c.id,e.id);if(g){const answer=L.order(c.id,e.id,s.seed,K).indexOf(g.correct)+1;await p.locator("#lab input").fill(String(answer));await p.locator("#lab button").click();}
   await p.locator('button[data-act="collect"]').click();await p.waitForFunction(({id,eid})=>JSON.parse(localStorage.getItem("blackvault:field:1:"+id)).discovered.includes(eid),{id:c.id,eid:e.id});
  }
  assert.equal((await local(p,c.id)).discovered.length,c.evidence.length);
  for(const x of F.plans[c.id].clashes){await p.locator('button[data-view="suspects"]').click();await p.locator('button[data-act="suspect"][data-id="'+x.suspect+'"]').click();await p.locator('button[data-act="ask"][data-index="'+x.question+'"]').click();await p.locator("#confront input").fill(c.evidence.find(e=>e.id===x.evidence).code);await p.locator("#confront button").click();await p.locator(".challenge").waitFor();}
  await p.locator('button[data-view="board"]').click();for(const l of c.links.slice(0,2)){await p.locator('#link [name="a"]').fill(c.evidence.find(e=>e.id===l.a).code);await p.locator('#link [name="b"]').fill(c.evidence.find(e=>e.id===l.b).code);await p.locator("#link button").click();}
  await p.locator("#field-notes").fill("QA note");await p.locator(".language-switch").click();await p.waitForFunction(()=>document.documentElement.dir==="rtl");assert.equal((await local(p,c.id)).discovered.length,c.evidence.length);assert.equal(await p.locator("#field-notes").inputValue(),"QA note");assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"Arabic mobile overflow "+c.id);
  await p.locator('button[data-view="report"]').click();const d=A.localize(c);
  await p.locator('#report [name="suspect"]').fill(d.suspects.find(x=>x.id===c.solution.suspect).name);await p.locator('#report [name="motive"]').fill(d.answers.motive.find(x=>x[0]===c.solution.motive)[1]);await p.locator('#report [name="method"]').fill(c.answers.method.find(x=>x[0]===c.solution.method)[1]);await p.locator('#report [name="evidence"]').fill(c.solution.keyEvidence.slice(0,3).map(id=>c.evidence.find(e=>e.id===id).code).join(","));
  p.once("dialog",d=>d.accept());await p.locator("#report button").click();await p.getByText("100/100",{exact:true}).waitFor();await p.reload();await p.getByText("100/100",{exact:true}).waitFor();console.log("PASS full mobile case EN→AR:",c.id);await context.close();
 }
 const hctx=await browser.newContext({viewport:{width:1280,height:900}}),gctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),ictx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const h=await hctx.newPage(),g=await gctx.newPage(),i=await ictx.newPage();[h,g,i].forEach(listen);
 await h.goto(url+"/field.html?lang=en");await h.locator("#create [name=name]").fill("Host");await h.locator("#create select").selectOption("last-train");await h.locator("#create button").click();await h.locator(".room-code").waitFor();const code=await h.locator(".room-code").innerText();
 for(const [p,name,lang] of [[g,"Analyst","ar"],[i,"Interrogator","en"]]){await p.goto(url+"/field.html?lang="+lang+"&room="+code);await p.locator("#join [name=name]").fill(name);await p.locator("#join button").click();await p.locator(".room-code").waitFor()}
 await h.waitForFunction(()=>document.body.innerText.includes("3/6 detectives"));assert.equal(await h.locator('.record[data-id="message"]').isEnabled(),false);assert.equal(await g.locator('.record[data-id="ticket"]').isEnabled(),false);
 await g.locator('.record[data-id="message"]').click();await g.locator('button[data-act="collect"]').click();await h.waitForFunction(()=>document.querySelector('.record[data-id="message"].filed')!==null);
 await i.locator('button[data-view="suspects"]').click();await i.locator('button[data-id="voss"][data-act="suspect"]').click();await i.locator('button[data-act="ask"][data-index="0"]').click();await i.locator(".reply").waitFor();
 await h.locator('button[data-view="suspects"]').click();await h.locator('button[data-id="voss"][data-act="suspect"]').click();await h.locator(".reply").waitFor();assert.equal(await h.locator('button[data-act="ask"][data-index="1"]').isEnabled(),false);
 await g.locator("#chat input").fill("QA bilingual multiplayer");await g.locator("#chat button").click();await h.getByText("QA bilingual multiplayer",{exact:true}).waitFor();
 await g.reload();await g.getByText("Analyst",{exact:false}).first().waitFor();await g.waitForFunction(()=>document.querySelector('.record[data-id="message"].filed')!==null);assert.ok(await g.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 console.log("PASS three live browser detectives: roles, chat, shared dossier, refresh");assert.deepEqual(errors,[]);
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
