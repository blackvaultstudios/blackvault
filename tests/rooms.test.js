const test=require("node:test");
const assert=require("node:assert/strict");
const {createRoom,apply}=require("../multiplayer/room-core");
const fresh=()=>createRoom({id:"room",caseId:"001",hostId:"host"});
test("join and share evidence",()=>{let r=fresh();r=apply(r,"guest",{type:"join",revision:0});r=apply(r,"guest",{type:"discover",evidenceId:"E1",revision:1});assert.deepEqual(r.evidence,["E1"]);assert.equal(r.revision,2);assert.equal(apply(r,"guest",{type:"discover",evidenceId:"E1",revision:2}),r);});
test("reject stale changes and unauthorized closure",()=>{let r=fresh();r=apply(r,"guest",{type:"join",revision:0});assert.throws(()=>apply(r,"host",{type:"close",revision:0}));assert.throws(()=>apply(r,"guest",{type:"close",revision:1}));assert.throws(()=>apply(r,"stranger",{type:"discover",evidenceId:"E1",revision:1}));});
test("limit room to six players",()=>{let r=fresh();for(let i=0;i<5;i++)r=apply(r,"guest"+i,{type:"join",revision:r.revision});assert.throws(()=>apply(r,"extra",{type:"join",revision:r.revision}));});
test("closed room cannot change",()=>{let r=apply(fresh(),"host",{type:"close",revision:0});assert.equal(r.status,"closed");assert.throws(()=>apply(r,"guest",{type:"join",revision:1}));});
