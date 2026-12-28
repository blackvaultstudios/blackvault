/* Local, deterministic bilingual answer checks. Lists contain concepts, not UI options.
   An exact canonical answer is also accepted; no wrong-answer feedback exposes the key. */
(function(root,factory){
 if(typeof module==="object")module.exports=factory(require("./collection"),require("./ar"),require("./checkpoints"));
 else root.BlackvaultWritten=factory(root.BlackvaultCases,root.BlackvaultArabic,root.BlackvaultCheckpoints);
})(typeof globalThis!=="undefined"?globalThis:this,function(cases,arabic,questions){
 const normalize=s=>String(s??"").normalize("NFKC").toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[^\p{L}\p{N}]+/gu," ").trim();
 // Every group must be supported by a term. EN and AR are accepted regardless of display language.
 const checks={
 "last-train":{
 brief:[["cole","كول"],["forced","pressure","coerce","abduct","kidnap","disappearance","disappear","vanish","اجبر","اكراه","اختطاف","خطف","ضغط","اختفاء","اختفي"],["meeting","handover","report","suppress","silence","cover up","اجتماع","تسليم","تقرير","اخفاء","اخفي","اسكات"]],
 evidence:[["boarded","got on","صعد","ركب"],["planned","intended","booking","plan","خطه","خطط","حجز","ينوي"]],
 suspects:[["left","departure","departed","غادر","مغادره"],["before","early","قبل","مبكر"],["visitor","voss","cole","الزائر","فوس","كول"]],
 motive:[["suppress","prevent","hide","cover up","stop","منع","اخفاء","اخفي","اخفاء"],["compensation","figures","report","تعويضات","ارقام","تقرير"]],
 method:[["coerce","force","pressure","kidnap","abduct","اكراه","اجبر","ضغط","اختطف"],["handover","meeting","cancel","اجتماع","تسليم","الغاء"]]},
 "silent-room":{
 brief:[["death","died","killed","وفاه","موت","قتل"],["lock","door","قفل","باب"],["mislead","earlier","why","مضلل","قبل","لماذا"]],
 evidence:[["no forced entry","not forced","no force","no break in","no evidence of force","لا يوجد دليل علي دخول بالقوه","لم يكسر","لا دخول بالقوه","لا اقتحام"],["earlier","before","accessible","previously","سابق","قبل","ممكنا"]],
 suspects:[["attendance","record","documentation","حضور","سجل"],["recording","witness","independent","corroborat","شاهد","شهود","تسجيل","مستقل"]],
 motive:[["hide","prevent","cover","suppress","منع","اخفاء"],["research","misconduct","fraud","plagiarism","بحث","مخالفه","سرقه علميه"]],
 method:[["confrontation","argument","fight","مواجهه","شجار","خلاف"],["appointment","before lock","before the door","before closing","موعد","قبل اقفال","قبل القفل"]]},
 "blackout":{
 brief:[["land","ارض","اراضي","عقاري"],["register","ledger","record","سجل"]],
 evidence:[["weather","storm","طقس","عاصفه"],["fault","outage","power failure","عطل","انقطاع"]],
 suspects:[["returned","return","اعاد","اعاده"],["register","record","volume","سجل","مجلد"]],
 motive:[["hide","suppress","conceal","اخفاء","اخفي"],["land","claim","title","ارض","مطالبه","عقاري"]],
 method:[["take","steal","remove","اخذ","سرق"],["authorized","inspection","examination","فحص","مصرح"],["return","اعاد"]]},
 "missing-negative":{
 brief:[["negative","original","الصوره الاصليه","السالب"],["alter","chang","retouch","عدل","تغير","تعديل"],["why","motive","لماذا","دافع"]],
 evidence:[["plaque","sign","لوحه"],["brick","طوب","قرميد"]],
 suspects:[["approval","approved","authorized","signature","موافقه","وافق","اذن","توقيع"],["not","doesn't","does not","rather than","ليس","لا","وليس"],["collect","picked up","تسلم","استلم"]],
 motive:[["hide","conceal","protect","suppress","اخفاء","حمايه","حجب"],["grant","funding","منحه","تمويل"]],
 method:[["negative","original","السالب","الاصلي"],["retouch","alter","edit","remove","عدل","ازال","تعديل"],["print","replacement","replace","مطبوعه","استبدل","نسخه"]]},
 "red-ledger":{
 brief:[["reimburse","payment","تعويض","مدفوعات"],["fraud","misrepresent","false","suspicious","falsify","تزوير","مشبوه","حرف"]],
 evidence:[["venue","hall","قاعه","قاعات"],["different","another","other","مختلف","اخر","اخري"],["payment","received","paid","مدفوعات","تلقت","دفعت"]],
 suspects:[["clerk","accountant","accounts","محاسب","الحسابات"],["submit","review","release","edit","قدم","راجع","اطلق","تعديل"]],
 motive:[["funds","money","payment","اموال","مال","مدفوعات"],["own business","owned","personal company","own company","يملك","شركته","شخصيا"]],
 method:[["falsify","change","alter","fraud","تزوير","تغيير"],["recipient","beneficiary","payment","مستفيد","مدفوعات","جهة"]]},
 "room-17":{
 brief:[["checkout","check out","مغادره","خروج"],["false","fake","fabricated","مزيف","زور","كاذب"]],
 evidence:[["temporar","return","breakfast","مؤقت","عوده","العوده","افطار"],["belongings","things","luggage","اغراض","امتعه"]],
 suspects:[["asked","request","طلب"],["checkout","check out","مغادره","خروج"]],
 motive:[["overbook","corporate","group","حجز زائد","حجز اضافي","مجموعه","شركه"],["room","availability","accommodate","غرفه","توفر","اتاحه"]],
 method:[["checkout","check out","مغادره"],["manual","false","without consent","without permission","يدوي","مزيف","دون موافقه","بدون موافقه"],["occupied","booking","status","حجز","مشغول","حاله"]]}
 };
 function matches(answer,groups,canonical=[]){
  const value=normalize(answer);
  if(!value||value.length>1000)return false;
  if(canonical.some(x=>value===normalize(x)))return true;
  if(!groups?.length)return false;
  return groups.every(group=>group.some(term=>{
   const t=normalize(term);if(!t)return false;
   if(t.length<=3)return (" "+value+" ").includes(" "+t+" ");
   return value.includes(t);
  }));
 }
 function checkpoint(id,stage,answer){
  if(!checks[id]?.[stage])return false;
  const canonical=["en","ar"].map(lang=>{const q=questions.question(id,stage,lang);return q.options[q.correct]});
  return matches(answer,checks[id][stage],canonical);
 }
 function oneEdit(a,b){
  if(a===b)return true;
  if(Math.abs(a.length-b.length)>1||Math.min(a.length,b.length)<5)return false;
  if(a.length===b.length){const diff=[...a].map((c,i)=>c===b[i]?-1:i).filter(i=>i>=0);return diff.length===1||(diff.length===2&&diff[1]===diff[0]+1&&a[diff[0]]===b[diff[1]]&&a[diff[1]]===b[diff[0]])}
  if(a.length>b.length)[a,b]=[b,a];
  for(let i=0;i<b.length;i++)if(b.slice(0,i)+b.slice(i+1)===a)return true;
  return false;
 }
 function report(data,field,answer){
  const c=cases[data.id],a=arabic.localize(c),sol=c.solution[field];
  if(field==="suspect"){
   const n=normalize(answer),aliases=s=>{const words=normalize(s.name).split(" ");return [words.join(" "),words.at(-1),words[0]]};
   // Reject exact names of another suspect before considering a one-character typo.
   if([c,a].some(d=>d.suspects.some(s=>s.id!==sol&&aliases(s).includes(n))))return false;
   return [c,a].some(d=>aliases(d.suspects.find(s=>s.id===sol)).some(x=>oneEdit(n,x)));
  }
  return matches(answer,checks[c.id]?.[field],[c,a].map(d=>d.answers[field].find(x=>x[0]===sol)[1]));
 }
 function evidenceIds(data,text){
  const value=String(text??"").replace(/[٠-٩]/g,c=>"٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/[۰-۹]/g,c=>"۰۱۲۳۴۵۶۷۸۹".indexOf(c));
  const tokens=value.split(/[,،;؛\s]+/).filter(Boolean).map(x=>x.toUpperCase().replace(/^E-?/,"").padStart(2,"0"));
  const ids=tokens.map(x=>data.evidence.find(e=>e.code.toUpperCase()==="E-"+x)?.id);
  return ids.length===3&&ids.every(Boolean)&&new Set(ids).size===3?ids:null;
 }
 return {normalize,matches,checkpoint,report,evidenceIds};
});
