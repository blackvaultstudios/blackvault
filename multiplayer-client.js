"use strict";
(()=>{
 const $=id=>document.getElementById(id),root=$("mp"),i18n=window.BlackvaultI18n,ar=i18n.isArabic,t=(en,arabic)=>ar?arabic:en;
 const cases=window.BlackvaultCases,core=window.BlackvaultCore,qs=window.BlackvaultCheckpoints,lab=window.BlackvaultForensics,advanced=window.BlackvaultAdvanced;
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const stages=core.stages,names=[t("Briefing","الملخص"),t("Evidence","الأدلة"),t("Interviews","الاستجوابات"),t("Timeline","التسلسل الزمني"),t("Connections","ربط الأدلة"),t("Final report","التقرير النهائي")];
 const b=(label,act,attrs="",primary=false)=>'<button type="button" '+(primary?'class="primary" ':'')+'data-act="'+act+'" '+attrs+'>'+esc(label)+'</button>';
 const field=(name,label,placeholder="",area=false)=>'<label>'+esc(label)+(area?'<textarea name="'+name+'" maxlength="1000" required placeholder="'+esc(placeholder)+'"></textarea>':'<input name="'+name+'" maxlength="1000" required autocomplete="off" placeholder="'+esc(placeholder)+'">')+'</label>';
 let room=null,token="",current="brief",busy=false,rendered=-1,noticeTimer,activeCode=new URLSearchParams(location.search).get("room")||"";
 const store="blackvault:rooms:v8:";
 const loadSession=code=>{try{return sessionStorage.getItem(store+code)||""}catch{return ""}};
 const savedSession=code=>{try{return localStorage.getItem(store+code)||""}catch{return ""}};
 const saveSession=(code,value)=>{try{sessionStorage.setItem(store+code,value);localStorage.setItem(store+code,value)}catch{}};
 const forgetSession=code=>{try{sessionStorage.removeItem(store+code);if(localStorage.getItem(store+code)===token)localStorage.removeItem(store+code);sessionStorage.removeItem(store+code+":draft")}catch{}};
 const readDraft=()=>{try{return JSON.parse(sessionStorage.getItem(store+activeCode+":draft")||"{}")}catch{return {}}};
 const saveDraft=()=>{try{sessionStorage.setItem(store+activeCode+":draft",JSON.stringify({...readDraft(),...draft()}))}catch{}};
 const notify=msg=>{$("mp-message").textContent=msg;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{$("mp-message").textContent=""},5500)};
 const errorText={wrong:t("Incorrect. Review the evidence and try again.","إجابة غير صحيحة. راجع الأدلة وحاول مجدداً."),rate_limited:t("Too many requests. Wait a moment and retry.","طلبات كثيرة. انتظر قليلاً ثم حاول مجدداً."),stale:t("Another detective updated the case. Review the latest state and try again.","حدّث محقق آخر الملف. راجع آخر التغييرات وحاول مجدداً."),locked:t("Verify the previous checkpoint first.","تحقق من المرحلة السابقة أولاً."),full:t("This room already has six detectives.","تضم الغرفة ستة محققين بالفعل."),closed:t("The case is already closed.","أُغلقت القضية."),incomplete:t("Finish reviewing the required records first.","أكمل مراجعة السجلات المطلوبة أولاً."),proof:t("Enter three distinct inspected exhibit codes.","أدخل ثلاثة رموز مختلفة لأدلة تم فحصها."),host_only:t("Only the host can close the case.","يمكن للمضيف فقط إغلاق القضية."),not_found:t("Room unavailable or expired.","الغرفة غير متاحة أو انتهت صلاحيتها."),unauthorized:t("Session unavailable. Rejoin with the room code.","الجلسة غير متاحة. انضم مجدداً برمز الغرفة.")};
 const error=e=>notify(errorText[e.message]||t("Connection or input error. Check your connection and try again.","خطأ في الاتصال أو الإدخال. تحقق من الاتصال وحاول مجدداً."));
 async function api(path,body,auth=true){const r=await fetch(new URL("api/rooms"+path,location.href),{method:body===undefined?"GET":"POST",headers:{"Content-Type":"application/json",...(auth&&token?{Authorization:"Bearer "+token}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});let x;try{x=await r.json()}catch{throw Error("network")}if(!r.ok)throw Error(x.error||"network");return x}
 function setSession(x){room=x.room;token=x.token;activeCode=room.code;saveSession(activeCode,token);const u=new URL(location.href);u.searchParams.set("room",room.code);history.replaceState(null,"",u);document.querySelector(".language-switch").href=i18n.url(location.href,ar?"en":"ar");current=stages[Math.min(room.state.checkpoints.length,5)];render(true)}
 const data=()=>i18n.localizeCase(cases[room.caseId]);
 const exhibit=code=>data().evidence.find(e=>e.code.toUpperCase()===String(code).trim().toUpperCase())?.id;
 const draftKey=el=>el.form.id+(el.form.id==="check"?":"+current:"")+":"+el.name;
 const draft=()=>Object.fromEntries([...root.querySelectorAll("form input[name],form textarea[name]")].map(el=>[draftKey(el),el.value]));
 function restore(values){for(const el of root.querySelectorAll("form input[name],form textarea[name]")){const k=draftKey(el);if(Object.hasOwn(values,k))el.value=values[k]}}
 function lobby(){
 root.innerHTML='<div class="mp-kicker">'+t("Cooperative investigations","التحقيقات الجماعية")+'</div><h1>'+t("Investigate together","حققوا معاً")+'</h1><p>'+t("Create a free private room for 2–6 detectives. Share an invite link or room code with friends.","أنشئ غرفة خاصة مجانية لمحققين إلى ستة. شارك رابط الدعوة أو رمز الغرفة مع أصدقائك.")+'</p><div class="mp-grid"><section class="mp-panel"><h2>'+t("Create room","إنشاء غرفة")+'</h2><form id="create">'+field("name",t("Detective name","اسم المحقق"))+'<label>'+t("Case","القضية")+'<select name="caseId">'+Object.values(cases).map(c=>'<option value="'+c.id+'">'+esc(c.number+" — "+i18n.localizeCase(c).title)+'</option>').join("")+'</select></label><button class="primary">'+t("Create private room","إنشاء غرفة خاصة")+'</button></form></section><section class="mp-panel"><h2>'+t("Join room","الانضمام إلى غرفة")+'</h2><form id="join">'+field("name",t("Detective name","اسم المحقق"))+field("code",t("Room code","رمز الغرفة"),"XXXXXXXXXX")+'<button class="primary">'+t("Join investigation","الانضمام للتحقيق")+'</button></form></section></div>';if(activeCode){root.querySelector('#join [name="code"]').value=activeCode;if(savedSession(activeCode))root.querySelector('#join').insertAdjacentHTML("beforebegin",'<p>'+t("Returning to this room? Resume your saved detective or join as a new player below.","هل تعود إلى هذه الغرفة؟ استأنف جلسة محققك المحفوظة أو انضم باسم جديد أدناه.")+'</p>'+b(t("Resume saved detective","استأنف جلسة المحقق"),"resume"))}
 }
 function review(){
 const s=room.state,d=data(),idx=stages.indexOf(current);
 const previous=s.checkpoints.filter(x=>stages.indexOf(x)<idx);
 if(!previous.length)return "";
 return '<details class="mp-panel"><summary>'+t("Review verified deductions","مراجعة الاستنتاجات المؤكدة")+'</summary>'+previous.map(stage=>{const q=qs.question(d.id,stage,i18n.lang),ch=advanced.challenge(d.id,stage,i18n.lang);return '<p><strong>'+esc(names[stages.indexOf(stage)])+'</strong><br>'+esc(q?q.options[q.correct]+(ch?" • "+ch.prompt+" "+ch.answer:""):stage==="timeline"?d.timeline.map(x=>x.time+" "+x.label).join(" • "):d.links.map(l=>d.evidence.find(e=>e.id===l.a).code+" + "+d.evidence.find(e=>e.id===l.b).code+" — "+l.reason).join(" • "))+'</p>'}).join("")+'</details>';
 }
 function checkpoint(){
 const d=data(),s=room.state,idx=stages.indexOf(current);
 if(idx===5||s.result)return "";
 if(s.checkpoints.includes(current))return '<section class="mp-panel"><h2 class="good">'+t("Checkpoint verified","تم التحقق من المرحلة")+'</h2>'+b(t("Next stage","المرحلة التالية"),"nav",'data-stage="'+stages[idx+1]+'"',true)+'</section>';
 if(!core.stageReady(d,s,current))return '<section class="mp-panel"><p>'+t("Review all required records before verifying.","راجع جميع السجلات المطلوبة قبل التحقق.")+'</p></section>';
 const q=qs.question(d.id,current,i18n.lang),ch=advanced.challenge(d.id,current,i18n.lang);
 return '<section class="mp-panel"><div class="mp-kicker">'+t("Checkpoint","المرحلة")+" "+(idx+1)+'/5</div><form id="check">'+(q?field("answer",q.question,t("Write your own deduction…","اكتب استنتاجك…"),true):'<p>'+t("Verify your completed deduction.","تحقق من استنتاجك المكتمل.")+'</p>')+(ch?field("advancedAnswer",ch.prompt,t("Enter the exact answer","اكتب الإجابة الدقيقة")):"")+'<button class="primary">'+t("Verify deduction","تحقق من الاستنتاج")+'</button></form></section>';
 }
 function evidence(){
 const d=data(),s=room.state;
 return '<section class="mp-panel"><h2>'+t("Shared evidence","الأدلة المشتركة")+' · '+s.discovered.length+'/'+d.evidence.length+'</h2>'+d.evidence.map(e=>{
 const done=s.discovered.includes(e.id),g=lab.exhibit(d.id,e.id,i18n.lang),order=g?lab.order(d.id,e.id,s.choiceSeed,core):[];
 const frames=e.frames?'<section><h3>'+t("Retained camera records","سجلات الكاميرا")+'</h3>'+(e.video?'<video controls playsinline preload="metadata" data-camera="'+e.id+'" src="'+esc(e.video)+'"></video><div class="mp-camera-tools">'+b(t("Replay","إعادة"),"video-replay")+b(t("Back 5s","رجوع 5 ث"),"video-back")+b(t("Forward 5s","تقديم 5 ث"),"video-forward")+'<label>'+t("Speed","السرعة")+'<select data-camera-rate><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label>'+b(t("Retry clip","أعد تحميل المقطع"),"video-retry")+'<output class="mp-camera-time" dir="ltr"></output></div><p>'+esc(e.videoCaption)+'</p>':"")+e.frames.map((f,i)=>'<p><bdi>'+esc(f.time)+'</bdi> — '+esc(f.caption)+' '+(s.cameraFrames[e.id]?.includes(i)?'<span class="good">✓</span>':b(t("Mark reviewed","تمت المراجعة"),"frame",'data-id="'+e.id+'" data-index="'+i+'"'))+'</p>').join("")+'</section>':"";
 const forensics=g?'<section><h3>'+t("Forensic comparison","المقارنة الجنائية")+'</h3><p>'+esc(g.site)+'</p><details><summary>'+t("Written lab report","تقرير المختبر المكتوب")+'</summary><p>'+esc(g.report)+'</p></details><p>'+t("Compare the recovered fictional pattern with the reference scans. Enter its reference number.","قارن النمط الخيالي المستخرج بالعينات المرجعية واكتب رقم العينة المطابقة.")+'</p><figure><a target="_blank" href="'+lab.image(g.kind,g.correct,true)+'"><img loading="lazy" width="180" src="'+lab.image(g.kind,g.correct,true)+'" alt="'+t("Recovered trace","الأثر المستخرج")+'"></a><figcaption>'+t("Recovered trace","الأثر المستخرج")+'</figcaption></figure><div class="mp-scans">'+order.map((x,i)=>'<figure><a target="_blank" href="'+lab.image(g.kind,x)+'"><img loading="lazy" width="130" src="'+lab.image(g.kind,x)+'" alt="'+t("Reference","عينة")+" "+(i+1)+'"></a><figcaption>'+t("Reference","عينة")+" "+(i+1)+'</figcaption></figure>').join("")+'</div>'+(s.forensics.includes(e.id)?'<p class="good">✓ '+esc(g.identity)+'</p><p>'+t("Compatibility is not proof of guilt.","التوافق لا يشكل دليلاً على الإدانة.")+'</p>':'<form id="lab-'+e.id+'" data-id="'+e.id+'">'+field("answer",t("Reference number","رقم العينة"),"1–4")+'<button>'+t("Verify comparison","تحقق من المقارنة")+'</button></form>')+'</section>':"";
 const ready=(!e.frames||(s.cameraFrames[e.id]?.length||0)===e.frames.length)&&(!g||s.forensics.includes(e.id));
 return '<details class="mp-record" data-record="'+e.id+'"><summary>'+esc(e.code+" — "+e.title)+(done?" ✓":"")+'</summary><p>'+esc(e.source+" • "+e.time)+'</p><p>'+esc(e.detail)+'</p>'+(e.image?'<figure><a href="'+esc(e.image)+'" target="_blank" rel="noopener"><img src="'+esc(e.image)+'" alt="'+esc(e.title)+'"></a><figcaption>'+t("Synthetic exhibit — tap to enlarge","دليل اصطناعي — اضغط للتكبير")+'</figcaption></figure>':"")+frames+forensics+(done?'<p class="good">'+esc(s.result?e.finding:t("Exhibit filed. Cross-reference the primary record.","تم حفظ الدليل. قارنه بالسجلات الأخرى."))+'</p>':b(t("Collect exhibit","اجمع الدليل"),"collect",'data-id="'+e.id+'" '+(!ready?"disabled":""),true))+'</details>';
 }).join("")+'</section>';
 }
 function content(){
 const d=data(),s=room.state;
 if(current==="brief")return '<section class="mp-panel"><h2>'+t("Incident report","تقرير الحادثة")+'</h2><p>'+esc(d.briefing)+'</p><h2>'+t("Objective","الهدف")+'</h2><p>'+esc(d.objective)+'</p></section>';
 if(current==="evidence")return evidence();
 if(current==="suspects")return '<section class="mp-panel"><h2>'+t("Shared interviews","الاستجوابات المشتركة")+'</h2>'+d.suspects.map(p=>'<details class="mp-record" data-record="'+p.id+'"><summary>'+esc(p.name+" — "+p.role)+'</summary><p>'+esc(p.alibi)+'</p>'+p.questions.map((q,i)=>'<p>'+esc(q.q)+'</p>'+(s.interviews.includes(p.id+":"+i)?'<p class="good">'+esc(q.a)+'</p>':b(t("Ask question","اطرح السؤال"),"ask",'data-id="'+p.id+'" data-index="'+i+'"'))).join("")+'</details>').join("")+'</section>';
 if(current==="timeline")return '<section class="mp-panel"><h2>'+t("Arrange events from earliest to latest","رتّب الأحداث من الأقدم إلى الأحدث")+'</h2>'+s.timeline.map((id,i)=>{const x=d.timeline.find(z=>z.id===id);return '<div class="mp-record mp-row"><strong>'+esc((s.checkpoints.includes("timeline")?x.time+" — ":"")+x.label+" • "+d.evidence.find(e=>e.id===x.evidence).code)+'</strong>'+b("↑","move",'aria-label="'+t("Move earlier","انقل إلى وقت أسبق")+'" data-id="'+id+'" data-delta="-1" '+(!i?"disabled":""))+b("↓","move",'aria-label="'+t("Move later","انقل إلى وقت لاحق")+'" data-id="'+id+'" data-delta="1" '+(i===s.timeline.length-1?"disabled":""))+'</div>'}).join("")+'</section>';
 if(current==="board")return '<section class="mp-panel"><h2>'+t("Find four supporting connections","أوجد أربعة روابط داعمة")+'</h2><ol>'+qs.prompts(d.id,i18n.lang).map(x=>'<li>'+esc(x)+'</li>').join("")+'</ol><form id="link">'+field("a",t("First exhibit code","رمز الدليل الأول"),"E-01")+field("b",t("Second exhibit code","رمز الدليل الثاني"),"E-02")+'<button>'+t("Link exhibits","اربط الدليلين")+'</button></form>'+s.connections.map(p=>'<p class="mp-row"><strong>'+esc(p.split("|").map(id=>d.evidence.find(e=>e.id===id).code).join(" ↔ "))+'</strong>'+b(t("Remove","حذف"),"unlink",'data-pair="'+esc(p)+'"')+'</p>').join("")+'</section>';
 return '<section class="mp-panel"><h2>'+t("Submit the team report","قدّم تقرير الفريق")+'</h2><p>'+t("Discuss your theory in the team chat. The host submits the final written report and reveals the solution.","ناقشوا فرضيتكم في المحادثة. يقدم المضيف التقرير النهائي المكتوب وتظهر الحقيقة.")+'</p>'+(room.self===room.host?'<form id="report">'+field("suspect",t("Who is responsible?","من المسؤول؟"))+field("motive",t("What was the motive?","ما الدافع؟"),"",true)+field("method",t("How was it done?","كيف حدث ذلك؟"),"",true)+field("evidence",t("Three supporting exhibit codes","رموز ثلاثة أدلة داعمة"),"E-01, E-03, E-06")+'<button class="primary">'+t("Close case and reveal score","أغلق القضية واكشف النتيجة")+'</button></form>':'<p class="muted">'+t("Waiting for the host’s report.","بانتظار تقرير المضيف.")+'</p>')+'</section>';
 }
 function render(force=false,stageChanged=false){
 if(!room||(!force&&rendered===room.revision))return;
 const d=data(),s=room.state,values={...readDraft(),...(stageChanged?{}:draft())},opened=[...root.querySelectorAll("details[data-record][open]")].map(e=>e.dataset.record);const scroll=window.scrollY;const cameras=new Map([...root.querySelectorAll("video[data-camera]")].map(v=>[v.dataset.camera,{time:v.currentTime,rate:v.playbackRate,playing:!v.paused&&!v.ended}]));
 if(!core.canOpen(s,current))current=stages[Math.min(s.checkpoints.length,5)];
 rendered=room.revision;
 const rank={master:t("Master Detective","محقق خبير"),senior:t("Senior Investigator","محقق أول"),detective:t("Detective","محقق"),rookie:t("Rookie","محقق مبتدئ")};
 root.innerHTML='<div class="mp-row"><div><div class="mp-kicker">'+t("Private room","غرفة خاصة")+'</div><h1>'+esc(d.title)+'</h1></div><div><span class="mp-code" dir="ltr">'+room.code+'</span> '+b(t("Copy invite","انسخ الدعوة"),"copy")+'</div></div><p class="muted">'+t("Share the invite link or room code with friends. Each detective can choose their own language.","شارك رابط الدعوة أو رمز الغرفة مع أصدقائك. يمكن لكل محقق اختيار لغته.")+'</p><div class="mp-row"><strong>'+s.checkpoints.length+'/5 '+t("checkpoints verified","مراحل مؤكدة")+' · '+room.players.length+'/6 '+t("detectives","محققين")+'</strong>'+b(t("Leave room","مغادرة الغرفة"),"leave")+'</div><nav>'+stages.map((x,i)=>b(names[i],"nav",'data-stage="'+x+'" aria-current="'+(current===x?"page":"false")+'" '+(!core.canOpen(s,x)?"disabled":""))).join("")+'</nav><div class="mp-shell"><div>'+ (s.result?'<section class="mp-panel"><div class="mp-kicker">'+t("Case closed","القضية مغلقة")+'</div><h1>'+room.report.score+'/100</h1><h2>'+esc(rank[room.report.rank])+'</h2><p>'+esc(d.solution.explanation)+'</p><p>'+t("Supporting exhibits","الأدلة الداعمة")+': '+room.report.proof+'/3</p><p>'+t("Incorrect verification attempts","محاولات التحقق الخاطئة")+': '+room.attempts+'</p></section>':review()+content()+checkpoint())+'</div><aside><section class="mp-panel"><h2>'+t("Detectives","المحققون")+'</h2>'+room.players.map(p=>'<p>'+esc(p.name)+(p.id===room.host?' · '+t("Host","المضيف"):"")+(p.id===room.self?' · '+t("You","أنت"):"")+'</p>').join("")+'</section><section class="mp-panel"><h2>'+t("Team chat","محادثة الفريق")+'</h2><div class="mp-chat">'+room.messages.map(m=>'<p><strong>'+esc(m.name)+':</strong> '+esc(m.text)+'</p>').join("")+'</div><form id="chat">'+field("text",t("Share a theory","شارك فرضيتك"))+'<button>'+t("Send","إرسال")+'</button></form></section></aside></div>';
 restore(values);for(const el of root.querySelectorAll("details[data-record]"))if(opened.includes(el.dataset.record))el.open=true;
 const chat=root.querySelector(".mp-chat");if(chat)chat.scrollTop=chat.scrollHeight;
 for(const v of root.querySelectorAll("video[data-camera]")){
 const saved=cameras.get(v.dataset.camera),scope=v.closest("details"),out=scope.querySelector(".mp-camera-time"),rate=scope.querySelector("[data-camera-rate]");
 const fmt=x=>Number.isFinite(x)?Math.floor(x/60)+":"+String(Math.floor(x%60)).padStart(2,"0"):"--:--";
 const show=()=>{out.textContent=fmt(v.currentTime)+" / "+fmt(v.duration)};
 v.addEventListener("timeupdate",show);v.addEventListener("loadedmetadata",()=>{if(saved){v.currentTime=Math.min(saved.time,v.duration);v.playbackRate=saved.rate;rate.value=String(saved.rate);if(saved.playing)v.play().catch(()=>{})}show()},{once:true});
 v.addEventListener("error",()=>{out.textContent=t("Clip unavailable — retry or read the retained frames.","المقطع غير متاح — أعد المحاولة أو اقرأ اللقطات المحفوظة.")});
 }
 window.scrollTo(0,scroll);
 }
 async function action(a){
 if(busy)return;busy=true;
 try{const x=await api("/"+room.code+"/action",{...a,revision:rendered});room=x.room;render(true);if(x.outcome==="wrong")notify(errorText.wrong);return x.outcome}catch(e){error(e);if(e.message==="stale")await refresh(true)}finally{busy=false}
 }
 async function refresh(force=false){
 if(!room||busy&&!force)return;
 try{const requested=room.code;const x=await api("/"+requested);if(!room||room.code!==requested||(busy&&!force)||x.room.revision<room.revision)return;room=x.room;const active=document.activeElement;const playing=[...root.querySelectorAll("video")].some(v=>!v.paused);if(force||(!["INPUT","TEXTAREA","SELECT"].includes(active?.tagName)&&!playing))render(force)}catch(e){error(e);if(["not_found","unauthorized"].includes(e.message)){room=null;token="";lobby()}}
 }
 root.addEventListener("submit",async e=>{
 e.preventDefault();if(busy)return;
 const form=e.target,v=Object.fromEntries(new FormData(form));
 try{
 if(form.id==="create"||form.id==="join"){
 busy=true;try{const x=await api(form.id==="create"?"":"/"+v.code.trim().toUpperCase()+"/join",v,false);setSession(x)}finally{busy=false}return;
 }
 let a;if(form.id==="check")a={type:"check",stage:current,answer:v.answer,advancedAnswer:v.advancedAnswer};
 else if(form.id.startsWith("lab-"))a={type:"lab",id:form.dataset.id,answer:v.answer};
 else if(form.id==="link")a={type:"link",a:exhibit(v.a),b:exhibit(v.b)};
 else if(form.id==="report"){if(!confirm(t("Submit the final report? The solution will be revealed.","هل تريد تقديم التقرير النهائي؟ ستظهر الحقيقة.")))return;a={type:"report",...v}}
 else if(form.id==="chat")a={type:"chat",text:v.text};
 if(a){const keys=[...form.querySelectorAll("input[name],textarea[name]")].map(draftKey);const result=await action(a);if(result==="ok"){root.querySelector("#"+form.id)?.reset();const saved=readDraft();for(const k of keys)delete saved[k];try{sessionStorage.setItem(store+activeCode+":draft",JSON.stringify({...saved,...draft()}))}catch{}}}
 }catch(e){error(e)}
 });
 root.addEventListener("click",async e=>{
 const button=e.target.closest("button[data-act]");if(!button||button.disabled)return;
 const {act,id,index,delta,pair,stage}=button.dataset;
 if(act.startsWith("video-")){const v=button.closest("details")?.querySelector("video");if(!v)return;if(act==="video-retry"){v.load();return}if(act==="video-replay"){v.currentTime=0;v.play().catch(()=>{});return}if(Number.isFinite(v.duration))v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+(act==="video-back"?-5:5)));return}
 if(act==="nav"){saveDraft();current=stage;render(true,true);return}
 if(act==="resume"){if(busy)return;busy=true;try{token=savedSession(activeCode);const x=await api("/"+activeCode);setSession({...x,token})}catch(e){token="";error(e)}finally{busy=false}return}
 if(act==="copy"){try{await navigator.clipboard.writeText(location.href);notify(t("Invite copied","تم نسخ الدعوة"))}catch{notify(room.code+" — "+location.href)}return}
 if(act==="leave"){if(!confirm(t("Leave this room? Your slot will be freed and the host role will pass to the next detective if needed.","هل تريد مغادرة الغرفة؟ سيصبح مكانك متاحاً وقد تنتقل صلاحية المضيف إلى المحقق التالي.")))return;try{await api("/"+room.code+"/action",{type:"leave",revision:room.revision});forgetSession(room.code)}catch(e){if(room.players.length!==1){error(e);return}}room=null;token="";activeCode="";history.replaceState(null,"",location.pathname+"?lang="+i18n.lang);lobby();return}
 if(["frame","ask","collect","move","unlink"].includes(act))await action({type:act,id,index:Number(index),delta:Number(delta),pair});
 });
 (async()=>{if(activeCode){activeCode=activeCode.toUpperCase();token=loadSession(activeCode);if(token){try{const x=await api("/"+activeCode.toUpperCase());room=x.room;current=stages[Math.min(room.state.checkpoints.length,5)];render(true);return}catch(e){forgetSession(activeCode);token="";error(e)}}}lobby()})();
 root.addEventListener("input",e=>{if(room&&e.target.closest("form"))saveDraft()});
 root.addEventListener("change",e=>{if(e.target.matches("[data-camera-rate]")){const v=e.target.closest("details").querySelector("video");v.playbackRate=Number(e.target.value)}});
 // Reduce free-tier usage and stop background polling while the detective is away.
 function schedule(){setTimeout(async()=>{if(!document.hidden)await refresh();schedule()},document.hidden?15000:3500)}
 schedule();document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh(true)});
})();
