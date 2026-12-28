"use strict";
// Runs locally for free on a computer on the same network as the players.
// No public internet deployment or paid services are configured.
const http=require("node:http"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const game=require("./game");
const root=path.resolve(__dirname,"..");
const roomTTL=24*60*60*1000;
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".webp":"image/webp",".mp4":"video/mp4",".png":"image/png"};
function createServer({roomFile=null}={}){
 const rooms=new Map();
 if(roomFile&&fs.existsSync(roomFile)){
  const saved=JSON.parse(fs.readFileSync(roomFile,"utf8"));
  for(const r of saved)if(Date.now()-r.updated<roomTTL)rooms.set(r.code,game.migrate(r));
 }
 function persist(){
  if(!roomFile)return;
  const temp=roomFile+".tmp";
  fs.writeFileSync(temp,JSON.stringify([...rooms.values()]),{mode:0o600});
  fs.renameSync(temp,roomFile);
 }
 const json=(res,status,payload)=>{res.writeHead(status,{"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});res.end(JSON.stringify(payload))};
 async function read(req){
  let size=0,parts=[];for await(const chunk of req){size+=chunk.length;if(size>8192)throw Object.assign(Error("too_large"),{code:"too_large"});parts.push(chunk)}
  return JSON.parse(Buffer.concat(parts).toString());
 }
 return http.createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,"http://localhost");
   if(url.pathname.startsWith("/api/")){
    if(req.method==="POST"&&req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return json(res,403,{error:"origin"});
    for(const [code,r] of rooms)if(Date.now()-r.updated>roomTTL)rooms.delete(code);
    if(req.method==="POST"&&url.pathname==="/api/rooms"){
     if(rooms.size>=100)return json(res,503,{error:"capacity"});
     const a=await read(req);if(!a||typeof a!=="object")return json(res,400,{error:"invalid"});
     let code;do{code=crypto.randomBytes(5).toString("hex").toUpperCase()}while(rooms.has(code));
     const {room,token}=game.create(a.caseId,a.name,code,a.mode);rooms.set(code,room);persist();return json(res,201,{token,room:game.view(room,token)});
    }
    const match=url.pathname.match(/^\/api\/rooms\/([A-Fa-f0-9]{10})(?:\/(join|action))?$/);
    if(!match)return json(res,404,{error:"not_found"});
    const room=rooms.get(match[1].toUpperCase());if(!room)return json(res,404,{error:"not_found"});
    if(req.method==="POST"&&match[2]==="join"){const a=await read(req);const token=game.join(room,a?.name,a?.mode);persist();return json(res,200,{token,room:game.view(room,token)})}
    const token=String(req.headers.authorization||"").replace(/^Bearer /,"");
    if(req.method==="GET"&&!match[2])return json(res,200,{room:game.view(room,token)});
    if(req.method==="POST"&&match[2]==="action"){const a=await read(req);const result=game.act(room,token,a);if(!room.players.length)rooms.delete(room.code);persist();return json(res,200,result)}
    return json(res,405,{error:"method"});
   }
   if(!["GET","HEAD"].includes(req.method)){res.writeHead(405);return res.end()}
   const name=url.pathname==="/"?"index.html":decodeURIComponent(url.pathname.slice(1));
   const allowed=/^(?:index\.html|investigate\.html|multiplayer\.html|field\.html|(?:field-core|field-client|app|i18n|investigation|investigation-core|multiplayer-client)\.js|(?:styles|investigation|multiplayer|field)\.css|cases\/[a-z-]+\.js|assets\/[a-zA-Z0-9_.-]+\.(?:webp|mp4|png))$/;
   if(!allowed.test(name)){res.writeHead(404);return res.end("Not found")}
   const filename=path.join(root,name),stat=await fs.promises.stat(filename).catch(()=>null);
   if(!stat?.isFile()){res.writeHead(404);return res.end("Not found")}
   const headers={"Content-Type":mime[path.extname(filename)],"X-Content-Type-Options":"nosniff","Accept-Ranges":"bytes"};
   let start=0,end=stat.size-1,status=200;
   if(req.headers.range&&path.extname(filename)===".mp4"){
    const m=req.headers.range.match(/^bytes=(\d+)-(\d*)$/);
    if(!m||Number(m[1])>=stat.size){res.writeHead(416,{"Content-Range":"bytes */"+stat.size});return res.end()}
    start=Number(m[1]);end=m[2]?Math.min(Number(m[2]),end):end;
    if(end<start){res.writeHead(416);return res.end()}
    status=206;headers["Content-Range"]="bytes "+start+"-"+end+"/"+stat.size;
   }
   headers["Content-Length"]=end-start+1;res.writeHead(status,headers);
   if(req.method==="HEAD")return res.end();fs.createReadStream(filename,{start,end}).pipe(res);
  }catch(e){if(!res.headersSent)json(res,e.code==="unauthorized"?401:e.code==="stale"?409:e.code==="too_large"?413:400,{error:typeof e.code==="string"?e.code:"invalid"});else res.end()}
 });
}
if(require.main===module){const port=Number(process.env.PORT||8080);createServer({roomFile:process.env.BLACKVAULT_ROOM_FILE||path.join(root,".blackvault-rooms.json")}).listen(port,"0.0.0.0",()=>console.log("BLACKVAULT LAN server running on port "+port))}
module.exports={createServer};
