const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const cases=require("../cases/collection");
const core=require("../investigation-core");
const checkpoints=require("../cases/checkpoints");
const lab=require("../cases/forensics");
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
function mockRun(c,store,lang="en"){
  const elements=new Map();
  const element=id=>{if(!elements.has(id))elements.set(id,{id,textContent:"",innerHTML:"",value:"",style:{},handlers:{},classList:{add(){},remove(){},toggle(){}},addEventListener(type,fn){this.handlers[type]=fn},setAttribute(){},focus(){},scrollIntoView(){},querySelectorAll(){return []},showModal(){this.open=true},close(){this.open=false}});return elements.get(id)};
  let f;
  const locale=require("../i18n").create(lang);
  locale.url=x=>x; locale.localizeCase=c=>lang==="ar"?require("../cases/ar").localize(c):c;
  const win={BlackvaultCases:cases,BlackvaultCore:core,BlackvaultI18n:locale,BlackvaultCheckpoints:checkpoints,BlackvaultForensics:lab,BlackvaultWritten:require("../cases/written-answers"),BlackvaultAdvanced:require("../cases/advanced"),scrollTo(){}};
  const ctx={window:win,document:{getElementById:element,querySelectorAll(){return[]}},location:{search:"?case="+c.id,replace(){throw Error("Unexpected redirect")}},URLSearchParams,innerWidth:1200,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},setTimeout(){},clearTimeout(){},FormData:class{constructor(){this.v=f}get(k){return this.v[k]}getAll(k){return this.v[k]}}};
  vm.runInNewContext(ui,ctx);
  let activeRecord;const click=(action,dataset={})=>{if(action==="inspect")activeRecord=dataset.id;return element("investigationPanel").handlers.click({target:{closest(){return {dataset:{action,...dataset}}}}})};
  const nav=view=>element("workspaceNav").handlers.click({target:{closest(){return {dataset:{view}}}}});
  const submit=id=>element("investigationPanel").handlers.submit({target:{id},preventDefault(){}});
  const state=()=>JSON.parse(store.get("blackvault:"+c.number+":v1"));
  const check=(stage,wrong=false)=>{const q=checkpoints.question(c.id,stage,lang);f={checkpointAnswer:q?(wrong?q.options[(q.correct+1)%q.options.length]:q.options[q.correct]):null,advancedAnswer:require("../cases/advanced").challenge(c.id,stage,lang)?.answer};submit("checkpointForm")};
  return {element,click,nav,submit,state,check,setAnswers:a=>{
    if(a.labAnswer!==undefined){f={labAnswer:String(lab.order(c.id,activeRecord,state().choiceSeed,core).indexOf(a.labAnswer)+1)}}
    else if(a.suspect){const d=lang==="ar"?require("../cases/ar").localize(c):c;f={suspect:d.suspects.find(x=>x.id===a.suspect).name,motive:d.answers.motive.find(x=>x[0]===a.motive)[1],method:d.answers.method.find(x=>x[0]===a.method)[1],evidence:a.evidence.map(id=>c.evidence.find(e=>e.id===id).code).join(", ")}}
    else f=a
  }};
}
test("all six case routes run through interactive handlers and keep independent results",()=>{
  const store=new Map();
  for(const c of Object.values(cases)){
    const w=mockRun(c,store);
    assert.match(w.element("caseHeaderTitle").textContent,new RegExp(c.title.toUpperCase()));
    assert.match(w.element("investigationPanel").innerHTML,/Incident report/);
    assert.match(w.element("investigationPanel").innerHTML,/How to solve this case/);
    w.nav("evidence");assert.match(w.element("investigationPanel").innerHTML,/Incident report/);
    w.check("brief",true);assert.match(w.element("investigationPanel").innerHTML,/Not quite/);assert.equal(w.state().checkpoints.length,0);
    w.check("brief");assert.match(w.element("investigationPanel").innerHTML,/Checkpoint verified/);
    w.nav("evidence");assert.match(w.element("investigationPanel").innerHTML,/Inspect every clue/);
    for(const e of c.evidence){
      w.click("inspect",{id:e.id});
      if(e.video)assert.match(w.element("investigationPanel").innerHTML,/<video/);
      if(e.frames)for(let i=1;i<e.frames.length;i++)w.click("frame",{delta:"1"});
      const group=lab.exhibit(c.id,e.id);
      if(group){
        assert.match(w.element("investigationPanel").innerHTML,/Forensic laboratory/);
        w.click("collect",{id:e.id});assert.ok(!w.state().discovered.includes(e.id));
        w.setAnswers({labAnswer:group.values.find(x=>x!==group.correct)});w.submit("labForm");
        assert.match(w.element("investigationPanel").innerHTML,/Comparison not verified/);
        assert.ok(!w.state().forensics.includes(e.id));assert.doesNotMatch(w.element("investigationPanel").innerHTML,/Consistent with/);
        w.setAnswers({labAnswer:group.correct});w.submit("labForm");
        assert.match(w.element("investigationPanel").innerHTML,/Comparison verified/);assert.ok(w.state().forensics.includes(e.id));
      }
      w.click("collect",{id:e.id});w.click("close-evidence");
    }
    assert.equal(w.state().discovered.length,c.evidence.length);
    w.check("evidence",true);assert.equal(w.state().checkpoints.length,1);w.check("evidence");
    assert.match(w.element("investigationPanel").innerHTML,/Next: interview suspects/);
    w.nav("suspects");
    for(const s of c.suspects){
      w.click("suspect",{id:s.id});
      s.questions.forEach((_,q)=>w.click("ask",{id:s.id,question:String(q)}));
      w.click("close-suspect");
    }
    w.check("suspects");w.nav("timeline");w.check("timeline");
    assert.match(w.element("investigationPanel").innerHTML,/Not quite/);
    for(let i=0;i<c.timeline.length;i++){
      let j=w.state().timeline.indexOf(c.timeline[i].id);
      while(j>i){w.click("move",{index:String(j),delta:"-1"});j--}
    }
    w.check("timeline");assert.match(w.element("investigationPanel").innerHTML,/Next: connect clues/);
    w.nav("board");w.check("board");assert.match(w.element("investigationPanel").innerHTML,/Not quite/);
    for(const l of c.links){w.element("linkA").value=c.evidence.find(e=>e.id===l.a).code;w.element("linkB").value=c.evidence.find(e=>e.id===l.b).code;w.submit("boardForm")}
    w.check("board");assert.match(w.element("investigationPanel").innerHTML,/Next: submit your answer/);
    w.element("notes").value=c.title+" evidence verified";
    w.element("notes").handlers.input();
    w.nav("accuse");w.setAnswers(answers(c));w.submit("accusationForm");
    assert.equal(w.element("confirmDialog").open,true);
    w.element("acceptConfirm").handlers.click();
    assert.equal(w.state().result.score,90+Math.max(0,10-2*w.state().failedAttempts));
    const reloaded=mockRun(c,store);assert.equal(reloaded.state().result.score,w.state().result.score);
    assert.equal(reloaded.element("notes").value,c.title+" evidence verified");
    assert.match(reloaded.element("investigationPanel").innerHTML,/Case solved/);
  }
  assert.equal(store.size,6);
  const w=mockRun(cases["last-train"],store);w.element("resetCase").handlers.click();w.element("acceptConfirm").handlers.click();
  assert.equal(w.state().result,null);assert.ok(JSON.parse(store.get("blackvault:002:v1")).result.score>=90);
});

test("Arabic translation is complete for all case content and preserves scoring identifiers",()=>{
  const ar=require("../cases/ar"), arabic=/[\u0600-\u06ff]/;
  const translated=x=>assert.match(x,arabic);
  for(const c of Object.values(cases)){
    const a=ar.localize(c), raw=ar.translations[c.id];
    [a.title,a.location,a.briefing,a.objective,a.category,a.difficulty,a.duration,a.summary,a.solution.explanation].forEach(translated);
    assert.equal(a.id,c.id);assert.equal(a.number,c.number);
    assert.deepEqual(a.timelineStart,c.timelineStart);
    assert.equal(Object.keys(raw.evidence).length,c.evidence.length);
    assert.equal(Object.keys(raw.suspects).length,c.suspects.length);
    assert.equal(raw.timeline.length,c.timeline.length);
    assert.equal(raw.links.length,c.links.length);
    for(const [i,e] of a.evidence.entries()){
      const o=c.evidence[i];
      for(const k of ["id","type","code","video"])assert.equal(e[k],o[k]);
      [e.title,e.source,e.summary,e.detail,e.finding].forEach(translated);
      if(o.frames){assert.equal(raw.evidence[e.id][5].length,o.frames.length);e.frames.forEach((f,j)=>{assert.equal(f.time,o.frames[j].time);translated(f.caption)})}
      if(o.video)translated(e.videoCaption);
    }
    for(const [i,s] of a.suspects.entries()){
      const o=c.suspects[i];assert.equal(s.id,o.id);
      assert.equal(raw.suspects[s.id][4].length,o.questions.length);
      [s.name,s.role,s.motive,s.alibi].forEach(translated);
      s.questions.forEach(q=>{translated(q.q);translated(q.a)});
    }
    a.timeline.forEach((t,i)=>{translated(t.label);for(const k of ["id","time","evidence"])assert.equal(t[k],c.timeline[i][k]);});
    a.links.forEach((l,i)=>{translated(l.reason);assert.equal(l.a,c.links[i].a);assert.equal(l.b,c.links[i].b);});
    for(const k of ["motive","method"]){assert.equal(raw[k].length,c.answers[k].length);a.answers[k].forEach(([id,label],i)=>{assert.equal(id,c.answers[k][i][0]);translated(label)})}
    const s=complete(c), correct=answers(c);
    assert.deepEqual(core.grade(a,s,correct),core.grade(c,s,correct));
  }
});
test("language switch preserves evidence, questions, notes and results across all six cases",()=>{
  const ar=require("../cases/ar");
  for(const c of Object.values(cases)){
    const store=new Map(), en=mockRun(c,store);
    en.check("brief");en.nav("evidence");en.click("inspect",{id:c.evidence[0].id});en.click("collect",{id:c.evidence[0].id});
    en.element("notes").value="ملاحظة خاصة";en.element("notes").handlers.input();
    const before=en.state(), localized=mockRun(c,store,"ar");
    assert.deepEqual(localized.state(),before);
    assert.equal(localized.element("caseHeaderTitle").textContent,ar.localize(c).title);
    localized.nav("brief");assert.match(localized.element("investigationPanel").innerHTML,/كيف تحل هذه القضية/);
    assert.match(localized.element("investigationPanel").innerHTML,/تم التحقق من المرحلة/);
    localized.nav("evidence");assert.match(localized.element("investigationPanel").innerHTML,/افحص كل الأدلة/);
    for(const e of c.evidence){
      localized.click("inspect",{id:e.id});
      if(e.frames)for(let i=1;i<e.frames.length;i++)localized.click("frame",{delta:"1"});
      const group=lab.exhibit(c.id,e.id,"ar");
      if(group){assert.match(localized.element("investigationPanel").innerHTML,/مختبر الأدلة الجنائية/);localized.setAnswers({labAnswer:group.correct});localized.submit("labForm")}
      localized.click("collect",{id:e.id});localized.click("close-evidence");
    }
    localized.check("evidence");localized.nav("suspects");
    for(const s of c.suspects){localized.click("suspect",{id:s.id});s.questions.forEach((_,i)=>localized.click("ask",{id:s.id,question:String(i)}));localized.click("close-suspect")}
    localized.check("suspects");localized.nav("timeline");assert.match(localized.element("investigationPanel").innerHTML,/أعد ترتيب الأحداث/);
    for(let i=0;i<c.timeline.length;i++){let j=localized.state().timeline.indexOf(c.timeline[i].id);while(j>i){localized.click("move",{index:String(j),delta:"-1"});j--}}
    localized.check("timeline");localized.nav("board");assert.match(localized.element("investigationPanel").innerHTML,/اربط الأدلة/);
    for(const l of c.links){localized.element("linkA").value=c.evidence.find(e=>e.id===l.a).code;localized.element("linkB").value=c.evidence.find(e=>e.id===l.b).code;localized.submit("boardForm")}
    localized.check("board");localized.nav("accuse");assert.match(localized.element("investigationPanel").innerHTML,/من المسؤول/);
    localized.setAnswers(answers(c));localized.submit("accusationForm");localized.element("acceptConfirm").handlers.click();
    assert.equal(localized.state().result.score,100);assert.match(localized.element("investigationPanel").innerHTML,/تم حل القضية/);
    const back=mockRun(c,store);assert.equal(back.state().result.score,100);assert.equal(back.element("notes").value,"ملاحظة خاصة");assert.match(back.element("investigationPanel").innerHTML,/Case solved/);
  }
});

test("all case checkpoint questions and board facts are bilingual and aligned",()=>{
  for(const c of Object.values(cases)){
    assert.equal(checkpoints.prompts(c.id,"en").length,c.links.length);
    assert.equal(checkpoints.prompts(c.id,"ar").length,c.links.length);
    for(const stage of ["brief","evidence","suspects"]){
      const en=checkpoints.question(c.id,stage,"en"),ar=checkpoints.question(c.id,stage,"ar");
      assert.equal(en.options.length,3);assert.equal(ar.options.length,3);assert.equal(en.correct,ar.correct);
      assert.ok(en.correct>=0&&en.correct<3);assert.match(ar.question,/[\u0600-\u06ff]/);assert.match(ar.explanation,/[\u0600-\u06ff]/);
    }
  }
});
test("answer choices shuffle by seed, preserve all IDs and never align every correct choice",()=>{
  for(const c of Object.values(cases)){
    const quiz=["brief","evidence","suspects"].map(key=>{const q=checkpoints.question(c.id,key,"en");return {key,values:q.options.map((_,i)=>String(i)),correct:String(q.correct)}});
    const final=[{key:"suspect",values:c.suspects.map(s=>s.id),correct:c.solution.suspect},{key:"motive",values:c.answers.motive.map(a=>a[0]),correct:c.solution.motive},{key:"method",values:c.answers.method.map(a=>a[0]),correct:c.solution.method}];
    for(const groups of [quiz,final]){
      const orders=new Set();
      for(let seed=0;seed<100;seed++){
        const order=core.choiceOrders(groups,seed);assert.deepEqual(order,core.choiceOrders(groups,seed));
        const positions=groups.map(g=>{assert.deepEqual([...order[g.key]].sort(),[...g.values].sort());return order[g.key].indexOf(g.correct)});
        assert.ok(new Set(positions).size>1);orders.add(JSON.stringify(order));
      }
      assert.ok(orders.size>5);
    }
  }
});
test("checkpoints unlock in sequence, reject extra board links and re-lock after edits",()=>{
  const c=cases["last-train"],s=complete(c);
  assert.equal(core.canOpen(s,"evidence"),false);
  assert.equal(core.verifyCheckpoint(c,s,"evidence","2",2).reason,"locked");
  for(const stage of ["brief","evidence","suspects"]){const q=checkpoints.question(c.id,stage,"en");assert.ok(core.verifyCheckpoint(c,s,stage,String(q.correct),q.correct).ok)}
  s.timeline=[...c.timelineStart];assert.equal(core.verifyCheckpoint(c,s,"timeline").reason,"wrong");
  s.timeline=c.timeline.map(t=>t.id);assert.ok(core.verifyCheckpoint(c,s,"timeline").ok);
  const extra=core.pair(c.evidence[0].id,c.evidence[1].id);assert.ok(!s.connections.includes(extra));
  s.connections.push(extra);assert.equal(core.verifyCheckpoint(c,s,"board").reason,"wrong");s.connections.pop();
  assert.ok(core.verifyCheckpoint(c,s,"board").ok);assert.equal(core.canOpen(s,"accuse"),true);
  core.invalidateFrom(s,"timeline");assert.equal(core.canOpen(s,"accuse"),false);assert.equal(s.checkpoints.length,3);
});
test("old saves keep collected evidence and newly verified checkpoints survive language changes",()=>{
  const c=cases["room-17"],old={version:1,discovered:[c.evidence[0].id],interviews:[],timeline:c.timelineStart,connections:[],notes:"legacy"};
  const s=core.normalize(c,old);assert.equal(s.notes,"legacy");assert.deepEqual(s.discovered,old.discovered);assert.deepEqual(s.checkpoints,[]);
  const q=checkpoints.question(c.id,"brief","en");assert.ok(core.verifyCheckpoint(c,s,"brief",String(q.correct),q.correct).ok);
  const a=require("../cases/ar").localize(c),next=core.normalize(a,JSON.parse(JSON.stringify(s)));
  assert.equal(next.choiceSeed,s.choiceSeed);assert.deepEqual(next.checkpoints,s.checkpoints);assert.deepEqual(next.discovered,s.discovered);
});

test("checkpoint inputs are written in both languages and retain no answer options",()=>{
 for(const c of Object.values(cases))for(const lang of ["en","ar"]){
  const w=mockRun(c,new Map(),lang);const render=()=>w.element("investigationPanel").innerHTML;
  assert.match(render(),/<textarea name="checkpointAnswer"/);assert.doesNotMatch(render(),/type="radio"/);
  w.check("brief",true);assert.match(render(),/<textarea name="checkpointAnswer"/);
  assert.equal(w.state().failedAttempts,1);
 }
});

test("wrong checkpoint attempts reveal no hints or partial answers; previous verified answers remain available",()=>{
  const questions=["brief","evidence","suspects"];
  const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  for(const c of Object.values(cases))for(const lang of ["en","ar"]){
    const w=mockRun(c,new Map(),lang),html=()=>w.element("investigationPanel").innerHTML;
    const history=()=>[...html().matchAll(/data-history-stage="([^"]+)"/g)].map(m=>m[1]);
    const noReveal=stage=>{
      const q=checkpoints.question(c.id,stage,lang);
      const footer=html().split('<section class="checkpoint" id="checkpointPanel"')[1];
      assert.ok(footer);
      assert.ok(footer.includes('class="checkpoint-feedback"'));
      assert.ok(footer.includes(escapeHtml(require("../i18n").create(lang).t("Review the case materials and try again. No answers are revealed."))));
      assert.ok(!footer.includes('class="confirmed-answer"'));
      assert.ok(!footer.includes('class="board-prompt-status"'));
      if(q){assert.ok(!footer.includes(escapeHtml(q.hint)));assert.ok(!footer.includes(escapeHtml(q.explanation)));assert.equal([...footer.matchAll(/name="checkpointAnswer"/g)].length,1)}
    };
    assert.deepEqual(history(),[]);
    w.check("brief",true);noReveal("brief");w.check("brief");
    w.nav("evidence");assert.deepEqual(history(),["brief"]);
    assert.ok(html().includes(escapeHtml(checkpoints.question(c.id,"brief",lang).explanation)));
    for(const e of c.evidence){
      w.click("inspect",{id:e.id});if(e.frames)for(let i=1;i<e.frames.length;i++)w.click("frame",{delta:"1"});
      const group=lab.exhibit(c.id,e.id);
      if(group){
        assert.match(w.element("investigationPanel").innerHTML,/Forensic laboratory|مختبر الأدلة الجنائية/);
        w.click("collect",{id:e.id});assert.ok(!w.state().discovered.includes(e.id));
        w.setAnswers({labAnswer:group.values.find(x=>x!==group.correct)});w.submit("labForm");
        assert.match(w.element("investigationPanel").innerHTML,/Comparison not verified|لم يتم التحقق من المقارنة/);
        assert.ok(!w.state().forensics.includes(e.id));assert.doesNotMatch(w.element("investigationPanel").innerHTML,/Consistent with|يتوافق مع العينة/);
        w.setAnswers({labAnswer:group.correct});w.submit("labForm");
        assert.match(w.element("investigationPanel").innerHTML,/Comparison verified|تم التحقق من المقارنة/);assert.ok(w.state().forensics.includes(e.id));
      }
      w.click("collect",{id:e.id});w.click("close-evidence");
    }
    w.check("evidence",true);noReveal("evidence");assert.deepEqual(history(),["brief"]);w.check("evidence");
    w.nav("suspects");assert.deepEqual(history(),["evidence","brief"]);
    for(const s of c.suspects){w.click("suspect",{id:s.id});s.questions.forEach((_,i)=>w.click("ask",{id:s.id,question:String(i)}));w.click("close-suspect")}
    w.check("suspects",true);noReveal("suspects");assert.deepEqual(history(),["evidence","brief"]);w.check("suspects");
    w.nav("timeline");w.check("timeline");noReveal("timeline");assert.deepEqual(history(),["suspects","evidence","brief"]);
    assert.ok(!html().includes(require("../i18n").create(lang).t("Verified chronological order")));
    for(let i=0;i<c.timeline.length;i++){let j=w.state().timeline.indexOf(c.timeline[i].id);while(j>i){w.click("move",{index:String(j),delta:"-1"});j--}}
    w.check("timeline");w.nav("board");assert.deepEqual(history(),["timeline","suspects","evidence","brief"]);
    assert.ok(html().includes(require("../i18n").create(lang).t("Verified chronological order")));
    w.element("linkA").value=c.evidence.find(e=>e.id===c.links[0].a).code;w.element("linkB").value=c.evidence.find(e=>e.id===c.links[0].b).code;w.submit("boardForm");
    w.check("board");noReveal("board");assert.ok(!html().includes("board-prompt-status"));
    assert.ok(!html().includes(require("../i18n").create(lang).t("Verified evidence connections")));assert.ok(!history().includes("board"));
    for(const l of c.links.slice(1)){w.element("linkA").value=c.evidence.find(e=>e.id===l.a).code;w.element("linkB").value=c.evidence.find(e=>e.id===l.b).code;w.submit("boardForm")}
    w.check("board");w.nav("accuse");assert.deepEqual(history(),["board","timeline","suspects","evidence","brief"]);
    assert.ok(html().includes(require("../i18n").create(lang).t("Verified evidence connections")));
    const d=lang==="ar"?require("../cases/ar").localize(c):c;
    for(const l of d.links)assert.ok(html().includes(escapeHtml(l.reason)));
    assert.ok(!html().includes(escapeHtml(d.solution.explanation)));
    w.nav("evidence");assert.deepEqual(history(),["brief"]);
    w.nav("brief");assert.deepEqual(history(),[]);
  }
});

 test("all forensic comparisons have distinct trace/reference scans, stable randomized order, bilingual labels and persistence",()=>{
   let count=0;
   for(const c of Object.values(cases)){
     for(const [id] of Object.entries(lab.cases[c.id])){
       const g=lab.exhibit(c.id,id),ar=lab.exhibit(c.id,id,"ar"),s=core.initial(c);
       assert.ok(c.evidence.some(e=>e.id===id));assert.match(ar.site,/[\u0600-\u06ff]/);assert.match(ar.identity,/[\u0600-\u06ff]/);
       const o=lab.order(c.id,id,s.choiceSeed,core);assert.deepEqual([...o].sort(),g.values);assert.deepEqual(o,lab.order(c.id,id,s.choiceSeed,core));
       for(const r of o)assert.ok(fs.statSync(path.join(root,lab.image(g.kind,r))).size>1000);
       assert.ok(fs.statSync(path.join(root,lab.image(g.kind,g.correct,true))).size>1000);
       assert.equal(lab.verify(s,c.id,id,o.find(x=>x!==g.correct)),false);assert.deepEqual(s.forensics,[]);
       assert.equal(lab.verify(s,c.id,id,g.correct),true);assert.deepEqual(core.normalize(c,s).forensics,[id]);count++;
     }
   }
   assert.equal(count,11);
 });

