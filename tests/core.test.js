const test=require("node:test");
const assert=require("node:assert/strict");
const data=require("../cases/missing-negative");
const core=require("../investigation-core");
const a={suspect:"ellis",motive:"grant",method:"retouch",evidence:["original","printlog","letter"]};
function complete(){const s=core.initial(data);s.discovered=data.evidence.map(x=>x.id);s.interviews=data.suspects.flatMap(x=>x.questions.map((_,i)=>x.id+":"+i));s.timeline=data.timeline.map(x=>x.id);s.connections=data.links.map(x=>core.pair(x.a,x.b));return s;}
test("case references and timeline are consistent",()=>{const ids=new Set(data.evidence.map(x=>x.id));assert.equal(ids.size,8);assert.equal(data.suspects.length,4);assert.ok(data.timeline.every(x=>ids.has(x.evidence)));assert.ok(data.links.every(x=>ids.has(x.a)&&ids.has(x.b)));assert.deepEqual([...data.timelineStart].sort(),data.timeline.map(x=>x.id).sort());});
test("perfect investigation earns 100",()=>{const r=core.grade(data,complete(),a);assert.equal(r.score,100);assert.equal(r.solved,true);});
test("wrong culprit reduces the score",()=>{const r=core.grade(data,complete(),{...a,suspect:"mara"});assert.equal(r.score,80);assert.equal(r.solved,false)});
test("rejects uninspected and duplicate evidence",()=>{assert.throws(()=>core.grade(data,core.initial(data),a));assert.throws(()=>core.grade(data,complete(),{...a,evidence:["letter","letter","letter"]}));});
test("progress normalization rejects invalid records and recovers corrupt results",()=>{const s=core.normalize(data,{version:1,discovered:["original","invalid","original"],interviews:["ellis:0","x:0"],timeline:["x"],connections:["original|invalid"],notes:"test",result:{answers:a}});assert.deepEqual(s.discovered,["original"]);assert.deepEqual(s.interviews,["ellis:0"]);assert.deepEqual(s.timeline,data.timelineStart);assert.equal(s.result,null);assert.equal(s.notes,"test")});
test("closed case score survives serialization",()=>{const s=complete();s.result=core.grade(data,s,a);assert.deepEqual(core.normalize(data,JSON.parse(JSON.stringify(s))).result,s.result)});
