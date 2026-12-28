const test=require("node:test"),assert=require("node:assert/strict");
test("free hosting adapter: room requests, isolated storage, auth, host transfer and expiry",async()=>{
 const {default:worker,Room}=await import("../hosting/worker.mjs");
 const instances=new Map(),rooms={idFromName:x=>x,get(id){if(!instances.has(id)){
  const store=new Map(),ctx={storage:{get:async k=>structuredClone(store.get(k)),put:async(k,v)=>store.set(k,structuredClone(v)),deleteAll:async()=>store.clear(),setAlarm:async()=>{},deleteAlarm:async()=>{}}};
  instances.set(id,{object:new Room(ctx,{}),store});
 }return instances.get(id).object}};
 const env={ROOMS:rooms,ASSETS:{fetch:()=>new Response("static")}};
 const req=async(path,body,token)=>{const r=await worker.fetch(new Request("https://blackvault.example"+path,{method:body===undefined?"GET":"POST",headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})}),env);return {status:r.status,...await r.json()}};
 const host=await req("/api/rooms",{caseId:"last-train",name:"Host"});assert.equal(host.status,201);
 const code=host.room.code,p="/api/rooms/"+code;
 const other=await req("/api/rooms",{caseId:"room-17",name:"Other"});assert.notEqual(other.room.code,code);
 const guest=await req(p+"/join",{name:"Guest"});assert.equal(guest.status,200);
 assert.equal((await req(p,undefined,other.token)).status,401);
 const text="Review the new exhibits";
 await req(p+"/action",{type:"chat",text},guest.token);
 assert.equal((await req(p,undefined,host.token)).room.messages[0].text,text);
 await req(p+"/action",{type:"leave"},host.token);
 assert.equal((await req(p,undefined,guest.token)).room.host,guest.room.self);
 assert.equal((await req(p,undefined,host.token)).status,401);
 const saved=instances.get(code).store.get("room");saved.updated=Date.now()-86400001;instances.get(code).store.set("room",saved);
 await instances.get(code).object.alarm();assert.equal((await req(p,undefined,guest.token)).status,404);
});
test("hosting build excludes server code and private files",()=>{
 const {execFileSync}=require("node:child_process"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
 execFileSync(process.execPath,[path.join(root,"scripts/build-public.js")]);assert.ok(fs.existsSync(path.join(root,"dist","multiplayer.html")));
 assert.ok(fs.existsSync(path.join(root,"dist","assets","cam-room17-lobby.mp4")));
 for(const name of ["multiplayer/server.js","hosting/worker.mjs",".git",".blackvault-rooms.json","tests"])assert.ok(!fs.existsSync(path.join(root,"dist",name)));
});
