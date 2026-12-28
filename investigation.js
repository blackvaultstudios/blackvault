"use strict";
(() => {
  const cases=window.BlackvaultCases, core=window.BlackvaultCore, i18n=window.BlackvaultI18n, tr=i18n.t, checkpoints=window.BlackvaultCheckpoints, lab=window.BlackvaultForensics, written=window.BlackvaultWritten, advanced=window.BlackvaultAdvanced;
  const requested=new URLSearchParams(location.search).get("case")||"missing-negative";
  if(!Object.hasOwn(cases,requested)){location.replace(i18n.url("index.html#cases"));return;}
  const data=i18n.localizeCase(cases[requested]), key="blackvault:"+data.number+":v1";
  const $=id=>document.getElementById(id);
  const panel=$("investigationPanel"), notes=$("notes");
  document.title=tr("{title} — BLACKVAULT Investigation",{title:data.title});
  $("caseHeaderNumber").textContent=tr("Case {n}",{n:data.number});
  $("caseHeaderTitle").textContent=data.title.toUpperCase();
  $("sidebarCaseNumber").textContent=tr("Case {n}",{n:data.number});
  $("sidebarLocation").textContent=data.location;
  let current="brief", evidenceFilter="All", activeEvidence=null, frameIndex=0, frameSeen=new Set(), activeSuspect=null, confirmAction=null, toastTimer;
  let state=core.initial(data), feedback={}, labFeedback={};
  try {const raw=localStorage.getItem(key);if(raw)state=core.normalize(data,JSON.parse(raw));}catch{}
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const ev=id=>data.evidence.find(e=>e.id===id);
  const suspect=id=>data.suspects.find(s=>s.id===id);
  const item=id=>data.timeline.find(t=>t.id===id);
  const icon=type=>({Document:"▤",Photograph:"▧",CCTV:"◉",Statement:"☷"}[type]||"▣");
  const toast=message=>{$("toast").textContent=tr(message);$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2700)};
  function save(){
    try{localStorage.setItem(key,JSON.stringify(state));$("saveStatus").textContent=tr("Progress saved on this device");}
    catch{$("saveStatus").textContent=tr("Storage unavailable — progress lasts until exit");}
    $("progressFill").style.width=100*state.discovered.length/data.evidence.length+"%";
    $("progressText").textContent=tr("{n} / {total} evidence inspected",{n:state.discovered.length,total:data.evidence.length});
    $("caseStatus").textContent=tr(state.result?"CASE CLOSED":"INVESTIGATION OPEN");
    $("noteCount").textContent=state.notes.length+" / 4000";
    $("checkpointProgress").textContent=state.result?tr("Case closed — review any stage"):tr("{n} / 5 checkpoints verified",{n:state.checkpoints.length});
  }
  function heading(label,title,description,badge=""){return '<header class="panel-heading"><div><div class="eyebrow">'+esc(tr(label))+'</div><h1>'+esc(tr(title))+'</h1><p>'+esc(tr(description))+'</p></div>'+(badge?'<span class="tag">'+esc(tr(badge))+'</span>':"")+'</header>'}
  function button(label,action,extra="",className="button button-quiet"){return '<button type="button" class="'+className+'" data-action="'+action+'" '+extra+'>'+esc(tr(label))+'</button>'}
  function render(view=current,focus=false){
    if(!core.canOpen(state,view)){toast("Verify the previous checkpoint first.");return}
    const sameStage=view===current;
    const history=panel.querySelectorAll(".checkpoint-history")[0];
    const historyOpen=sameStage&&!!history?.open;
    const openReviews=sameStage&&history?[...history.querySelectorAll("[data-history-stage][open]")].map(el=>el.dataset.historyStage):null;
    current=view;
    document.querySelectorAll("#workspaceNav button").forEach(b=>{
      const selected=b.dataset.view===current, locked=!core.canOpen(state,b.dataset.view);
      b.classList.toggle("selected",selected);
      b.classList.toggle("verified-stage",state.checkpoints.includes(b.dataset.view));
      b.classList.toggle("locked-stage",locked);b.disabled=locked;
      b.setAttribute("aria-current",selected?"page":"false");
      b.setAttribute("aria-disabled",String(locked));
    });
    const views={brief,evidence,suspects,timeline,board,accuse};
    panel.innerHTML=checkpointHistory(historyOpen,openReviews)+views[current]()+checkpointPanel();
    if(current==="accuse"&&!state.result)panel.querySelectorAll("#accusationForm [name]").forEach(el=>{el.value=state.reportDraft[el.name]||""});
    if(focus){panel.focus({preventScroll:true});if(innerWidth<=650)panel.scrollIntoView({block:"start",behavior:"instant"});else window.scrollTo(0,0)}
    if(current==="evidence"&&activeEvidence)setupCamera();
    save();
  }
  function checkpointPanel(){
    if(state.result||current==="accuse"||(current==="evidence"&&activeEvidence)||(current==="suspects"&&activeSuspect))return "";
    const idx=core.checkpointStages.indexOf(current), next=core.stages[idx+1];
    const nextLabel={brief:"Start: inspect evidence",evidence:"Next: interview suspects",suspects:"Next: order the timeline",timeline:"Next: connect clues",board:"Next: submit your answer"}[current];
    const q=checkpoints.question(data.id,current,i18n.lang), challenge=advanced.challenge(data.id,current,i18n.lang), passed=state.checkpoints.includes(current), ready=core.stageReady(data,state,current), failed=feedback[current]==="wrong";
    const header='<div class="checkpoint-kicker">'+esc(tr("Checkpoint {n} of 5",{n:idx+1}))+'</div>';
    if(passed){
      const answer=q?'<p class="confirmed-answer"><strong>'+esc(tr("Correct answer:"))+'</strong> '+esc(q.options[q.correct])+'</p><p>'+esc(q.explanation)+'</p>'+(challenge?'<p class="confirmed-answer"><strong>'+esc(challenge.prompt)+'</strong> '+esc(challenge.answer)+'</p>':""):'<p>'+esc(tr(current==="timeline"?"All events are in the correct chronological order.":"All four required evidence connections are correct."))+'</p>';
      return '<section class="checkpoint checkpoint-passed" id="checkpointPanel" tabindex="-1">'+header+'<h2>✓ '+esc(tr("Checkpoint verified"))+'</h2>'+answer+button(nextLabel,"navigate",'data-target="'+next+'"',"button button-gold")+'</section>';
    }
    let html='<section class="checkpoint" id="checkpointPanel" tabindex="-1">'+header+'<h2>'+esc(tr("Check your deduction"))+'</h2><p>'+esc(tr("Verify this step before moving on. Incorrect attempts reduce your accuracy score."))+'</p>';
    if(!ready){
      const requirement=current==="evidence"?tr("Inspect every clue to unlock the question. ({n}/{total})",{n:state.discovered.length,total:data.evidence.length}):tr("Ask every suspect question to unlock the checkpoint. ({n}/{total})",{n:state.interviews.length,total:data.suspects.reduce((n,s)=>n+s.questions.length,0)});
      return html+'<p class="checkpoint-wait">'+esc(requirement)+'</p></section>';
    }
    if(failed){
      html+='<div class="checkpoint-feedback" role="status"><strong>'+esc(tr("Not quite — try again"))+'</strong><p>'+esc(tr("Review the case materials and try again. No answers are revealed."))+'</p></div>';
    }
    html+='<form id="checkpointForm" class="checkpoint-form">';
    if(q){
      html+='<fieldset><legend>'+esc(q.question)+'</legend>'+typed("checkpointAnswer","Write your deduction",true)+'</fieldset>'+(challenge?'<fieldset><legend>'+esc(challenge.prompt)+'</legend>'+typed("advancedAnswer","Enter the exact answer")+'</fieldset>':"");
    }else html+='<p>'+esc(tr(current==="timeline"?"When every event is in order, check your timeline.":"Match all four facts above, then check your connections. Only those four pairs are required."))+'</p>';
    return html+'<div class="checkpoint-actions"><button class="button button-gold" type="submit">'+esc(tr(q?"Check my answer":current==="timeline"?"Check timeline":"Check connections"))+'</button>'+(current!=="brief"?button("Review previous answers","review-history"):"")+'</div></form></section>';
  }
  function checkpointHistory(open=false,openReviews=null){
    const previous=core.checkpointStages.filter(stage=>core.stages.indexOf(stage)<core.stages.indexOf(current)&&state.checkpoints.includes(stage));
    if(!previous.length)return "";
    const titles={brief:"Briefing",evidence:"Evidence",suspects:"Suspects",timeline:"Timeline",board:"Connect clues"};
    const reversed=[...previous].reverse();
    const entries=reversed.map((stage,i)=>{
      const q=checkpoints.question(data.id,stage,i18n.lang), challenge=advanced.challenge(data.id,stage,i18n.lang);
      let content;
      if(q)content='<p class="history-question">'+esc(q.question)+'</p><p class="history-answer"><strong>'+esc(tr("Correct answer:"))+'</strong> '+esc(q.options[q.correct])+'</p><p class="history-explanation">'+esc(q.explanation)+'</p>'+(challenge?'<p><strong>'+esc(challenge.prompt)+'</strong> '+esc(challenge.answer)+'</p>':"");
      else if(stage==="timeline")content='<p class="history-question">'+esc(tr("Verified chronological order"))+'</p><ol class="history-list">'+data.timeline.map(t=>'<li><bdi class="history-time">'+esc(t.time)+'</bdi> '+esc(t.label)+'</li>').join("")+'</ol>';
      else content='<p class="history-question">'+esc(tr("Verified evidence connections"))+'</p><ul class="history-list">'+data.links.map(l=>'<li><strong>'+esc(ev(l.a).code+" "+ev(l.a).title)+' ↔ '+esc(ev(l.b).code+" "+ev(l.b).title)+'</strong><span>'+esc(l.reason)+'</span></li>').join("")+'</ul>';
      const expanded=openReviews?openReviews.includes(stage):i===0;
      return '<details class="history-entry" data-history-stage="'+stage+'" '+(expanded?"open":"")+'><summary><span>'+esc(tr("Checkpoint {n} — {stage}",{n:core.stages.indexOf(stage)+1,stage:tr(titles[stage])}))+'</span><span class="history-verified">✓ '+esc(tr("Verified"))+'</span></summary><div class="history-content">'+content+'</div></details>';
    }).join("");
    return '<details class="checkpoint-history" '+(open?"open":"")+'><summary><span class="history-title">'+esc(tr("Review previous checkpoint answers"))+'</span><span class="history-count">'+previous.length+'</span></summary><div class="history-body"><p>'+esc(tr("Only checkpoints you have verified are shown here. Use them to help with the current stage."))+'</p>'+entries+(!state.result&&((current!=="evidence"||!activeEvidence)&&(current!=="suspects"||!activeSuspect))?button("Return to current checkpoint","return-checkpoint"):"")+'</div></details>';
  }
  function boardPromptList(){
    if(state.result)return "";
    const prompts=checkpoints.prompts(data.id,i18n.lang);
    return '<section class="board-prompts"><h2>'+esc(tr("Four connections to find"))+'</h2><p>'+esc(tr("For each fact, connect the two records that establish it."))+'</p><ol>'+prompts.map(prompt=>'<li>'+esc(prompt)+'</li>').join("")+'</ol></section>';
  }
  function brief(){return heading(tr("CASE BRIEF / BV-{n}",{n:data.number}),data.title,data.category+" • "+tr("Solo investigation")+" • "+data.difficulty+" • "+data.duration,state.result?"CASE CLOSED":"ACTIVE FILE")+
    '<div class="brief-visual" data-art="'+esc(data.art)+'" role="img" aria-label="'+esc(data.location)+'"><div><span>'+esc(tr("CASE LOCATION"))+'</span><strong>'+esc(data.location)+'</strong></div></div>'+
    '<section class="dossier"><h2>'+esc(tr("Incident report"))+'</h2><p>'+esc(data.briefing)+'</p><h2>'+esc(tr("Investigation objective"))+'</h2><p>'+esc(data.objective)+'</p><div class="case-guide"><h2>'+esc(tr("How to solve this case"))+'</h2><ol><li>'+esc(tr("Inspect all {n} pieces of evidence.",{n:data.evidence.length}))+'</li><li>'+esc(tr("Interview the {n} suspects.",{n:data.suspects.length}))+'</li><li>'+esc(tr("Put events in chronological order."))+'</li><li>'+esc(tr("Connect clues that support the same conclusion."))+'</li><li>'+esc(tr("Choose the culprit, motive, method and three supporting clues."))+'</li></ol><p>'+esc(tr("Verify each stage to unlock the next. You can revisit earlier stages anytime."))+'</p></div></section>'+(state.result?'<div class="brief-actions">'+button("Review result","navigate",'data-target="accuse"',"button button-gold")+'</div>':"")}
  function labGroup(id){return lab.exhibit(data.id,id,i18n.lang)}
  function canCollect(e){return !!e&&!state.result&&(!e.frames||frameSeen.size===e.frames.length)&&(!labGroup(e.id)||state.forensics.includes(e.id))}
  function cameraTranscript(e){
    const f=e.frames[frameIndex];
    return '<h3>'+esc(tr("Retained camera records"))+'</h3><div class="cctv-screen"><div class="cam-meta">'+esc(tr("CCTV / {time} / RETAINED FRAME",{time:f.time}))+'</div><p>'+esc(f.caption)+'</p><div class="cam-meta">'+esc(tr("ARCHIVE TRANSCRIPT · FRAME {n} OF {total}",{n:frameIndex+1,total:e.frames.length}))+'</div></div><div class="frame-control">'+button("← Previous","frame",'data-delta="-1" '+(!frameIndex?"disabled":""))+'<span>'+esc(tr("{n} / {total} reviewed",{n:frameSeen.size,total:e.frames.length}))+'</span>'+button("Next →","frame",'data-delta="1" '+(frameIndex===e.frames.length-1?"disabled":""))+'</div>';
  }
  function cameraPlayer(e){
    return '<section class="camera-player"><h3>'+esc(tr("Camera playback"))+'</h3><div class="camera-monitor"><video id="cctvVideo" class="evidence-video" controls playsinline preload="metadata" aria-label="'+esc(tr("Fictional CCTV reconstruction"))+'"><source src="'+esc(e.video)+'" type="video/mp4">'+esc(tr("Your browser does not support video playback."))+'</video></div><div class="camera-toolbar">'+button("Replay clip","video-replay")+button("Back 5s","video-back")+button("Forward 5s","video-forward")+'<label class="camera-speed">'+esc(tr("Playback speed"))+'<select id="cameraRate"><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label><output id="cameraTime" dir="ltr">0:00 / --:--</output></div><div id="cameraError" class="camera-error" hidden role="status">'+esc(tr("Video could not load. Retry or review the retained records below."))+' '+button("Retry video","video-retry")+'</div><p class="clip-caption">'+esc(e.videoCaption||tr("Fictional CCTV reconstruction"))+'</p><p class="muted">'+esc(tr("The short reconstruction and the archive records are separate: review every retained record."))+'</p></section>';
  }
  function getVideo(){return panel.querySelectorAll("video#cctvVideo")[0]}
  function setupCamera(){
    const video=getVideo();if(!video)return;
    const fmt=n=>Number.isFinite(n)?Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0"):"--:--";
    const update=()=>{if(getVideo()===video&&$("cameraTime"))$("cameraTime").textContent=fmt(video.currentTime)+" / "+fmt(video.duration)};
    for(const event of ["timeupdate","loadedmetadata","durationchange","seeked"])video.addEventListener(event,update);
    const fail=()=>{if(getVideo()===video&&$("cameraError"))$("cameraError").hidden=false};
    video.addEventListener("error",fail);video.querySelector("source")?.addEventListener("error",fail);
    $("cameraRate").addEventListener("change",()=>{video.playbackRate=Number($("cameraRate").value)});
    update();
  }
  function cameraAction(action){
    const video=getVideo();if(!video)return;
    if(action==="video-retry"){$("cameraError").hidden=true;video.load();return}
    if(action==="video-replay"){video.currentTime=0;video.play().catch(()=>{});return}
    if(Number.isFinite(video.duration))video.currentTime=Math.max(0,Math.min(video.duration,video.currentTime+(action==="video-back"?-5:5)));
  }
  function labPanel(e,group){
    const order=lab.order(data.id,e.id,state.choiceSeed,core), done=state.forensics.includes(e.id), correctNumber=order.indexOf(group.correct)+1;
    const kind=tr(group.kind==="finger"?"FINGERPRINT ANALYSIS":"FOOTWEAR IMPRESSION");
    const instruction=tr(group.kind==="finger"?"Tap any image to examine it at full size. Compare the ridge flow and interruptions to the reference cards.":"Tap any image to examine it at full size. Compare the tread shapes and spacing with the reference cards.");
    const imageButton=(src,label)=>'<button type="button" class="lab-scan" data-action="lab-zoom" data-src="'+esc(src)+'" data-label="'+esc(label)+'" aria-label="'+esc(tr("Open enlarged image")+": "+label)+'"><img src="'+esc(src)+'" alt="'+esc(label)+'" width="320" height="400" loading="lazy"><span>'+esc(label)+' <b aria-hidden="true">⤢</b></span></button>';
    return '<section class="lab-panel"><div class="lab-header"><div><div class="eyebrow">'+esc(kind)+'</div><h3>'+esc(tr("Forensic laboratory"))+'</h3></div><span class="lab-badge">'+esc(tr("Fictional laboratory sample"))+'</span></div><p>'+esc(group.site)+'</p><details class="lab-report"><summary>'+esc(tr("Written lab report"))+'</summary><p>'+esc(group.report)+'</p></details><p class="lab-instruction">'+esc(instruction)+'</p><div class="lab-comparison"><div class="lab-trace">'+imageButton(lab.image(group.kind,group.correct,true),tr("Questioned trace"))+'</div><div class="lab-references">'+order.map((ref,i)=>imageButton(lab.image(group.kind,ref),tr("Reference {n}",{n:String(i+1).padStart(2,"0")}))).join("")+'</div></div>'+
      (done?'<div class="lab-result" role="status"><strong>✓ '+esc(tr("Comparison verified"))+'</strong><p>'+esc(tr("Consistent with {reference}: {identity}.",{reference:String(correctNumber).padStart(2,"0"),identity:group.identity}))+'</p><p>'+esc(tr("A compatible pattern does not prove who left it, when it was deposited, or who committed the crime."))+'</p></div>':state.result?'<p class="muted">'+esc(tr("Use the original case records alongside this fictional lab exercise."))+'</p>':'<form id="labForm"><fieldset><legend>'+esc(tr("Which reference is consistent with the trace?"))+'</legend><div class="lab-choices">'+typed("labAnswer","Enter the matching reference number")+'</div></fieldset>'+(labFeedback[e.id]?'<p class="lab-failure" role="status">'+esc(tr("Comparison not verified. Examine the images again."))+'</p>':'')+'<button type="submit" class="button button-gold">'+esc(tr("Verify comparison"))+'</button></form>')+'</section>';
  }
  function evidence(){
    const types=["All",...new Set(data.evidence.map(e=>e.type))];
    let html=heading("EVIDENCE ARCHIVE","Examine the records","Open each clue and inspect its records. Review CCTV footage and verify forensic comparisons before collecting the clue.",tr("{n} / {total} COLLECTED",{n:state.discovered.length,total:data.evidence.length}));
    if(activeEvidence){const e=ev(activeEvidence);const done=state.discovered.includes(e.id);html+='<section class="evidence-detail" aria-label="'+esc(tr("Selected evidence"))+'">'+button("← All evidence","close-evidence")+'<div class="evidence-meta" style="margin-top:18px"><span>'+esc(e.code+" / "+tr(e.type))+'</span><span>'+esc(e.source)+'</span></div><h2>'+esc(e.title)+'</h2><p>'+esc(e.summary)+'</p>';
      if(e.frames){if(e.video)html+=cameraPlayer(e);html+='<div id="cctvTranscript" aria-live="polite">'+cameraTranscript(e)+'</div>'}
      if(e.image)html+='<figure class="source-exhibit"><a href="'+esc(e.image)+'" target="_blank" rel="noopener"><img src="'+esc(e.image)+'" alt="'+esc(e.title)+'"></a><figcaption>'+esc(tr("Synthetic evidence illustration — open to enlarge"))+'</figcaption></figure>';
      html+='<div class="record-paper">'+esc(e.detail)+'</div>';
      const group=labGroup(e.id);
      if(group)html+=labPanel(e,group);
      if(!done&&group&&!state.forensics.includes(e.id))html+='<p class="muted">'+esc(tr("Inspect the lab sample before collecting this clue."))+'</p>';
      html+=(done?'<p class="finding"><strong>'+esc(tr("Recorded observation:"))+'</strong> '+esc(state.result?e.finding:tr("Exhibit filed. Cross-reference the primary record with other exhibits."))+'</p><div class="brief-actions">'+button("Back to evidence list","close-evidence","","button button-gold")+'</div>':'<div class="brief-actions">'+button("Mark inspected","collect",'id="collectEvidence" data-id="'+e.id+'" '+(!canCollect(e)?"disabled":""),"button button-gold")+'</div>')+'</section>';
      return html;
    }
    html+='<div class="evidence-tools" aria-label="'+esc(tr("Evidence filters"))+'">'+types.map(t=>button(t,"filter",'data-filter="'+t+'" aria-pressed="'+(t===evidenceFilter)+'"',t===evidenceFilter?"active":"")).join("")+'</div><div class="evidence-grid">';
    html+=data.evidence.filter(e=>evidenceFilter==="All"||e.type===evidenceFilter).map(e=>'<article class="evidence-card"><div class="evidence-meta"><span>'+esc(e.code+" / "+tr(e.type))+'</span><span>'+esc(e.time)+'</span></div><div class="evidence-icon">'+icon(e.type)+'</div><h2>'+esc(e.title)+'</h2><p>'+esc(e.summary)+'</p>'+(state.discovered.includes(e.id)?'<span class="tag done">'+esc(tr("✓ INSPECTED"))+'</span>':'<span class="tag">'+esc(tr("UNREVIEWED"))+'</span>')+(labGroup(e.id)?'<div class="lab-card-tag">'+esc(tr(state.forensics.includes(e.id)?"Verified lab exhibit":"Lab comparison"))+'</div>':"")+button("Open clue →","inspect",'data-id="'+e.id+'"')+'</article>').join("")+'</div>';
    return html;
  }
  function suspects(){
    let html=heading("INTERROGATION ROOM","Question the suspects","Choose a suspect, then tap each question to reveal their answer. Compare their story with your clues.",tr("{n} / {total} QUESTIONS",{n:state.interviews.length,total:data.suspects.reduce((n,s)=>n+s.questions.length,0)}));
    if(activeSuspect){const s=suspect(activeSuspect);return html+'<div class="evidence-detail">'+button("← All suspects","close-suspect")+'<div class="dossier-top" style="margin-top:20px"><div class="initials">'+esc(s.initials)+'</div><div><h2>'+esc(s.name)+'</h2><p>'+esc(s.role)+'</p></div></div><p><strong>'+esc(tr("Possible motive:"))+'</strong> '+esc(s.motive)+'</p><p><strong>'+esc(tr("Claimed alibi:"))+'</strong> '+esc(s.alibi)+'</p><div class="question-list">'+s.questions.map((q,i)=>'<div>'+button(q.q,"ask",'data-id="'+s.id+'" data-question="'+i+'" aria-expanded="'+state.interviews.includes(s.id+":"+i)+'"',"question-button")+(state.interviews.includes(s.id+":"+i)?'<p class="answer"><small>'+esc(tr("RECORDED RESPONSE"))+'</small>'+esc(q.a)+'</p>':"")+'</div>').join("")+'</div></div>'}
    return html+'<div class="suspect-grid">'+data.suspects.map(s=>'<article class="suspect-card"><div class="dossier-top"><div class="initials">'+esc(s.initials)+'</div><div><h2>'+esc(s.name)+'</h2><p>'+esc(s.role)+'</p></div></div><p><strong>'+esc(tr("Possible motive:"))+'</strong> '+esc(s.motive)+'</p><p><strong>'+esc(tr("Claimed alibi:"))+'</strong> '+esc(s.alibi)+'</p><p>'+esc(tr("{n} / {total} questions completed",{n:state.interviews.filter(x=>x.startsWith(s.id+":")).length,total:s.questions.length}))+'</p>'+button("Interview suspect →","suspect",'data-id="'+s.id+'"')+'</article>').join("")+'</div>';
  }
  function timeline(){return heading("CHRONOLOGY","Reconstruct the sequence","Use ↑ and ↓ to reconstruct the sequence. Return to the evidence to find each event’s time.")+'<ol class="timeline-list">'+state.timeline.map((id,i)=>{const t=item(id),seen=state.discovered.includes(t.evidence);return '<li class="timeline-item"><span class="timeline-number">'+String(i+1).padStart(2,"0")+'</span><div><strong>'+esc(t.label)+'</strong><small>'+ ((state.result||state.checkpoints.includes("timeline"))?esc(t.time):esc(tr("Cross-reference {code}",{code:ev(t.evidence).code})))+'</small></div><div class="timeline-buttons">'+button("↑","move",'data-index="'+i+'" data-delta="-1" aria-label="'+esc(tr("Move {event} earlier",{event:t.label}))+'" '+(!i||state.result?"disabled":""),"")+button("↓","move",'data-index="'+i+'" data-delta="1" aria-label="'+esc(tr("Move {event} later",{event:t.label}))+'" '+(i===state.timeline.length-1||state.result?"disabled":""),"")+'</div></li>'}).join("")+'</ol><p class="muted">'+esc(tr("Your sequence is saved automatically. It will be assessed when you close the case."))+'</p>'}
  function board(){
    
    return heading("DEDUCTION BOARD","Connect the evidence","Choose two inspected clues that support the same fact, then connect them.",tr("{n} CONNECTIONS",{n:state.connections.length}))+boardPromptList()+
    (state.discovered.length<2?'<div class="empty-info">'+esc(tr("Inspect at least two evidence items to create your first link."))+' '+button("Open evidence archive","navigate",'data-target="evidence"')+'</div>':state.result?"":'<form id="boardForm" class="inset-panel board-form"><h2>'+esc(tr("Create a connection"))+'</h2><div class="field"><label for="linkA">'+esc(tr("First clue"))+'</label><input id="linkA" required placeholder="E-01" autocomplete="off"></div><div class="field"><label for="linkB">'+esc(tr("Second clue"))+'</label><input id="linkB" required placeholder="E-02" autocomplete="off"></div><button class="button button-gold" type="submit">'+esc(tr("Connect clues"))+'</button></form>')+'<section style="margin-top:20px"><h2>'+esc(tr("Saved connections"))+'</h2>'+(state.connections.length?state.connections.map(pair=>{const [a,b]=pair.split("|");return '<div class="connection-item"><strong>'+esc(ev(a).code+" "+ev(a).title)+' <span class="gold"> ↔ </span> '+esc(ev(b).code+" "+ev(b).title)+'</strong>'+(state.result?"":button("Remove","unlink",'data-pair="'+pair+'"',"subtle-button"))+'</div>'}).join(""):'<p class="muted">'+esc(tr("No connections yet."))+'</p>')+'</section>'}
  function typed(name,label,multi=false){return '<label class="written-label">'+esc(tr(label))+(multi?'<textarea name="'+name+'" required maxlength="1000" rows="3" class="written-input"></textarea>':'<input name="'+name+'" required maxlength="1000" autocomplete="off" class="written-input">')+'</label>'}
  function accuse(){
    if(state.result){const r=state.result;const labels=r.written?{theory:["Correct suspect, motive and method",45],timeline:["Timeline accuracy",10],deduction:["Valid evidence connections",15],proof:["Supporting exhibits",20],accuracy:["Checkpoint accuracy",10]}:{theory:["Correct suspect, motive and method",60],discoveries:["Evidence collected",10],interviews:["Interviews conducted",5],timeline:["Timeline accuracy",10],deduction:["Valid evidence connections",9],proof:["Supporting exhibits",6]};
      return heading("CASE RESOLUTION",r.solved?"Case solved":"Case closed — theory incomplete","Your conclusion has been assessed against the complete investigation.")+'<div class="result-hero"><div class="result-score">'+r.score+'<span> / 100</span></div>'+(r.rank?'<p>'+esc(tr({master:"Master Detective",senior:"Senior Investigator",detective:"Detective",rookie:"Rookie"}[r.rank]))+'</p>':"")+'<h2>'+ esc(tr(r.solved?"The truth has been uncovered.":"Some parts of your theory were incorrect."))+'</h2><p>'+esc(data.solution.explanation)+'</p></div><div class="inset-panel"><h2>'+esc(tr("Investigation breakdown"))+'</h2><ul class="score-list">'+Object.entries(labels).map(([k,[label,max]])=>'<li><span>'+esc(tr(label))+'</span><strong>'+r.parts[k]+' / '+max+'</strong></li>').join("")+'</ul><h2>'+esc(tr("Your theory"))+'</h2><p>'+esc(tr("Suspect:"))+' '+esc(tr(r.correct.suspect?"Correct":"Incorrect"))+' · '+esc(tr("Motive:"))+' '+esc(tr(r.correct.motive?"Correct":"Incorrect"))+' · '+esc(tr("Method:"))+' '+esc(tr(r.correct.method?"Correct":"Incorrect"))+'</p><h2>'+esc(tr("Key deductions"))+'</h2><ul>'+data.links.map(l=>'<li>'+esc(ev(l.a).code+" + "+ev(l.b).code+" — "+l.reason)+'</li>').join("")+'</ul></div><div class="brief-actions"><a class="button button-gold" href="'+esc(i18n.url("index.html#cases"))+'">'+esc(tr("RETURN TO CASE LIBRARY"))+'</a>'+button("Replay case","reset")+'</div>'}
    return heading("FINAL REPORT","Make your accusation","Write who did it, why, how, and three supporting exhibit codes. Your score and the solution appear after you submit.")+'<form id="accusationForm" class="accusation-form"><fieldset><legend>'+esc(tr("1. Who did it?"))+'</legend>'+typed("suspect","Write the suspect’s name")+'</fieldset><fieldset><legend>'+esc(tr("2. Why did they do it?"))+'</legend>'+typed("motive","Describe the motive",true)+'</fieldset><fieldset><legend>'+esc(tr("3. How did they do it?"))+'</legend>'+typed("method","Describe the method",true)+'</fieldset><fieldset><legend>'+esc(tr("4. Choose exactly three supporting clues"))+'</legend>'+typed("evidence","Write three exhibit codes separated by commas")+'</fieldset><button type="submit" class="button button-gold" '+(state.discovered.length<3?"disabled":"")+'>'+esc(tr("Submit answer →"))+'</button>'+(!state.result?button("Review previous answers","review-history"):"")+'</form>';
  }
  function confirmation(title,message,action){$("confirmTitle").textContent=tr(title);$("confirmText").textContent=tr(message);confirmAction=action;$("confirmDialog").showModal()}
  function reset(){confirmation("Restart investigation?","This will erase the current case progress and notebook.",()=>{state=core.initial(data);feedback={};labFeedback={};notes.value="";activeEvidence=null;activeSuspect=null;evidenceFilter="All";render("brief",true);toast("New investigation started")})}
  $("closeLabImage").addEventListener("click",()=>$("labImageDialog").close());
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
      case "review-history":{const review=panel.querySelectorAll(".checkpoint-history")[0];if(review){review.open=true;review.scrollIntoView({block:"start",behavior:"instant"});review.querySelector("summary")?.focus({preventScroll:true});}return}
      case "return-checkpoint":{const target=$("checkpointPanel")||$("accusationForm");if(target){target.scrollIntoView({block:"start",behavior:"instant"});target.querySelector("button,input")?.focus({preventScroll:true});}return}
      case "filter":evidenceFilter=filter;break;
      case "inspect":activeEvidence=id;frameIndex=0;frameSeen=new Set([0,...(state.cameraFrames[id]||[])]);if(ev(id)?.frames)state.cameraFrames[id]=[...frameSeen];break;
      case "close-evidence":activeEvidence=null;break;
      case "frame":{
        const e=ev(activeEvidence),next=frameIndex+Number(delta);if(!e?.frames||next<0||next>=e.frames.length)return;
        frameIndex=next;frameSeen.add(frameIndex);state.cameraFrames[e.id]=[...frameSeen];save();
        $("cctvTranscript").innerHTML=cameraTranscript(e);
        $("collectEvidence")?.toggleAttribute?.("disabled",!canCollect(e));return;
      }
      case "video-replay":case "video-back":case "video-forward":case "video-retry":cameraAction(action);return;
      case "lab-zoom":$("labLargeImage").src=b.dataset.src;$("labLargeImage").alt=b.dataset.label;$("labImageTitle").textContent=b.dataset.label;$("labImageDialog").showModal();return;
      case "collect":if(activeEvidence===id&&canCollect(ev(id))&&!state.discovered.includes(id)){state.discovered.push(id);toast("Evidence added to case file")}break;
      case "suspect":activeSuspect=id;break;
      case "close-suspect":activeSuspect=null;break;
      case "ask":if(!state.result&&!state.interviews.includes(id+":"+question))state.interviews.push(id+":"+question);break;
      case "move":{if(state.result)return;const i=Number(index),j=i+Number(delta);if(j>=0&&j<state.timeline.length){[state.timeline[i],state.timeline[j]]=[state.timeline[j],state.timeline[i]];core.invalidateFrom(state,"timeline");delete feedback.timeline;delete feedback.board;}break}
      case "unlink":if(!state.result){state.connections=state.connections.filter(x=>x!==pair);core.invalidateFrom(state,"board");delete feedback.board;}break;
      case "reset":reset();return;
      default:return;
    }
    render(current,["inspect","close-evidence","suspect","close-suspect"].includes(action));
    const next=[...panel.querySelectorAll("button[data-action]")].find(x=>x.dataset.action===action&&x.dataset.id===id&&x.dataset.question===question&&x.dataset.index===index&&x.dataset.delta===delta&&!x.disabled);
    if(next)next.focus({preventScroll:true});else panel.focus({preventScroll:true});
  });
  panel.addEventListener("input",event=>{
    const el=event.target;if(el.form?.id==="accusationForm"&&["suspect","motive","method","evidence"].includes(el.name)){state.reportDraft[el.name]=el.value.slice(0,1000);save()}
  });
  panel.addEventListener("submit",event=>{
    event.preventDefault();if(state.result)return;
    const form=event.target;
    if(form.id==="labForm"){
      const group=labGroup(activeEvidence);if(!group)return;
      const number=Number(String(new FormData(form).get("labAnswer")).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)));const order=lab.order(data.id,activeEvidence,state.choiceSeed,core);const valid=Number.isInteger(number)&&lab.verify(state,data.id,activeEvidence,order[number-1]);if(!valid)state.failedAttempts++;
      labFeedback[activeEvidence]=!valid;render();return;
    }
    if(form.id==="checkpointForm"){
      const q=checkpoints.question(data.id,current,i18n.lang), answer=q?new FormData(form).get("checkpointAnswer"):null;
      const result=core.verifyCheckpoint(data,state,current,q?(written.checkpoint(data.id,current,answer)&&advanced.verify(data.id,current,new FormData(form).get("advancedAnswer"))?0:-1):null,q?0:undefined);if(result.reason==="wrong")state.failedAttempts++;
      feedback[current]=result.reason;
      if(result.reason==="incomplete"){toast("Finish this stage before checking.");return}
      if(result.reason==="locked"){toast("Verify the previous checkpoint first.");return}
      render();const check=$("checkpointPanel");check.focus({preventScroll:true});check.scrollIntoView({block:"nearest",behavior:"instant"});return;
    }
    if(form.id==="boardForm"){const idFor=code=>data.evidence.find(e=>e.code.toUpperCase()===String(code).trim().toUpperCase())?.id;const a=idFor($("linkA").value),b=idFor($("linkB").value);if(!a||!b||a===b){toast("Choose two different exhibits");return}const p=core.pair(a,b);if(state.connections.includes(p)){toast("Connection already recorded");return}state.connections.push(p);core.invalidateFrom(state,"board");delete feedback.board;render();toast("Connection added");return}
    if(form.id==="accusationForm"){if(!core.canOpen(state,"accuse")){toast("Verify the previous checkpoint first.");return}const f=new FormData(form),a={suspect:f.get("suspect"),motive:f.get("motive"),method:f.get("method"),evidence:written.evidenceIds(data,f.get("evidence"))};if(!a.evidence||a.evidence.length!==3){toast("Select exactly three supporting exhibits");return}confirmation("Close this investigation?","Your report will be graded and the solution revealed. To try again, restart the case.",()=>{try{const correct=Object.fromEntries(["suspect","motive","method"].map(k=>[k,written.report(data,k,a[k])]));state.result=core.gradeWritten(data,state,a,correct);state.reportDraft={};render("accuse",true)}catch(e){toast(e.message)}})}
  });
  render(state.result?"accuse":core.stages[Math.min(state.checkpoints.length,core.stages.length-1)]);
})();

