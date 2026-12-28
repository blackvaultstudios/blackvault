/* Optional real Chromium regression: node tests/browser-multiplayer.cjs
   Requires locally installed playwright + Chromium. No external service. */
const {chromium}=require("playwright"),assert=require("node:assert/strict");
const {createServer}=require("../multiplayer/server"),cases=require("../cases/collection"),q=require("../cases/checkpoints"),lab=require("../cases/forensics"),core=require("../investigation-core"),ar=require("../cases/ar");
(async()=>{
 const server=createServer();await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));const url="http://127.0.0.1:"+server.address().port;
 let browser;try{browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:["--no-sandbox"]})}catch(e){server.close();throw e}
 const errors=[];
 try{
  for(const c of Object.values(cases)){
   const host=await browser.newContext({viewport:{width:1280,height:900}}),guest=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
   const h=await host.newPage(),g=await guest.newPage();for(const p of [h,g])p.on("pageerror",e=>errors.push(e.message));
   await h.goto(url+"/multiplayer.html?lang=en");await h.locator("#create [name=name]").fill("Host");await h.locator("#create select").selectOption(c.id);await h.locator("#create button").click();await h.locator(".mp-code").waitFor();const code=await h.locator(".mp-code").innerText();
   await g.goto(url+"/multiplayer.html?lang=ar&room="+code);await g.locator("#join [name=name]").fill("ضيف");await g.locator("#join button").click();await g.locator(".mp-code").waitFor();
   await h.waitForFunction(()=>document.querySelector(".mp-page").innerText.includes("2/6"));
   assert.equal(await g.evaluate(()=>document.documentElement.dir),"rtl");assert.ok(await g.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   assert.equal(await h.locator("#check input[type=radio]").count(),0);
   await h.locator("#check textarea").fill("unrelated");await h.locator("#check button").click();await h.waitForFunction(()=>document.querySelector("#mp-message").innerText.includes("Incorrect"));
   const brief=q.question(c.id,"brief","ar");await g.locator("#check textarea").fill(brief.options[brief.correct]);await g.locator("#check button").click();await g.locator('button[data-act=nav][data-stage=evidence]').first().waitFor();await g.waitForFunction(()=>!document.querySelector('button[data-stage=evidence]').disabled);
   await h.waitForFunction(()=>!document.querySelector('button[data-stage=evidence]').disabled);await h.locator('nav [data-stage=evidence]').click();
   // Read all evidence through normal UI controls.
   const auth=await h.evaluate(code=>sessionStorage.getItem("blackvault:rooms:v8:"+code),code);
   for(const e of c.evidence){
    const rec=h.locator('details[data-record="'+e.id+'"]');if(!(await rec.evaluate(x=>x.open)))await rec.locator("summary").click();
    if(e.video){const vid=rec.locator("video");await vid.evaluate(v=>v.play());await vid.evaluate(v=>new Promise((resolve,reject)=>{if(v.readyState>=2)return resolve();v.onloadeddata=resolve;v.onerror=reject}));assert.ok(await vid.evaluate(v=>v.duration>0));await vid.evaluate(v=>v.pause())}
    if(e.frames)for(let i=0;i<e.frames.length;i++){await rec.locator('button[data-act=frame][data-index="'+i+'"]').click();await rec.locator('button[data-act=frame][data-index="'+i+'"]').waitFor({state:"detached"})}
    const group=lab.exhibit(c.id,e.id);
    if(group){const response=await fetch(url+"/api/rooms/"+code,{headers:{Authorization:"Bearer "+auth}});const s=(await response.json()).room.state;const number=lab.order(c.id,e.id,s.choiceSeed,core).indexOf(group.correct)+1;await rec.locator('form input').fill(String(number));await rec.locator('form button').click();await rec.locator('form').waitFor({state:"detached"})}
    await rec.locator('button[data-act=collect]').click();await rec.locator('button[data-act=collect]').waitFor({state:"detached"});
   }
   const ev=q.question(c.id,"evidence","en");await h.locator("#check textarea").fill(ev.options[ev.correct]);await h.locator("#check [name=advancedAnswer]").fill(require("../cases/advanced").challenge(c.id,"evidence").answer);await h.locator("#check button").click();await h.waitForFunction(()=>!document.querySelector('nav [data-stage=suspects]').disabled);await h.locator('nav [data-stage=suspects]').click();
   for(const s of c.suspects){const rec=h.locator('details[data-record="'+s.id+'"]');await rec.locator("summary").click();for(let i=0;i<s.questions.length;i++){await rec.locator('button[data-act=ask][data-index="'+i+'"]').click();await rec.locator('button[data-act=ask][data-index="'+i+'"]').waitFor({state:"detached"})}}
   const su=q.question(c.id,"suspects","en");await h.locator("#check textarea").fill(su.options[su.correct]);await h.locator("#check [name=advancedAnswer]").fill(require("../cases/advanced").challenge(c.id,"suspects").answer);await h.locator("#check button").click();await h.waitForFunction(()=>!document.querySelector('nav [data-stage=timeline]').disabled);await h.locator('nav [data-stage=timeline]').click();
   for(let i=0;i<c.timeline.length;i++){const id=c.timeline[i].id;for(;;){let order=await h.locator('button[data-act=move][data-delta="-1"]').evaluateAll(xs=>xs.map(x=>x.dataset.id));if(order.indexOf(id)===i)break;const before=order.indexOf(id);await h.locator('button[data-act=move][data-delta="-1"][data-id="'+id+'"]').click();await h.waitForFunction(({id,before})=>[...document.querySelectorAll('button[data-act=move][data-delta="-1"]')].findIndex(x=>x.dataset.id===id)<before,{id,before})}}
   await h.locator("#check button").click();await h.waitForFunction(()=>!document.querySelector('nav [data-stage=board]').disabled);await h.locator('nav [data-stage=board]').click();
   for(let i=0;i<c.links.length;i++){const l=c.links[i];await h.locator("#link [name=a]").fill(c.evidence.find(e=>e.id===l.a).code);await h.locator("#link [name=b]").fill(c.evidence.find(e=>e.id===l.b).code);await h.locator("#link button").click();await h.waitForFunction(n=>document.querySelectorAll('[data-act=unlink]').length===n,i+1)}
   await h.locator("#check button").click();await h.waitForFunction(()=>!document.querySelector('nav [data-stage=accuse]').disabled);await h.locator('nav [data-stage=accuse]').click();await g.reload();await g.locator(".mp-code").waitFor();await g.waitForFunction(()=>document.querySelector('nav [data-stage=accuse]').getAttribute("aria-current")==="page");
   assert.equal(await g.locator("#report").count(),0);
   const loc=ar.localize(c);
   await h.locator("#report [name=suspect]").fill(loc.suspects.find(s=>s.id===c.solution.suspect).name);
   await h.locator("#report [name=motive]").fill(c.answers.motive.find(x=>x[0]===c.solution.motive)[1]);await h.locator("#report [name=method]").fill(loc.answers.method.find(x=>x[0]===c.solution.method)[1]);await h.locator("#report [name=evidence]").fill(c.solution.keyEvidence.slice(0,3).map(id=>c.evidence.find(e=>e.id===id).code).join(", "));
   h.once("dialog",d=>d.accept());await h.locator("#report button").click();await h.getByRole("heading",{name:"98/100"}).waitFor();await g.getByRole("heading",{name:"98/100"}).waitFor();
   console.log("PASS",c.id,"English desktop + Arabic mobile, shared result");
   await guest.close();await host.close();
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
