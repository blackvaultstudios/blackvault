/* Shared pure case mechanics. No DOM dependencies. */
(function(root,factory){
  const api=factory();
  if(typeof module==="object") module.exports=api;
  else root.BlackvaultCore=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  const unique=list=>[...new Set(list)];
  const pair=(a,b)=>[a,b].sort().join("|");
  const stages=["brief","evidence","suspects","timeline","board","accuse"];
  const checkpointStages=stages.slice(0,-1);
  function stageReady(data,state,stage){
    if(stage==="evidence")return state.discovered.length===data.evidence.length;
    if(stage==="suspects")return state.interviews.length===data.suspects.reduce((n,s)=>n+s.questions.length,0);
    return checkpointStages.includes(stage);
  }
  function timelineCorrect(data,state){return state.timeline.length===data.timeline.length&&state.timeline.every((id,i)=>id===data.timeline[i].id)}
  function boardProgress(data,state){
    const expected=data.links.map(l=>pair(l.a,l.b)), valid=state.connections.filter(p=>expected.includes(p));
    return {matched:expected.filter(p=>valid.includes(p)).length,total:expected.length,extra:state.connections.length-valid.length};
  }
  function boardCorrect(data,state){const {matched,total,extra}=boardProgress(data,state);return matched===total&&extra===0}
  function canOpen(state,stage){const idx=stages.indexOf(stage);return idx>=0&&(!!state.result||idx<=(state.checkpoints||[]).length)}
  function invalidateFrom(state,stage){const idx=checkpointStages.indexOf(stage);if(idx>=0)state.checkpoints=(state.checkpoints||[]).slice(0,idx)}
  function verifyCheckpoint(data,state,stage,answer,correct){
    if(state.result||!checkpointStages.includes(stage)||!canOpen(state,stage))return {ok:false,reason:"locked"};
    if(!stageReady(data,state,stage))return {ok:false,reason:"incomplete"};
    let right;
    if(stage==="timeline")right=timelineCorrect(data,state);
    else if(stage==="board")right=boardCorrect(data,state);
    else right=answer!==null&&answer!==undefined&&Number.isInteger(correct)&&String(answer)===String(correct);
    if(!right)return {ok:false,reason:"wrong"};
    if(!state.checkpoints.includes(stage))state.checkpoints.push(stage);
    return {ok:true,reason:"verified"};
  }
  // Shuffle with a persisted attempt seed, so English and Arabic share identical IDs/order.
  function randomFor(seed,key){
    let h=seed>>>0;for(const c of key)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
    return ()=>{h=(h+0x6D2B79F5)>>>0;let t=h;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296};
  }
  function choiceOrders(groups,seed){
    const result={};
    for(const g of groups){
      const arr=[...g.values],rand=randomFor(seed,g.key);
      for(let i=arr.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
      result[g.key]=arr;
    }
    // Avoid an identical correct-option position across all stages/report questions.
    const positions=groups.map(g=>result[g.key].indexOf(g.correct));
    if(groups.length>1&&positions.every(p=>p>=0&&p===positions[0])){
      const candidates=groups.filter(g=>g.values.length>1);
      if(candidates.length){const rand=randomFor(seed,"vary-correct-positions"),g=candidates[Math.floor(rand()*candidates.length)],arr=result[g.key],p=arr.indexOf(g.correct),j=(p+1+Math.floor(rand()*(arr.length-1)))%arr.length;[arr[p],arr[j]]=[arr[j],arr[p]]}
    }
    return result;
  }
  function initial(data){return {version:1,edition:data.edition||8,choiceSeed:Math.floor(Math.random()*4294967296),failedAttempts:0,reportDraft:{},checkpoints:[],discovered:[],forensics:[],cameraFrames:{},interviews:[],timeline:[...data.timelineStart],connections:[],notes:"",result:null};}
  function normalize(data,state){
    const base=initial(data);
    if(!state||state.version!==1)return base;
    const evidence=new Set(data.evidence.map(x=>x.id));
    const questions=new Set(data.suspects.flatMap(s=>s.questions.map((_,i)=>s.id+":"+i)));
    const events=new Set(data.timeline.map(x=>x.id));
    const discovered=unique(Array.isArray(state.discovered)?state.discovered.filter(x=>evidence.has(x)):[]);
    const forensics=unique(Array.isArray(state.forensics)?state.forensics.filter(x=>evidence.has(x)):[]);
    const cameraFrames={};
    for(const e of data.evidence.filter(x=>Array.isArray(x.frames))){const saved=state.cameraFrames?.[e.id];if(Array.isArray(saved))cameraFrames[e.id]=unique(saved.filter(n=>Number.isInteger(n)&&n>=0&&n<e.frames.length));}
    const interviews=unique(Array.isArray(state.interviews)?state.interviews.filter(x=>questions.has(x)):[]);
    const tl=Array.isArray(state.timeline)&&state.timeline.length===events.size&&unique(state.timeline).length===events.size&&state.timeline.every(x=>events.has(x))?state.timeline:base.timeline;
    const connections=unique(Array.isArray(state.connections)?state.connections.filter(x=>typeof x==="string"&&x.split("|").length===2&&x.split("|").every(y=>discovered.includes(y))&&x.split("|")[0]!==x.split("|")[1]).map(x=>pair(...x.split("|"))):[]);
    const reportDraft=Object.fromEntries(["suspect","motive","method","evidence"].filter(k=>typeof state.reportDraft?.[k]==="string").map(k=>[k,state.reportDraft[k].slice(0,1000)]));
    const next={...base,reportDraft,failedAttempts:Number.isSafeInteger(state.failedAttempts)&&state.failedAttempts>=0?state.failedAttempts:0,choiceSeed:Number.isInteger(state.choiceSeed)&&state.choiceSeed>=0&&state.choiceSeed<=4294967295?state.choiceSeed:base.choiceSeed,discovered,forensics,cameraFrames,interviews,timeline:tl,connections,notes:typeof state.notes==="string"?state.notes.slice(0,4000):""};
    const saved=Array.isArray(state.checkpoints)?state.checkpoints:[];
    for(const stage of checkpointStages){
      if(!saved.includes(stage)||!stageReady(data,next,stage)||(stage==="timeline"&&!timelineCorrect(data,next))||(stage==="board"&&!boardCorrect(data,next)))break;
      next.checkpoints.push(stage);
    }
    if(state.result?.written){try{next.result=gradeWritten(data,next,state.result.answers,state.result.correct)}catch{}}else if(state.result&&validAccusation(data,state.result.answers)){try{next.result=grade(data,next,state.result.answers)}catch{}}
    if(next.result&&((state.edition||8)<base.edition||state.result.historical)&&Number.isInteger(state.result.score)&&state.result.score>=0&&state.result.score<=100&&state.result.parts&&Object.values(state.result.parts).every(n=>Number.isInteger(n)&&n>=0)&&Object.values(state.result.parts).reduce((a,b)=>a+b,0)===state.result.score){next.result={...next.result,score:state.result.score,parts:state.result.parts,historical:true,...(state.result.rank?{rank:state.result.rank}:{})}}

    return next;
  }
  function validAccusation(data,a){return !!a&&data.suspects.some(x=>x.id===a.suspect)&&data.answers.motive.some(x=>x[0]===a.motive)&&data.answers.method.some(x=>x[0]===a.method)&&Array.isArray(a.evidence)&&new Set(a.evidence).size===a.evidence.length&&a.evidence.length<=3&&a.evidence.every(x=>data.evidence.some(e=>e.id===x));}
  function grade(data,state,a){
    if(!validAccusation(data,a)||a.evidence.length!==3||!a.evidence.every(x=>state.discovered.includes(x)))throw new Error("Select valid answers and three inspected evidence items.");
    const correct={suspect:a.suspect===data.solution.suspect,motive:a.motive===data.solution.motive,method:a.method===data.solution.method};
    const theory=Object.values(correct).filter(Boolean).length*20;
    const discoveries=Math.round(state.discovered.length/data.evidence.length*10);
    const interviews=Math.round(state.interviews.length/data.suspects.reduce((n,s)=>n+s.questions.length,0)*5);
    const timeline=Math.round(state.timeline.filter((x,i)=>x===data.timeline[i].id).length/data.timeline.length*10);
    const linked=data.links.filter(x=>state.connections.includes(pair(x.a,x.b))).length;
    const deduction=Math.round(linked/data.links.length*9);
    const proof=a.evidence.filter(x=>data.solution.keyEvidence.includes(x)).length*2;
    const score=theory+discoveries+interviews+timeline+deduction+proof;
    return {answers:{...a,evidence:[...a.evidence]},correct,score,parts:{theory,discoveries,interviews,timeline,deduction,proof},solved:Object.values(correct).every(Boolean)};
  }
  function gradeWritten(data,state,a,correct){
    if(!a||!["suspect","motive","method"].every(k=>typeof a[k]==="string"&&a[k].trim()&&a[k].length<=1000&&typeof correct?.[k]==="boolean")||!Array.isArray(a.evidence)||a.evidence.length!==3||new Set(a.evidence).size!==3||!a.evidence.every(x=>state.discovered.includes(x)))throw Error("Select valid answers and three inspected evidence items.");
    const theory=(correct.suspect?25:0)+(correct.motive?10:0)+(correct.method?10:0),proof=Math.round(a.evidence.filter(x=>data.solution.keyEvidence.includes(x)).length*20/3);
    const timeline=timelineCorrect(data,state)?10:0,deduction=boardCorrect(data,state)?15:0,accuracy=Math.max(0,10-2*(state.failedAttempts||0));
    const parts={theory,timeline,deduction,proof,accuracy},score=Object.values(parts).reduce((n,v)=>n+v,0);
    return {written:true,answers:{...a,evidence:[...a.evidence]},correct:{...correct},parts,score,solved:Object.values(correct).every(Boolean),rank:score>=90?"master":score>=75?"senior":score>=60?"detective":"rookie"};
  }
  return {gradeWritten,initial,normalize,pair,grade,validAccusation,stages,checkpointStages,choiceOrders,stageReady,timelineCorrect,boardCorrect,boardProgress,canOpen,invalidateFrom,verifyCheckpoint};
});

