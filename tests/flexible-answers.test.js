const test=require("node:test"),assert=require("node:assert/strict"),C=require("../cases/collection"),A=require("../cases/ar"),Q=require("../cases/checkpoints"),W=require("../cases/written-answers"),V=require("../cases/advanced");
const examples={
 "last-train":{
 brief:["Who kept the journalist from his appointment?","مين منع الصحفي من لقاء جهة الاتصال؟"],
 evidence:["He caught the train and was going to meet his contact.","كان بالقطار وكان ناوي يقابل الشخص"],
 suspects:["The consultant's story about having exited prior to Cole arriving","رواية المستشار انه فل قبل وصول كول"],
 motive:["To stop the compensation report from coming out.","حتى ما ينكشف تقرير التعويضات"],
 method:["He threatened Cole so he would miss the planned appointment.","هدد كول ومنعه من الموعد"]},
 "silent-room":{
 brief:["Explain the murder and the misleading locked study.","مين تسبب بمقتل مارلو وليش المكتب المقفل مضلل"],
 evidence:["The door was intact but someone could have entered earlier.","القفل سليم وكان مفتوح قبلها"],
 suspects:["A sign-in confirmed by independent video footage.","دليل حضور أكده تسجيل كاميرا"],
 motive:["She was trying to avoid exposure of the academic scandal.","حتى ما ينكشف تزوير البحث"],
 method:["A dispute during the visit, before the office was locked.","مشادة خلال الزيارة قبل اغلاق المكتب"]},
 "blackout":{
 brief:["The property ownership registry","دفتر ملكية الأراضي"],
 evidence:["Bad weather led to a blackout.","المطر تسبب بقطع الكهرباء"],
 suspects:["The story that the book was handed back.","الرواية أن الكتاب رجع"],
 motive:["Keep the evidence about the property dispute secret.","ليخبي الدليل على نزاع الملكية"],
 method:["He stole the book during his approved visit and never returned it.","سرق السجل خلال موعد مصرح ولم يرجعه"]},
 "missing-negative":{
 brief:["Who took the photo, altered the image and for what purpose?","مين اخد الصورة وغير النسخة وليش"],
 evidence:["The metal inscription was erased; they copied the wall texture over it.","شال اللوحة المعدنية وحط محلها نمط الحيط"],
 suspects:["The signature only confirms permission; it does not prove who took the negative.","الإمضاء بس بيعني الموافقة مش مين أخد الصورة"],
 motive:["He wanted to avoid losing the restoration funding.","حتى ما يخسر تمويل الترميم"],
 method:["He took the original photograph, erased the plaque and swapped the exhibition copy.","اخد الصورة الأصلية ومسح اللوحة وبدل النسخة المعروضة"]},
 "red-ledger":{
 brief:["Someone diverted charity money and manipulated the entries.","مين تلاعب بأموال التبرعات"],
 evidence:["The event halls were approved but the funds went to an unrelated company instead.","القاعات كانت معتمدة بس المال وصل لشركة ثانية"],
 suspects:["The finance clerk explained who had editing authority.","الموظف المالي شرح مين عنده صلاحيات التعديل"],
 motive:["He sent the money to a company he owns.","حوّل المصاري لشركته الخاصة"],
 method:["He redirected the transfers by changing the payee in the records.","غير المستفيد وحول الأموال لشركة ثانية"]},
 "room-17":{
 brief:["Someone forged the booking status to make her appear to have left.","مين سجل خروج وهمي للنزيلة"],
 evidence:["She went to eat and planned to come back; her suitcase stayed there.","راحت تتروق وكانت راجعة وتركت شنطتها"],
 suspects:["The story that she told them she wanted to leave early.","ادعى انها طلبت تغادر بكير"],
 motive:["He needed to free up a room because there were extra bookings.","ليفضي غرفة لأنه عنده حجوزات زايدة"],
 method:["He changed the occupied reservation to checked out without asking her.","غير حالة الحجز المشغول لمغادرة من دون علمها"]}
};
for(const c of Object.values(C))test(c.id+" natural English and Arabic answers + reject all original distractors",()=>{
 const rejected=[];for(const [stage,answers] of Object.entries(examples[c.id]))for(const answer of answers)if(!(stage==="motive"||stage==="method"?W.report(c,stage,answer):W.checkpoint(c.id,stage,answer)))rejected.push(stage+": "+answer);assert.deepEqual(rejected,[]);
 for(const lang of ["en","ar"])for(const stage of ["brief","evidence","suspects"]){const q=Q.question(c.id,stage,lang);for(const [i,v] of q.options.entries())assert.equal(W.checkpoint(c.id,stage,v),i===q.correct,v)}
 for(const d of [c,A.localize(c)])for(const field of ["motive","method"])for(const [id,answer] of d.answers[field])assert.equal(W.report(c,field,answer),id===c.solution[field],answer);
 const p=c.suspects.find(s=>s.id===c.solution.suspect),other=c.suspects.find(s=>s.id!==p.id);assert.ok(W.report(c,"suspect","I think it was "+p.name+"."));assert.ok(W.report(c,"suspect",p.name.split(" ").at(-1)));assert.equal(W.report(c,"suspect",p.name+" was not responsible"),false);assert.equal(W.report(c,"suspect",p.name+" or "+other.name),false);
});
test("typos, mixed language, formatting and explicit contradictions",()=>{
 assert.ok(W.report(C["missing-negative"],"motive","He wanted to keep the restoraton grant"));
 assert.ok(W.report(C["red-ledger"],"motive","حوّل المال to his company"));
 assert.equal(W.report(C["last-train"],"method","Cole was not forced to miss the meeting"),false);
 assert.equal(W.checkpoint("room-17","evidence","She left permanently and took all her belongings"),false);
 assert.equal(W.report(C["missing-negative"],"method","He only cropped the entire corner without changing the image"),false);
 assert.deepEqual(W.evidenceIds(C["last-train"],"E-1, E02 and E 06"),["ticket","message","call"]);
 assert.deepEqual(W.evidenceIds(C["last-train"],"١ و ٢ و ٦"),["ticket","message","call"]);
 assert.equal(W.evidenceIds(C["last-train"],"E-01, E-01 and E-06"),null);
 assert.equal(W.evidenceIds(C["last-train"],"E-01 E-02 E-06 E-07"),null);
 assert.ok(V.verify("last-train","evidence","10:50 PM"));
 assert.ok(V.verify("blackout","evidence","11 minutes"));
 assert.ok(V.verify("red-ledger","evidence","2,500 dollars"));
 assert.ok(V.verify("last-train","suspects","badge V 12"));
 assert.equal(V.verify("last-train","evidence","10:51 PM"),false);
 assert.equal(V.verify("red-ledger","evidence","2,501 dollars"),false);
});
