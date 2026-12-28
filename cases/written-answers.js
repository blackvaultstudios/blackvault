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
 // Additional natural expressions, including common Levantine wording.
 // They describe the same required facts; they are never rendered as answer choices.
 const variants={
 "last-train":{
 brief:[["adrian","journalist","reporter","الصحفي","ادريان"],["made him miss","kept him from","kept","blocked","prevented","detained","منع","منعه","حبسه","منعوه","خلوه يفوت"],["appointment","contact","document","expose","موعد","وثائق","لقاء","كشف"]],
 evidence:[["took the train","caught the train","entered the train","was on the train","travelled","سافر","طلع عالقطار","كان بالقطار","دخل القطار"],["expected","scheduled","going to meet","wanted to meet","arranged","was going","contact","موعد","ناوي","قصد","متفق","كان بده يقابل"]],
 suspects:[["went away","checked out","exited","walked out","خرج","طلع","فل"],["prior to","ahead of","already gone","قبل ما"],["consultant","representative","badge","المستشار","الممثل","بطاقه"]],
 motive:[["stop the truth getting out","avoid exposure","stop publication","avoid publication","did not want","didn't want","keep secret","keep quiet","bury","silence","block","حجب","ستر","حتى ما ينكشف","ما ينكشف","يمنع نشر","يخبي"],["payout","payment","settlement","financial numbers","compensation data","تعويض","مبالغ","دفعات","حسابات"]],
 method:[["made him miss","made cole miss","prevented","detained","held","threatened","intimidated","حجز","احتجز","هدد","منعه","اجبره","ضغط عليه"],["appointment","contact","delivery","documents","موعد","لقاء","وثائق"]]},
 "silent-room":{
 brief:[["murder","fatality","homicide","marlow died","مقتل","جريمه","توفى","مات"],["sealed room","locked study","study locked","غرفه مقفله","مكتب مقفل","مغلق"],["false impression","seemed impossible","misleading","not actually","apparent","خداع","وهم","مش دليل","يوهم","غير حقيقي"]],
 evidence:[["nobody broke in","no signs of forced entry","door intact","door was intact","lock was intact","not broken into","lock intact","nothing was broken","no damage","without force","سليم","الباب سليم","القفل سليم","ما في كسر","لم يكن مكسورا","ما حدا كسر"],["at first","not always locked","open earlier","could have entered","someone could enter","unlocked","earlier in the evening","مفتوح","قبلها","بالبدايه","كان مفتوح","يقدر يدخل"]],
 suspects:[["sign in","sign-in","proof of presence","event log","verified presence","تسجيل دخول","دليل حضور","اثبات وجود"],["video","footage","people saw","external","verified","confirmed","طرف اخر","فيديو","كاميرا","اكد","اخرين"]],
 motive:[["avoid exposure","keep secret","cover up","keep quiet","conceal","avoid scandal","avoid being exposed","حجب","ستر","ما ينكشف","يخبي","يتجنب الفضيحه","خوف من كشف"],["academic","manuscript","publication","fabricated research","research theft","falsification","scientific fraud","مخطوطه","مقال","نشر","تزوير","انتحال","بحثيه","اكاديمي"]],
 method:[["dispute","fight","quarrel","clash","altercation","struggle","encounter","جدال","اشتباك","نزاع","مشاده","عراك"],["meeting","visit","before it was locked","before lockdown","before locking","during the visit","لقاء","زياره","قبل ما يسكر","قبل الاغلاق","قبل اغلاقه"]]},
 "blackout":{
 brief:[["property","cadastral","municipal","parcel","ownership","املاك","ملكيه","بلديه"],["book","registry","archive","document","دفتر","وثيقه","دفتر الملكيه"]],
 evidence:[["rain","lightning","bad weather","environmental","برق","مطر","احوال جويه","الجو"],["electricity cut","cut power","blackout","grid","electricity failure","كهرباء","قطع","خلل","شبكه"]],
 suspects:[["handed back","gave back","put back","was put back","returning","returned it","رد","رجع","رجعوه","ارجاع","تسليم"],["item","book","missing volume","document","القطعه","الكتاب","الوثيقه"]],
 motive:[["bury","keep secret","secret","keep the evidence","cover up","prevent disclosure","remove proof","destroy proof","حجب","ستر","منع كشف","اخفاء الحقيقه","يخبي","طمس"],["property","ownership","ownership dispute","boundary","legal dispute","حق ملكيه","املاك","حدود","ملكيه","نزاع"]],
 method:[["took","stole","took away","walked off with","carried away","اخذه","استولى","استولي","سرقه","طلع بالسجل"],["appointment","approved visit","permitted","permission","legal access","legitimate access","موعد","زياره","اذن","موافقه","معاينه"],["handed back","gave back","put back","returning","didn't give back","not give back","never returned","رد","رجع","يرجع","يرجعه","ارجاع","تسليم"]]},
 "missing-negative":{
 brief:[["photo","photograph","film","frame","صوره","فيلم","لقطه"],["modify","modify the image","fake","changed","replaced","edited","مزور","بدل","استبدل","غير","تزوير"],["reason","purpose","what for","سبب","ليش","الهدف"]],
 evidence:[["inscription","restoration plate","metal plate","date plate","لوحه معدنيه","يافطه","لافتة","الكتابه","نقش"],["masonry","wall texture","wall pattern","copied wall","duplicated wall","repeating wall","حائط","جدار","حجاره","حجر","نمط الحيط"]],
 suspects:[["permission","consent","permit","sign off","sign","approved request","اذن","تصريح","امضاء","وافق"],["only","does not prove","does not identify","not necessarily","only indicates","فقط","مش","ما بيحدد","ما بيثبت","بس","مو بالضروره"],["retrieve","took it","took the negative","taker","person who took","retrieval","استخرج","اخذ","اخد","اللي اخد","سحب"]],
 motive:[["keep","save","preserve","avoid losing","avoid loss","avoid withdrawal","avoid grant review","prevent exposure","stop disclosure","حافظ","حتى ما يخسر","حتى لا يخسر","ما يخسر","يخبي","حجب","ستر","كي لا يفقد"],["subsidy","financial backing","financial support","funded","grant money","donation","funder","funding award","مال الترميم","دعم","ممول","تبرع","تمويل المشروع"]],
 method:[["photograph","photo","film","frame","صوره","فيلم","لقطه"],["erase","erased","photoshop","modified","manipulate","cover","paint out","deleted","مسح","شال","محا","طمس","عدل","غير","حذف"],["display copy","exhibition copy","substitute","swap","hung","exhibit","نسخه","بدل","علق","علّق","معروضه","الصوره المعروضه"]]},
 "red-ledger":{
 brief:[["expenses","transactions","refund","charity money","finance","funds","money","مصاريف","معاملات","اموال","مال","تبرعات"],["manipulate","fake","redirect","divert","misdirect","embezzlement","steal","fraudulent","احتيال","تلاعب","مزور","اختلاس","سرقه","حول"]],
 evidence:[["location","event hall","event space","event providers","approved suppliers","organizers","مكان","اماكن","موقع","منظمين","مزودي"],["instead","wrong company","unrelated company","not the venue","elsewhere","غير","بدل","مش القاعات","شركه ثانيه"],["money","funds","transfer","sent","cash","اموال","مال","حول","تحويل","وصل"]],
 suspects:[["finance employee","staff member","financial clerk","finance clerk","accounting staff","موظف","كاتب","مالي"],["process","processed","approved","changed","authorized","authority","access","permission","صلاحيات","معالجه","عالج","وافق","خول","عدل"]],
 motive:[["cash","charity","foundation funds","profits","reimbursements","مال المؤسسه","تبرعات","مصاري","مبلغ","مبالغ"],["his company","his business","business he owns","company he owns","company he owned","personal gain","enrich himself","give himself","for himself","for his own profit","pocket","line his pockets","private business","his firm","his own","شركه خاصه","الشركه تبعه","شركته الخاصه","مشروعه","لنفسه","لنفسو","يستفيد شخصيا","ربح شخصي"]],
 method:[["manipulate","edited","edit","redirect","divert","reroute","misdirect","switched","replaced","tamper","fake","اختلس","حول","عدل","بدل","تلاعب","حرف","تغيير"],["money","funds","transfer","supplier","vendor","payee","company","bank","اموال","مال","تحويل","مورد","شركه","حساب"]]},
 "room-17":{
 brief:[["checked out","reservation status","made it look like she left","booking status","left hotel","تسجيل خروج","انهت الحجز","انهاء الحجز","تركت الفندق"],["invented","wrong","misleading","forged","pretended","claimed falsely","not real","false report","وهمي","غلط","غير صحيح","ادعى","ادعاء","كذب"]],
 evidence:[["short while","briefly","come back","coming back","went to eat","at breakfast","still staying","not leaving permanently","لفتره","شوي","راجعه","راح ترجع","بترجع","فطور","ترويقه","مش مغادره"],["suitcase","bags","possessions","sketchbook","clothes","bag","حقيبه","شنطه","شنطتها","حقيبتها","اغراضها","غراضها","تياب","ملابس"]],
 suspects:[["claimed","said she wanted","said she told","told them","gave permission","authorized","قالت","زعم","ادعى","قال انها","خبرته","اذنت"],["checked out","leave early","early departure","checking out","leave the hotel","تسجيل خروج","غادرت بكير","تغادر","تفل","تمشي","انهاء الحجز"]],
 motive:[["more bookings","capacity","booking shortage","corporate booking","extra booking","overbooked","more guests","حجوزات زايده","حجز اكتر","عدد الحجوزات","نقص","حجز جماعي","مجموعه","زبائن"],["vacancy","free room","make space","free up","room free","room available","غرفه شاغره","يفضي","يفرغ","غرفه فاضيه","غرفه متاحه"]],
 method:[["checked out","check-out","departure","left hotel","تسجيل خروج","انهاء الحجز","غادر الفندق"],["fake","falsified","changed","marked","edited","pretended","no permission","without asking","without approval","اختلق","غير","زوّر","دون اذن","بلا موافقه","من دون علم","ما طلبت"],["reservation","hotel system","guest record","room status","still occupied","system","booking system","نظام","سجل","الحجز","غرفه","النزله"]]}
 };
 const opposites={
 "last-train":{evidence:["never boarded","did not board","didn't board","never intended to meet","did not intend to meet","لم يصعد","لم يركب","لم يكن ينوي"],method:["voluntarily abandoned","chose to miss","was not forced","wasn't forced","not coerced","not kidnapped","طوعا","بمحض ارادته","لم يجبر"],motive:["did not want to hide","didn't want to hide","wanted to reveal","wanted to disclose","wanted to publish the compensation figures","اراد كشف التعويضات"]},
 "silent-room":{evidence:["inaccessible throughout","always locked","was never accessible","never unlocked","لا يمكن الدخول طوال","كان مقفلا طوال"],method:["accidental injury","death was accidental","unknown intruder entered after","وفاه عرضيه","مات بحادث"],motive:["wanted to expose the misconduct","wanted to reveal the research fraud","ارادت كشف المخالفه"]},
 "blackout":{evidence:["planned blackout","staff caused the blackout","intentional power outage","انقطاع متعمد"],method:["legitimately transferred","destroyed by the power fault","تمت اعادته بنجاح"],motive:["wanted to reveal the land evidence","اراد كشف الدليل العقاري"]},
 "missing-negative":{evidence:["plaque was not removed","plaque remained","no plaque in the original","لم تزل اللوحه","اللوحه بقيت"],suspects:["person who signed must have taken it","signature proves the collector","التوقيع يثبت من اخذ"],motive:["did not want to hide the grant","wanted to reveal the grant fraud","wanted to lose the grant","اراد خساره المنحه"],method:["accidentally mix up","only cropped","cropped the entire","without changing the image","قص الزاويه فقط","خلط بالخطا"]},
 "red-ledger":{evidence:["venues received the money","venues were paid correctly","company was approved directly","وصل المال للقاعات"],method:["money reached correct venues","only proofreading","only a spelling mistake","مجرد خطا املائي"],motive:["legitimately reduce program expenses","not his own business","not his company","ليست شركته"]},
 "room-17":{brief:["legitimate checkout","requested early checkout herself","طلبت المغادره بنفسها"],evidence:["vacated permanently","left permanently","took all her belongings","غادرت نهائيا","اخذت كل اغراضها"],method:["legitimately vacated","left permanently","she consented","she gave permission","guest authorized it","هي وافقت","النزيله وافقت"],motive:["not overbooked","no booking shortage","لا يوجد نقص غرف"]}};
 function wordMatch(word,term){
  if(word===term)return true;
  if(!word||!term)return false;
  const isArabic=/[\u0600-\u06ff]/.test(term);
  if(isArabic){
   // Arabic articles, conjugations and attached pronouns; avoid matching very short fragments.
   const strip=x=>x.replace(/^(?:[وفبكل])?(?:ال)/,"").replace(/^(?:و|ف)(?=.{4,}$)/,"");
   const w=strip(word),t=strip(term);
   return w===t||(t.length>=3&&(w.startsWith(t)||w.endsWith(t))&&Math.abs(w.length-t.length)<=3)||(t.length>=6&&oneEdit(w,t));
  }
  return (term.length>=4&&word.startsWith(term)&&word.length-term.length<=5)||(term.length>=5&&oneEdit(word,term));
 }
 function hasTerm(value,term){
  const words=value.split(" "),ts=normalize(term).split(" ").filter(Boolean);
  if(!ts.length)return false;
  return words.some((_,i)=>i+ts.length<=words.length&&ts.every((w,j)=>wordMatch(words[i+j],w)));
 }
 function exactPhrase(value,phrase){return (" "+value+" ").includes(" "+normalize(phrase)+" ")}
 function matches(answer,groups,canonical=[],extra=[],blocked=[],distractors=[]){
  const value=normalize(answer);
  if(!value||value.length>1000)return false;
  if(canonical.some(x=>value===normalize(x)))return true;
  if(distractors.some(x=>value===normalize(x))||blocked.some(x=>exactPhrase(value,x)))return false;
  if(!groups?.length)return false;
  return groups.every((group,i)=>[...group,...(extra[i]||[])].some(term=>hasTerm(value,term)));
 }
 function checkpoint(id,stage,answer){
  if(!checks[id]?.[stage])return false;
  const rows=["en","ar"].map(lang=>questions.question(id,stage,lang));const canonical=rows.map(q=>q.options[q.correct]),distractors=rows.flatMap(q=>q.options.filter((_,i)=>i!==q.correct));
  return matches(answer,checks[id][stage],canonical,variants[id]?.[stage],opposites[id]?.[stage],distractors);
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
   const n=normalize(answer);if(!n||n.length>1000)return false;
   const aliases=s=>{const words=normalize(s.name).split(" ");return [words.join(" "),words.at(-1),words[0]]};
   const names=c.suspects.map(p=>({id:p.id,names:[...new Set([...aliases(p),...aliases(a.suspects.find(q=>q.id===p.id))])]}));
   const hits=names.filter(p=>p.names.some(name=>hasTerm(n,name)));
   // Accept a full sentence naming one suspect. Don't reward guessing several or explicitly denying guilt.
   if(hits.length!==1||hits[0].id!==sol)return false;
   const deny=["not guilty","not responsible","did not do it","didn't do it","wasn't the culprit","was not the culprit","innocent","not the perpetrator","غير مذنب","ليس المسؤول","ليست المسؤوله","مش هو","مش هي","ما عملها","لم يفعلها","بريء","بريئه"];
   if(deny.some(x=>exactPhrase(n,x)))return false;
   if(hits[0].names.some(name=>["not","never","ليس","ليست","مش","مو"].some(no=>exactPhrase(n,no+" "+name))))return false;
   return true;
  }
  const rows=[c,a].map(d=>d.answers[field]);
  const canonical=rows.map(xs=>xs.find(x=>x[0]===sol)[1]),distractors=rows.flatMap(xs=>xs.filter(x=>x[0]!==sol).map(x=>x[1]));
  return matches(answer,checks[c.id]?.[field],canonical,variants[c.id]?.[field],opposites[c.id]?.[field],distractors);
 }

 function evidenceIds(data,text){
  const value=String(text??"").normalize("NFKC").replace(/[٠-٩]/g,c=>"٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/[۰-۹]/g,c=>"۰۱۲۳۴۵۶۷۸۹".indexOf(c)).toUpperCase().replace(/[‐‑–—]/g,"-");
  // Accept "E-1, E02 and E 06" or Arabic numeral lists. Require exactly three distinct codes.
  const labeled=[...value.matchAll(/\bE\s*-?\s*(\d{1,2})(?!\d)/g)].map(m=>m[1]);
  let tokens=labeled;
  if(!tokens.length){const cleaned=value.replace(/\b(?:AND|EXHIBITS?|EVIDENCE|CODES?)\b/g," ").replace(/(?:و|ادله|أدلة|الدليل|دليل)/g," ");if(/[^\d\s,،;؛.\/&+:-]/.test(cleaned))return null;tokens=cleaned.match(/\d+/g)||[];}
  else{const rest=value.replace(/\bE\s*-?\s*\d{1,2}(?!\d)/g,"");if(/\d/.test(rest))return null;}
  const ids=tokens.map(x=>data.evidence.find(e=>e.code.toUpperCase()==="E-"+x.padStart(2,"0"))?.id);
  return ids.length===3&&ids.every(Boolean)&&new Set(ids).size===3?ids:null;
 }
 return {normalize,matches,checkpoint,report,evidenceIds};
});
