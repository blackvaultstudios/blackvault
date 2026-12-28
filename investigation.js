"use strict";
(() => {
  const cases=window.BlackvaultCases, core=window.BlackvaultCore;
  const requested=new URLSearchParams(location.search).get("case")||"missing-negative";
  if(!Object.hasOwn(cases,requested)){location.replace("index.html#cases");return;}
  const data=cases[requested], key="blackvault:"+data.number+":v1";
  const $=id=>document.getElementById(id);
  const panel=$("investigationPanel"), notes=$("notes");
  document.title=data.title+" — BLACKVAULT Investigation";
  $("caseHeaderNumber").textContent="Case "+data.number;
  $("caseHeaderTitle").textContent=data.title.toUpperCase();
  $("sidebarCaseNumber").textContent="Case "+data.number;
  $("sidebarLocation").textContent=data.location;
  let current="brief", evidenceFilter="All", activeEvidence=null, frameIndex=0, frameSeen=new Set(), activeSuspect=null, confirmAction=null, toastTimer;
  let state=core.initial(data);
  try {const raw=localStorage.getItem(key);if(raw)state=core.normalize(data,JSON.parse(raw));}catch{}
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const ev=id=>data.evidence.find(e=>e.id===id);
  const suspect=id=>data.suspects.find(s=>s.id===id);
  const item=id=>data.timeline.find(t=>t.id===id);
  const icon=type=>({Document:"▤",Photograph:"▧",CCTV:"◉",Statement:"☷"}[type]||"▣");
  const toast=message=>{$("toast").textContent=message;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2700)};
  function save(){
    try{localStorage.setItem(key,JSON.stringify(state));$("saveStatus").textContent="Progress saved on this device";}
    catch{$("saveStatus").textContent="Storage unavailable — progress lasts until exit";}
    $("progressFill").style.width=100*state.discovered.length/data.evidence.length+"%";
    $("progressText").textContent=state.discovered.length+" / "+data.evidence.length+" evidence inspected";
    $("caseStatus").textContent=state.result?"CASE CLOSED":"INVESTIGATION OPEN";
    $("noteCount").textContent=state.notes.length+" / 4000";
  }
  function heading(label,title,description,badge=""){return '<header class="panel-heading"><div><div class="eyebrow">'+esc(label)+'</div><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p></div>'+(badge?'<span class="tag">'+esc(badge)+'</span>':"")+'</header>'}
  function button(label,action,extra="",className="button button-quiet"){return '<button type="button" class="'+className+'" data-action="'+action+'" '+extra+'>'+esc(label)+'</button>'}
  function render(view=current,focus=false){
    current=view;
    document.querySelectorAll("#workspaceNav button").forEach(b=>{const selected=b.dataset.view===current;b.classList.toggle("selected",selected);b.setAttribute("aria-current",selected?"page":"false")});
    const views={brief,evidence,suspects,timeline,board,accuse};
    panel.innerHTML=views[current]()+nextStep();
    if(focus){panel.focus({preventScroll:true});if(innerWidth<=650)panel.scrollIntoView({block:"start",behavior:"instant"});else window.scrollTo(0,0)}
    save();
  }
  function nextStep(){
    if(state.result||current==="accuse"||current==="brief"||(current==="evidence"&&activeEvidence)||(current==="suspects"&&activeSuspect))return "";
    const next={evidence:["suspects","Next: interview suspects"],suspects:["timeline","Next: order the timeline"],timeline:["board","Next: connect clues"],board:["accuse","Next: submit your answer"]}[current];
    const guidance={evidence:"You can come back to inspect more clues anytime.",suspects:"Compare answers with your evidence. You can return anytime.",timeline:"Use the arrows to put events in time order.",board:"When your theory is ready, submit your answer."}[current];
    return '<section class="next-step"><p>'+esc(guidance)+'</p>'+button(next[1],"navigate",'data-target="'+next[0]+'"',"button button-gold")+'</section>';
  }
  function brief(){return heading("CASE BRIEF / BV-"+data.number,data.title,data.category+" • Solo investigation • "+data.difficulty+" • "+data.duration,state.result?"CASE CLOSED":"ACTIVE FILE")+
    '<div class="brief-visual" data-art="'+esc(data.art)+'" role="img" aria-label="'+esc(data.location)+'"><div><span>CASE LOCATION</span><strong>'+esc(data.location)+'</strong></div></div>'+
    '<section class="dossier"><h2>Incident report</h2><p>'+esc(data.briefing)+'</p><h2>Investigation objective</h2><p>'+esc(data.objective)+'</p><div class="case-guide"><h2>How to solve this case</h2><ol><li>Inspect all '+data.evidence.length+' pieces of evidence.</li><li>Interview the '+data.suspects.length+' suspects.</li><li>Put events in chronological order.</li><li>Connect clues that support the same conclusion.</li><li>Choose the culprit, motive, method and three supporting clues.</li></ol><p>You can revisit any step before submitting your answer.</p></div></section><div class="brief-actions">'+button(state.result?"Review result":"Start: inspect evidence","navigate",'data-target="'+(state.result?"accuse":"evidence")+'"',"button button-gold")+button("View suspects","navigate",'data-target="suspects"')+'</div>'}
  function evidence(){
    const types=["All",...new Set(data.evidence.map(e=>e.type))];
    let html=heading("EVIDENCE ARCHIVE","Examine the records","Open a clue, read it and tap Mark inspected. For CCTV, review each frame using Next.",state.discovered.length+" / "+data.evidence.length+" COLLECTED");
    if(activeEvidence){const e=ev(activeEvidence);const done=state.discovered.includes(e.id);html+='<section class="evidence-detail" aria-label="Selected evidence">'+button("← All evidence","close-evidence")+'<div class="evidence-meta" style="margin-top:18px"><span>'+esc(e.code+" / "+e.type)+'</span><span>'+esc(e.source)+'</span></div><h2>'+esc(e.title)+'</h2><p>'+esc(e.summary)+'</p>';
      if(e.frames){const f=e.frames[frameIndex];if(e.video){html+='<video class="evidence-video" controls playsinline preload="metadata" aria-label="Fictional CCTV reconstruction"><source src="'+esc(e.video)+'" type="video/mp4">Your browser does not support video playback.</video><p class="clip-caption">'+esc(e.videoCaption||"Fictional CCTV reconstruction")+'</p>';}html+='<div class="cctv-screen"><div class="cam-meta">CCTV / '+esc(f.time)+' / RETAINED FRAME</div><p>'+esc(f.caption)+'</p><div class="cam-meta">ARCHIVE TRANSCRIPT · FRAME '+(frameIndex+1)+' OF '+e.frames.length+'</div></div><div class="frame-control">'+button("← Previous","frame",'data-delta="-1" '+(!frameIndex?"disabled":""))+'<span>'+frameSeen.size+' / '+e.frames.length+' reviewed</span>'+button("Next →","frame",'data-delta="1" '+(frameIndex===e.frames.length-1?"disabled":""))+'</div>'}
      html+='<div class="record-paper">'+esc(e.detail)+'</div>'+(done?'<p class="finding"><strong>Recorded observation:</strong> '+esc(e.finding)+'</p><div class="brief-actions">'+button("Back to evidence list","close-evidence","","button button-gold")+'</div>':'<div class="brief-actions">'+button("Mark inspected","collect",'data-id="'+e.id+'" '+(state.result||(e.frames&&frameSeen.size<e.frames.length)?"disabled":""),"button button-gold")+'</div>')+'</section>';
      return html;
    }
    html+='<div class="evidence-tools" aria-label="Evidence filters">'+types.map(t=>button(t,"filter",'data-filter="'+t+'" aria-pressed="'+(t===evidenceFilter)+'"',t===evidenceFilter?"active":"")).join("")+'</div><div class="evidence-grid">';
    html+=data.evidence.filter(e=>evidenceFilter==="All"||e.type===evidenceFilter).map(e=>'<article class="evidence-card"><div class="evidence-meta"><span>'+esc(e.code+" / "+e.type)+'</span><span>'+esc(e.time)+'</span></div><div class="evidence-icon">'+icon(e.type)+'</div><h2>'+esc(e.title)+'</h2><p>'+esc(e.summary)+'</p>'+(state.discovered.includes(e.id)?'<span class="tag done">✓ INSPECTED</span>':'<span class="tag">UNREVIEWED</span>')+button("Open clue →","inspect",'data-id="'+e.id+'"')+'</article>').join("")+'</div>';
    return html;
  }
  function suspects(){
    let html=heading("INTERROGATION ROOM","Question the suspects","Choose a suspect, then tap each question to reveal their answer. Compare their story with your clues.",state.interviews.length+" / "+data.suspects.reduce((n,s)=>n+s.questions.length,0)+" QUESTIONS");
    if(activeSuspect){const s=suspect(activeSuspect);return html+'<div class="evidence-detail">'+button("← All suspects","close-suspect")+'<div class="dossier-top" style="margin-top:20px"><div class="initials">'+esc(s.initials)+'</div><div><h2>'+esc(s.name)+'</h2><p>'+esc(s.role)+'</p></div></div><p><strong>Possible motive:</strong> '+esc(s.motive)+'</p><p><strong>Claimed alibi:</strong> '+esc(s.alibi)+'</p><div class="question-list">'+s.questions.map((q,i)=>'<div>'+button(q.q,"ask",'data-id="'+s.id+'" data-question="'+i+'" aria-expanded="'+state.interviews.includes(s.id+":"+i)+'"',"question-button")+(state.interviews.includes(s.id+":"+i)?'<p class="answer"><small>RECORDED RESPONSE</small>'+esc(q.a)+'</p>':"")+'</div>').join("")+'</div></div>'}
    return html+'<div class="suspect-grid">'+data.suspects.map(s=>'<article class="suspect-card"><div class="dossier-top"><div class="initials">'+esc(s.initials)+'</div><div><h2>'+esc(s.name)+'</h2><p>'+esc(s.role)+'</p></div></div><p><strong>Possible motive:</strong> '+esc(s.motive)+'</p><p><strong>Claimed alibi:</strong> '+esc(s.alibi)+'</p><p>'+state.interviews.filter(x=>x.startsWith(s.id+":")).length+' / '+s.questions.length+' questions completed</p>'+button("Interview suspect →","suspect",'data-id="'+s.id+'"')+'</article>').join("")+'</div>';
  }
  function timeline(){return heading("CHRONOLOGY","Reconstruct the sequence","Use ↑ and ↓ to arrange events from earliest to latest. Inspect evidence to reveal missing times.")+'<ol class="timeline-list">'+state.timeline.map((id,i)=>{const t=item(id),seen=state.discovered.includes(t.evidence);return '<li class="timeline-item"><span class="timeline-number">'+String(i+1).padStart(2,"0")+'</span><div><strong>'+esc(t.label)+'</strong><small>'+ (seen?esc(t.time):"TIME UNKNOWN — INSPECT "+esc(ev(t.evidence).code))+'</small></div><div class="timeline-buttons">'+button("↑","move",'data-index="'+i+'" data-delta="-1" aria-label="Move '+esc(t.label)+' earlier" '+(!i||state.result?"disabled":""),"")+button("↓","move",'data-index="'+i+'" data-delta="1" aria-label="Move '+esc(t.label)+' later" '+(i===state.timeline.length-1||state.result?"disabled":""),"")+'</div></li>'}).join("")+'</ol><p class="muted">Your sequence is saved automatically. It will be assessed when you close the case.</p>'}
  function board(){
    const options=state.discovered.map(id=>'<option value="'+id+'">'+esc(ev(id).code+" — "+ev(id).title)+'</option>').join("");
    return heading("DEDUCTION BOARD","Connect the evidence","Choose two inspected clues that support the same fact, then connect them.",state.connections.length+" CONNECTIONS")+
    (state.discovered.length<2?'<div class="empty-info">Inspect at least two evidence items to create your first link. '+button("Open evidence archive","navigate",'data-target="evidence"')+'</div>':state.result?"":'<form id="boardForm" class="inset-panel board-form"><h2>Create a connection</h2><div class="field"><label for="linkA">First clue</label><select id="linkA" required><option value="">Choose a clue</option>'+options+'</select></div><div class="field"><label for="linkB">Second clue</label><select id="linkB" required><option value="">Choose another clue</option>'+options+'</select></div><button class="button button-gold" type="submit">Connect clues</button></form>')+'<section style="margin-top:20px"><h2>Saved connections</h2>'+(state.connections.length?state.connections.map(pair=>{const [a,b]=pair.split("|");return '<div class="connection-item"><strong>'+esc(ev(a).code+" "+ev(a).title)+' <span class="gold"> ↔ </span> '+esc(ev(b).code+" "+ev(b).title)+'</strong>'+(state.result?"":button("Remove","unlink",'data-pair="'+pair+'"',"subtle-button"))+'</div>'}).join(""):'<p class="muted">No connections yet.</p>')+'</section>'}
  function choices(name,vals){return vals.map(([value,label])=>'<label class="choice"><input type="radio" name="'+name+'" value="'+esc(value)+'" required><span>'+esc(label)+'</span></label>').join("")}
  function accuse(){
    if(state.result){const r=state.result;const labels={theory:["Correct suspect, motive and method",60],discoveries:["Evidence collected",10],interviews:["Interviews conducted",5],timeline:["Timeline accuracy",10],deduction:["Valid evidence connections",9],proof:["Supporting exhibits",6]};
      return heading("CASE RESOLUTION",r.solved?"Case solved":"Case closed — theory incomplete","Your conclusion has been assessed against the complete investigation.")+'<div class="result-hero"><div class="result-score">'+r.score+'<span> / 100</span></div><h2>'+ (r.solved?"The truth has been uncovered.":"Some parts of your theory were incorrect.")+'</h2><p>'+esc(data.solution.explanation)+'</p></div><div class="inset-panel"><h2>Investigation breakdown</h2><ul class="score-list">'+Object.entries(labels).map(([k,[label,max]])=>'<li><span>'+label+'</span><strong>'+r.parts[k]+' / '+max+'</strong></li>').join("")+'</ul><h2>Your theory</h2><p>Suspect: '+(r.correct.suspect?"Correct":"Incorrect")+' · Motive: '+(r.correct.motive?"Correct":"Incorrect")+' · Method: '+(r.correct.method?"Correct":"Incorrect")+'</p><h2>Key deductions</h2><ul>'+data.links.map(l=>'<li>'+esc(ev(l.a).code+" + "+ev(l.b).code+" — "+l.reason)+'</li>').join("")+'</ul></div><div class="brief-actions"><a class="button button-gold" href="index.html#cases">RETURN TO CASE LIBRARY</a>'+button("Replay case","reset")+'</div>'}
    return heading("FINAL REPORT","Make your accusation","Choose who did it, why, how, and three clues that prove your answer. Your score and the solution appear after you submit.")+'<form id="accusationForm" class="accusation-form"><fieldset><legend>1. Who did it?</legend>'+choices("suspect",data.suspects.map(s=>[s.id,s.name+" — "+s.role]))+'</fieldset><fieldset><legend>2. Why did they do it?</legend>'+choices("motive",data.answers.motive)+'</fieldset><fieldset><legend>3. How did they do it?</legend>'+choices("method",data.answers.method)+'</fieldset><fieldset><legend>4. Choose exactly three supporting clues</legend>'+(state.discovered.length?state.discovered.map(id=>'<label class="choice"><input type="checkbox" name="evidence" value="'+id+'"><span>'+esc(ev(id).code+" — "+ev(id).title)+'</span></label>').join(""):'<p class="muted">Inspect evidence before submitting.</p>')+'<p id="proofCount" role="status" class="muted">0 / 3 selected</p></fieldset><button type="submit" class="button button-gold" '+(state.discovered.length<3?"disabled":"")+'>Submit answer →</button></form>';
  }
  function confirmation(title,message,action){$("confirmTitle").textContent=title;$("confirmText").textContent=message;confirmAction=action;$("confirmDialog").showModal()}
  function reset(){confirmation("Restart investigation?","This will erase the current case progress and notebook.",()=>{state=core.initial(data);notes.value="";activeEvidence=null;activeSuspect=null;evidenceFilter="All";render("brief",true);toast("New investigation started")})}
  $("cancelConfirm").addEventListener("click",()=>$("confirmDialog").close());
  $("acceptConfirm").addEventListener("click",()=>{$("confirmDialog").close();const action=confirmAction;confirmAction=null;action?.()});
  $("confirmDialog").addEventListener("cancel",()=>{confirmAction=null});
  $("resetCase").addEventListener("click",reset);
  $("workspaceNav").addEventListener("click",event=>{const b=event.target.closest("button[data-view]");if(b)render(b.dataset.view,true)});
  notes.value=state.notes;notes.addEventListener("input",()=>{state.notes=notes.value;save()});
  panel.addEventListener("click",event=>{
    const b=event.target.closest("button[data-action]");if(!b||b.disabled)return;
    const {action,id,delta,index,question,target,filter,pair}=b.dataset;
    switch(action){
      case "navigate":render(target,true);return;
      case "filter":evidenceFilter=filter;break;
      case "inspect":activeEvidence=id;frameIndex=0;frameSeen=new Set([0]);break;
      case "close-evidence":activeEvidence=null;break;
      case "frame":frameIndex+=Number(delta);frameSeen.add(frameIndex);break;
      case "collect":if(!state.result&&!state.discovered.includes(id)){state.discovered.push(id);toast("Evidence added to case file")}break;
      case "suspect":activeSuspect=id;break;
      case "close-suspect":activeSuspect=null;break;
      case "ask":if(!state.result&&!state.interviews.includes(id+":"+question))state.interviews.push(id+":"+question);break;
      case "move":{if(state.result)return;const i=Number(index),j=i+Number(delta);if(j>=0&&j<state.timeline.length)[state.timeline[i],state.timeline[j]]=[state.timeline[j],state.timeline[i]];break}
      case "unlink":if(!state.result)state.connections=state.connections.filter(x=>x!==pair);break;
      case "reset":reset();return;
      default:return;
    }
    render();
    const next=[...panel.querySelectorAll("button[data-action]")].find(x=>x.dataset.action===action&&x.dataset.id===id&&x.dataset.question===question&&x.dataset.index===index&&x.dataset.delta===delta&&!x.disabled);
    if(next)next.focus({preventScroll:true});else panel.focus({preventScroll:true});
  });
  panel.addEventListener("change",event=>{
    if(event.target.name!=="evidence")return;
    const checked=[...panel.querySelectorAll('input[name="evidence"]:checked')];
    if(checked.length>3){event.target.checked=false;toast("Choose exactly three exhibits")}
    $("proofCount").textContent=Math.min(checked.length,3)+" / 3 selected";
  });
  panel.addEventListener("submit",event=>{
    event.preventDefault();if(state.result)return;
    const form=event.target;
    if(form.id==="boardForm"){const a=$("linkA").value,b=$("linkB").value;if(!a||!b||a===b){toast("Choose two different exhibits");return}const p=core.pair(a,b);if(state.connections.includes(p)){toast("Connection already recorded");return}state.connections.push(p);render();toast("Connection added");return}
    if(form.id==="accusationForm"){const f=new FormData(form),a={suspect:f.get("suspect"),motive:f.get("motive"),method:f.get("method"),evidence:f.getAll("evidence")};if(a.evidence.length!==3){toast("Select exactly three supporting exhibits");return}confirmation("Close this investigation?","Your report will be graded and the solution revealed. To try again, restart the case.",()=>{try{state.result=core.grade(data,state,a);render("accuse",true)}catch(e){toast(e.message)}})}
  });
  render(state.result?"accuse":"brief");
})();
