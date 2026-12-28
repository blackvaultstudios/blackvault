/* Local multiplayer state prototype. Network authentication and persistence are not implemented. */
(function(root,factory){const api=factory();if(typeof module==="object")module.exports=api;else root.BlackvaultRooms=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
function createRoom({id,caseId,hostId}) {
 if(!id||!caseId||!hostId)throw Error("Missing room details");
 return {id,caseId,hostId,revision:0,players:[hostId],evidence:[],status:"open"};
}
function apply(room,actor,action){
 if(!room||!action||!actor)throw Error("Invalid action");
 if(action.revision!==room.revision)throw Error("Stale room revision");
 const next={...room,players:[...room.players],evidence:[...room.evidence]};
 if(room.status!=="open")throw Error("Room closed");
 if(action.type==="join"){
 if(next.players.includes(actor))return room;
 if(next.players.length>=6)throw Error("Room full");
 next.players.push(actor);
 }else{
 if(!next.players.includes(actor))throw Error("Not a member");
 if(action.type==="discover"){
 if(typeof action.evidenceId!=="string"||!action.evidenceId)throw Error("Invalid evidence");
 if(next.evidence.includes(action.evidenceId))return room;
 next.evidence.push(action.evidenceId);
 }else if(action.type==="close"){
 if(actor!==room.hostId)throw Error("Host only");
 next.status="closed";
 }else throw Error("Unknown action");
 }
 next.revision++;
 return next;
}
return {createRoom,apply};
});
