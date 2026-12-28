/* Optional Cloudflare Workers Free deployment target.
   Never deploy automatically. Rooms are isolated in SQLite-backed Durable Objects.
   The game rules are shared with the tested LAN server. */
import game from "../multiplayer/game.js";
const DAY=86400000;
const json=(payload,status=200)=>new Response(JSON.stringify(payload),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"}});
const failure=e=>json({error:typeof e.code==="string"?e.code:"invalid"},e.code==="unauthorized"?401:e.code==="stale"?409:e.code==="too_large"?413:400);
async function read(req){
 const reader=req.body?.getReader();if(!reader)throw new Error("Missing body");
 let length=0;const chunks=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>8192)throw Object.assign(new Error("too_large"),{code:"too_large"});chunks.push(value)}}finally{await reader.cancel().catch(()=>{})}
 const all=new Uint8Array(length);let offset=0;for(const chunk of chunks){all.set(chunk,offset);offset+=chunk.byteLength}
 return JSON.parse(new TextDecoder().decode(all));
}
function originOK(req){const origin=req.headers.get("Origin");return !origin||origin===new URL(req.url).origin}
function code(){return [...crypto.getRandomValues(new Uint8Array(5))].map(x=>x.toString(16).padStart(2,"0")).join("").toUpperCase()}
function roomStub(env,code){return env.ROOMS.get(env.ROOMS.idFromName(code))}
function internalRequest(path,method,body,token,code){
 return new Request("https://room.internal"+path,{method,headers:{"Content-Type":"application/json","Authorization":"Bearer "+(token||""),"X-Room-Code":code},...(body===undefined?{}:{body:JSON.stringify(body)})});
}
// Best-effort front-door rate limiting per edge isolate. The free plan's provider
// quotas still bound service usage. No raw IPs are persisted.
const hits=new Map();
function permit(req,create){
 const ip=req.headers.get("CF-Connecting-IP")||"local",key=ip+(create?":create":":api"),now=Date.now();
 if(hits.size>5000)for(const [k,v] of hits)if(now-v.at>600000)hits.delete(k);
 if(hits.size>10000)hits.clear();
 let x=hits.get(key);const windowMs=create?600000:60000;
 if(!x||now-x.at>=windowMs)x={at:now,n:0};
 x.n++;hits.set(key,x);return x.n<=(create?6:240);
}
export default {
 async fetch(req,env){
  const u=new URL(req.url);
  if(!u.pathname.startsWith("/api/"))return env.ASSETS.fetch(u.pathname==="/"?new Request(new URL("/index.html",u),req):req);
  if(!["GET","POST"].includes(req.method))return json({error:"method"},405);
  if(req.method==="POST"&&!originOK(req))return json({error:"origin"},403);
  const creating=req.method==="POST"&&u.pathname==="/api/rooms";
  if(!permit(req,creating))return json({error:"rate_limited"},429);
  try{
   if(creating){
    const body=await read(req);
    for(let i=0;i<3;i++){const c=code(),result=await roomStub(env,c).fetch(internalRequest("/create","POST",body,"",c));if(result.status!==409)return result}
    return json({error:"capacity"},503);
   }
   const match=u.pathname.match(/^\/api\/rooms\/([A-Fa-f0-9]{10})(?:\/(join|action))?$/);
   if(!match)return json({error:"not_found"},404);
   const c=match[1].toUpperCase(),action=match[2]||"view";
   if(req.method!==(action==="view"?"GET":"POST"))return json({error:"method"},405);
   const body=req.method==="POST"?await read(req):undefined,token=(req.headers.get("Authorization")||"").replace(/^Bearer /,"");
   return roomStub(env,c).fetch(internalRequest("/"+action,req.method,body,token,c));
  }catch(e){return failure(e)}
 }
};
export class Room {
 constructor(ctx,env){this.ctx=ctx;this.env=env;this.queue=Promise.resolve()}
 // One mutation at a time, including concurrent joins and report submissions.
 fetch(req){
  const run=()=>this.handle(req);
  const task=this.queue.then(run,run);this.queue=task.catch(()=>{});return task;
 }
 async handle(req){
  try{
   const action=new URL(req.url).pathname;
   const body=req.method==="POST"?await read(req):undefined;
   let room=await this.ctx.storage.get("room");
   if(room&&Date.now()-room.updated>DAY){await this.ctx.storage.deleteAll();room=null}
   if(action==="/create"){
    if(room)return json({error:"exists"},409);
    const created=game.create(body?.caseId,body?.name,req.headers.get("X-Room-Code"),body?.mode);
    await this.ctx.storage.put("room",created.room);
    await this.ctx.storage.setAlarm(Date.now()+DAY);
    return json({token:created.token,room:game.view(created.room,created.token)},201);
   }
   if(!room)return json({error:"not_found"},404);
   const oldRevision=room.revision;game.migrate(room);
   const token=(req.headers.get("Authorization")||"").replace(/^Bearer /,"");
   if(action==="/join"){
    const newToken=game.join(room,body?.name,body?.mode);
    await this.ctx.storage.put("room",room);return json({token:newToken,room:game.view(room,newToken)});
   }
   if(action==="/view"){
    const result=game.view(room,token);if(oldRevision!==room.revision)await this.ctx.storage.put("room",room);return json({room:result});
   }
   if(action==="/action"){
    const out=game.act(room,token,body);
    if(!room.players.length){await this.ctx.storage.deleteAll();await this.ctx.storage.deleteAlarm()}
    else await this.ctx.storage.put("room",room);
    return json(out);
   }
   return json({error:"not_found"},404);
  }catch(e){return failure(e)}
 }
 async alarm(){
  const run=async()=>{const room=await this.ctx.storage.get("room");if(!room||Date.now()-room.updated>=DAY){await this.ctx.storage.deleteAll();return}await this.ctx.storage.setAlarm(room.updated+DAY)};
  const task=this.queue.then(run,run);this.queue=task.catch(()=>{});return task;
 }
}
