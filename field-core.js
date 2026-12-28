/* Open investigation mechanics, shared by browser + free multiplayer server. */
(function(root,factory){if(typeof module==="object")module.exports=factory(require("./cases/field-data"),require("./cases/written-answers"),require("./cases/forensics"),require("./investigation-core"));else root.BlackvaultField=factory(root.BlackvaultFieldData,root.BlackvaultWritten,root.BlackvaultForensics,root.BlackvaultCore)})(typeof globalThis!=="undefined"?globalThis:this,(plans,written,lab,core)=>{
 const roles=["field","analyst","interviewer"];
 const roleFor=(players)=>roles.find(r=>!players.some(p=>p.role===r))||roles[players.length%roles.length];
 const initial=c=>({version:1,seed:Math.floor(Math.random()*4294967296),discovered:[],asked:[],confronted:[],cameraFrames:{},forensics:[],searches:[],pins:[],connections:[],result:null});
 const add=(xs,x)=>{if(!xs.includes(x))xs.push(x)};
 const evidence=(c,id)=>c.evidence.find(e=>e.id===id);
 const searchReady=(c,s)=>plans[c.id].terminal.requires.every(id=>s.discovered.includes(id));
 const available=(c,s,id)=>!!evidence(c,id)&&(plans[c.id].initial.includes(id)||s.discovered.includes(id)||(id===plans[c.id].terminal.target?s.searches.includes(id):((plans[c.id].leads[id]||[]).length>0&&plans[c.id].leads[id].every(e=>s.discovered.includes(e)))));
 const specialist=(c,id)=>plans[c.id].digital.includes(id)||lab.exhibit(c.id,id)? "analyst":"field";
 const can=(players,self,role)=>!players?.length||!players.some(p=>p.role===role)||players.find(p=>p.id===self)?.role===role;
 const ready=(c,s,id)=>{const e=evidence(c,id);return !!e&&(!e.frames||(s.cameraFrames[id]?.length||0)===e.frames.length)&&(!lab.exhibit(c.id,id)||s.forensics.includes(id))};
 const fail=code=>{throw Object.assign(Error(code),{code})};
 function normalize(c,s){if(!s||s.version!==1)return initial(c);const base=initial(c),ids=new Set(c.evidence.map(e=>e.id)),qs=new Set(c.suspects.flatMap(p=>p.questions.map((_,i)=>p.id+":"+i)));const uniq=(xs,set)=>Array.isArray(xs)?[...new Set(xs.filter(x=>set.has(x)))]:[];base.seed=Number.isInteger(s.seed)?s.seed:base.seed;base.discovered=uniq(s.discovered,ids);base.forensics=uniq(s.forensics,ids);base.searches=uniq(s.searches,new Set([plans[c.id].terminal.target]));base.asked=uniq(s.asked,qs);base.confronted=uniq(s.confronted,new Set(plans[c.id].clashes.map(x=>x.suspect+":"+x.question+":"+x.evidence)));base.pins=uniq(s.pins,new Set(base.discovered));base.connections=uniq(s.connections,new Set(base.discovered.flatMap(a=>base.discovered.filter(b=>a!==b).map(b=>core.pair(a,b)))));for(const e of c.evidence.filter(e=>e.frames))base.cameraFrames[e.id]=uniq(s.cameraFrames?.[e.id],new Set(e.frames.map((_,i)=>i)));if(s.result&&Number.isInteger(s.result.score)&&s.result.score>=0&&s.result.score<=100)base.result=s.result;return base;}
 function act(c,s,a,{players=[],self,host}={}){
  if(!a||typeof a.type!=="string")fail("invalid");if(s.result)fail("closed");const e=evidence(c,a.id);
  const access=()=>{if(!e||!available(c,s,e.id))fail("locked");if(!s.discovered.includes(e.id)&&!can(players,self,specialist(c,e.id)))fail("specialist")};
  switch(a.type){
   case "search":{if(!can(players,self,"analyst"))fail("specialist");if(!searchReady(c,s))fail("locked");const norm=v=>written.normalize(v).replace(/[٠-٩]/g,n=>"٠١٢٣٤٥٦٧٨٩".indexOf(n)).replace(/\s+/g,"");const terminal=plans[c.id].terminal;if(!terminal.answers.some(x=>norm(x)===norm(a.query)))return "wrong";add(s.searches,terminal.target);return "ok";}
   case "frame":access();if(!e.frames||!Number.isInteger(a.index)||!e.frames[a.index])fail("invalid");add(s.cameraFrames[e.id]??=[],a.index);return "ok";
   case "lab":access();{const g=lab.exhibit(c.id,e.id);if(!g)fail("invalid");const value=Number(String(a.answer??"").trim().replace(/[٠-٩]/g,n=>"٠١٢٣٤٥٦٧٨٩".indexOf(n)));const order=lab.order(c.id,e.id,s.seed,core);if(!Number.isInteger(value)||order[value-1]!==g.correct)return "wrong";add(s.forensics,e.id);return "ok";}
   case "collect":access();if(!ready(c,s,e.id))fail("incomplete");add(s.discovered,e.id);add(s.pins,e.id);return "ok";
   case "ask":{if(!can(players,self,"interviewer"))fail("specialist");const p=c.suspects.find(x=>x.id===a.id);if(!p||!Number.isInteger(a.index)||!p.questions[a.index])fail("invalid");add(s.asked,p.id+":"+a.index);return "ok";}
   case "confront":{if(!can(players,self,"interviewer"))fail("specialist");if(!s.discovered.includes(a.evidence))fail("proof");const match=plans[c.id].clashes.find(x=>x.suspect===a.id&&x.evidence===a.evidence&&s.asked.includes(x.suspect+":"+x.question));if(!match)return "wrong";add(s.confronted,match.suspect+":"+match.question+":"+match.evidence);return "ok";}
   case "pin":if(!s.discovered.includes(a.id))fail("proof");if(s.pins.includes(a.id))s.pins=s.pins.filter(x=>x!==a.id);else add(s.pins,a.id);return "ok";
   case "link":if(a.a===a.b||!s.discovered.includes(a.a)||!s.discovered.includes(a.b))fail("proof");add(s.connections,core.pair(a.a,a.b));return "ok";
   case "unlink":s.connections=s.connections.filter(x=>x!==a.pair);return "ok";
   case "report":{if(players.length&&self!==host)fail("host_only");if(!["suspect","motive","method","evidence"].every(k=>typeof a[k]==="string"&&a[k].trim()&&a[k].length<=1000))fail("invalid");const proof=written.evidenceIds(c,a.evidence);if(!proof||!proof.every(id=>s.discovered.includes(id)))fail("proof");const correct=Object.fromEntries(["suspect","motive","method"].map(k=>[k,written.report(c,k,a[k])]));const hits=proof.filter(x=>c.solution.keyEvidence.includes(x)).length;const pairs=c.links.filter(l=>s.connections.includes(core.pair(l.a,l.b))).length;const parts={suspect:correct.suspect?30:0,motive:correct.motive?15:0,method:correct.method?15:0,proof:hits*8,connections:Math.min(8,pairs*4),interviews:Math.min(8,s.confronted.length*4)};const score=Object.values(parts).reduce((a,b)=>a+b,0);s.result={score,parts,correct,proof:hits,rank:score>=90?"master":score>=75?"senior":score>=60?"detective":"rookie",solved:Object.values(correct).every(Boolean)};return "ok";}
   default:fail("invalid");
  }
 }
 return {roles,roleFor,initial,normalize,available,searchReady,specialist,can,ready,act,plans};
});
