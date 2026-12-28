"use strict";
// Copy only client files into a dedicated static assets directory. Secrets, room
// snapshots, private server code, tests and Git metadata must never be served.
const fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),out=path.join(root,"dist");
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const file of ["index.html","field.html","field-core.js","field-client.js","field.css","investigate.html","multiplayer.html","styles.css","investigation.css","multiplayer.css","app.js","investigation.js","investigation-core.js","i18n.js","multiplayer-client.js"])fs.copyFileSync(path.join(root,file),path.join(out,file));
for(const dir of ["assets","cases"]){
 fs.mkdirSync(path.join(out,dir));
 for(const file of fs.readdirSync(path.join(root,dir)))if(/\.(?:js|webp|mp4|png)$/.test(file))fs.copyFileSync(path.join(root,dir,file),path.join(out,dir,file));
}
console.log("Built public assets:",out);
