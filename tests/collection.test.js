const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const cases=require("../cases/collection");
const core=require("../investigation-core");
const root=path.join(__dirname,"..");
const file=name=>fs.readFileSync(path.join(root,name),"utf8");
const html=file("index.html"), ui=file("investigation.js");
function complete(c){
  const s=core.initial(c);
  s.discovered=c.evidence.map(e=>e.id);
  s.interviews=c.suspects.flatMap(x=>x.questions.map((_,i)=>x.id+":"+i));
  s.timeline=c.timeline.map(e=>e.id);
  s.connections=c.links.map(l=>core.pair(l.a,l.b));
  return s;
}
function answers(c){return {...c.solution,evidence:c.solution.keyEvidence.slice(0,3)}}
test("archive exposes six distinct playable cases with category artwork",()=>{
  assert.equal(Object.keys(cases).length,6);
  assert.equal(new Set(Object.values(cases).map(c=>c.number)).size,6);
  assert.equal(new Set(Object.values(cases).map(c=>c.category)).size,6);
  for(const c of Object.values(cases)){
    assert.match(html,new RegExp('data-case="'+c.id+'"'));
    assert.ok(fs.statSync(path.join(root,"assets",c.art+".webp")).size>1000);
  }
});
for(const c of Object.values(cases)){
  test(c.title+": references, scoring, and saved progress",()=>{
    const ids=c.evidence.map(e=>e.id), known=new Set(ids);
    assert.equal(ids.length,known.size);assert.ok(ids.length>=7);
    assert.equal(new Set(c.suspects.map(s=>s.id)).size,c.suspects.length);
    assert.ok(c.timeline.every(t=>known.has(t.evidence)));
    assert.deepEqual([...c.timelineStart].sort(),c.timeline.map(t=>t.id).sort());
    assert.deepEqual(c.timeline.map(t=>t.time),[...c.timeline.map(t=>t.time)].sort());
    assert.ok(c.links.every(l=>known.has(l.a)&&known.has(l.b)&&l.a!==l.b));
    assert.equal(new Set(c.links.map(l=>core.pair(l.a,l.b))).size,c.links.length);
    assert.ok(c.solution.keyEvidence.every(id=>known.has(id)));
    assert.ok(c.suspects.some(s=>s.id===c.solution.suspect));
    assert.ok(c.answers.motive.some(a=>a[0]===c.solution.motive));
    assert.ok(c.answers.method.some(a=>a[0]===c.solution.method));
    const s=complete(c),a=answers(c);
    s.result=core.grade(c,s,a);assert.equal(s.result.score,100);assert.equal(s.result.solved,true);
    const wrong=core.grade(c,s,{...a,suspect:c.suspects.find(x=>x.id!==a.suspect).id});
    assert.equal(wrong.score,80);assert.equal(wrong.solved,false);
    assert.deepEqual(core.normalize(c,JSON.parse(JSON.stringify(s))).result,s.result);
    for(const e of c.evidence.filter(e=>e.video))assert.ok(fs.statSync(path.join(root,e.video)).size>10000);
  });
}
// Exercise real UI event handlers in a lightweight DOM double. This is not a visual browser run.
function mockRun(c,store){
  const elements=new Map();
  const element=id=>{if(!elements.has(id))elements.set(id,{id,textContent:"",innerHTML:"",value:"",style:{},handlers:{},classList:{add(){},remove(){},toggle(){}},addEventListener(type,fn){this.handlers[type]=fn},setAttribute(){},focus(){},scrollIntoView(){},querySelectorAll(){return []},showModal(){this.open=true},close(){this.open=false}});return elements.get(id)};
  let f;
  const win={BlackvaultCases:cases,BlackvaultCore:core,scrollTo(){}};
  const ctx={window:win,document:{getElementById:element,querySelectorAll(){return[]}},location:{search:"?case="+c.id,replace(){throw Error("Unexpected redirect")}},URLSearchParams,innerWidth:1200,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},setTimeout(){},clearTimeout(){},FormData:class{constructor(){this.v=f}get(k){return this.v[k]}getAll(k){return this.v[k]}}};
  vm.runInNewContext(ui,ctx);
  const click=(action,dataset={})=>element("investigationPanel").handlers.click({target:{closest(){return {dataset:{action,...dataset}}}}});
  const nav=view=>element("workspaceNav").handlers.click({target:{closest(){return {dataset:{view}}}}});
  const submit=id=>element("investigationPanel").handlers.submit({target:{id},preventDefault(){}});
  const state=()=>JSON.parse(store.get("blackvault:"+c.number+":v1"));
  return {element,click,nav,submit,state,setAnswers:a=>f=a};
}
test("all six case routes run through interactive handlers and keep independent results",()=>{
  const store=new Map();
  for(const c of Object.values(cases)){
    const w=mockRun(c,store);
    assert.match(w.element("caseHeaderTitle").textContent,new RegExp(c.title.toUpperCase()));
    assert.match(w.element("investigationPanel").innerHTML,/Incident report/);
    assert.match(w.element("investigationPanel").innerHTML,/How to solve this case/);
    w.nav("evidence");
    assert.match(w.element("investigationPanel").innerHTML,/Next: interview suspects/);
    for(const e of c.evidence){
      w.click("inspect",{id:e.id});
      if(e.video)assert.match(w.element("investigationPanel").innerHTML,/<video/);
      if(e.frames)for(let i=1;i<e.frames.length;i++)w.click("frame",{delta:"1"});
      w.click("collect",{id:e.id});w.click("close-evidence");
    }
    assert.equal(w.state().discovered.length,c.evidence.length);
    w.nav("suspects");
    for(const s of c.suspects){
      w.click("suspect",{id:s.id});
      s.questions.forEach((_,q)=>w.click("ask",{id:s.id,question:String(q)}));
      w.click("close-suspect");
    }
    w.nav("timeline");
    assert.match(w.element("investigationPanel").innerHTML,/Next: connect clues/);
    for(let i=0;i<c.timeline.length;i++){
      let j=w.state().timeline.indexOf(c.timeline[i].id);
      while(j>i){w.click("move",{index:String(j),delta:"-1"});j--}
    }
    w.nav("board");
    assert.match(w.element("investigationPanel").innerHTML,/Next: submit your answer/);
    for(const l of c.links){w.element("linkA").value=l.a;w.element("linkB").value=l.b;w.submit("boardForm")}
    w.element("notes").value=c.title+" evidence verified";
    w.element("notes").handlers.input();
    w.nav("accuse");w.setAnswers(answers(c));w.submit("accusationForm");
    assert.equal(w.element("confirmDialog").open,true);
    w.element("acceptConfirm").handlers.click();
    assert.equal(w.state().result.score,100);
    const reloaded=mockRun(c,store);assert.equal(reloaded.state().result.score,100);
    assert.equal(reloaded.element("notes").value,c.title+" evidence verified");
    assert.match(reloaded.element("investigationPanel").innerHTML,/Case solved/);
  }
  assert.equal(store.size,6);
  const w=mockRun(cases["last-train"],store);w.element("resetCase").handlers.click();w.element("acceptConfirm").handlers.click();
  assert.equal(w.state().result,null);assert.equal(JSON.parse(store.get("blackvault:002:v1")).result.score,100);
});
