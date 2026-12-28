/* Shared pure case mechanics. No DOM dependencies. */
(function(root,factory){
  const api=factory();
  if(typeof module==="object") module.exports=api;
  else root.BlackvaultCore=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  const unique=list=>[...new Set(list)];
  const pair=(a,b)=>[a,b].sort().join("|");
  function initial(data){return {version:1,discovered:[],interviews:[],timeline:[...data.timelineStart],connections:[],notes:"",result:null};}
  function normalize(data,state){
    const base=initial(data);
    if(!state||state.version!==1)return base;
    const evidence=new Set(data.evidence.map(x=>x.id));
    const questions=new Set(data.suspects.flatMap(s=>s.questions.map((_,i)=>s.id+":"+i)));
    const events=new Set(data.timeline.map(x=>x.id));
    const discovered=unique(Array.isArray(state.discovered)?state.discovered.filter(x=>evidence.has(x)):[]);
    const interviews=unique(Array.isArray(state.interviews)?state.interviews.filter(x=>questions.has(x)):[]);
    const tl=Array.isArray(state.timeline)&&state.timeline.length===events.size&&unique(state.timeline).length===events.size&&state.timeline.every(x=>events.has(x))?state.timeline:base.timeline;
    const connections=unique(Array.isArray(state.connections)?state.connections.filter(x=>typeof x==="string"&&x.split("|").length===2&&x.split("|").every(y=>discovered.includes(y))&&x.split("|")[0]!==x.split("|")[1]).map(x=>pair(...x.split("|"))):[]);
    const next={...base,discovered,interviews,timeline:tl,connections,notes:typeof state.notes==="string"?state.notes.slice(0,4000):""};
    if(state.result&&validAccusation(data,state.result.answers)){try{next.result=grade(data,next,state.result.answers)}catch{}}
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
  return {initial,normalize,pair,grade,validAccusation};
});
