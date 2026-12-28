/* Fictional lab exhibits. These compare synthetic patterns, not people's real biometrics.
   Reference identities are disclosed only after a verified comparison. */
(function(root,factory){
  const api=factory();
  if(typeof module==="object")module.exports=api;
  else root.BlackvaultForensics=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  const cases={
    "last-train":{
      station:["finger",1,"Folder recovered from the station service desk","ملف عُثر عليه عند مكتب خدمات المحطة","Staff handling control","عينة مرجعية من موظف الخدمات"],
      roster:["shoe",3,"Station platform floor impression","أثر حذاء على أرضية رصيف المحطة","Station-issued footwear sample","عينة من أحذية موظفي المحطة"]
    },
    "silent-room":{
      door:["finger",0,"Latent print on the study door handle","بصمة كامنة على مقبض باب المكتب","Routine household handling control","عينة مرجعية للتعامل اليومي داخل المنزل"],
      report:["shoe",2,"Dust impression outside the study","أثر حذاء في الغبار أمام المكتب","Housekeeping footwear control","عينة مرجعية من حذاء عامل النظافة"]
    },
    "blackout":{
      inventory:["finger",3,"Print lifted from the display cabinet edge","بصمة مرفوعة عن حافة خزانة العرض","Authorized collections handling control","عينة مرجعية من العاملين المصرّح لهم بالتعامل مع المعروضات"],
      witness:["shoe",0,"Dust impression at the exhibit corridor","أثر حذاء في غبار ممر المعرض","Archive visitor footwear sample","عينة مرجعية من حذاء زائر الأرشيف"]
    },
    "missing-negative":{
      original:["finger",2,"Latent print on the contact-sheet sleeve","بصمة كامنة على الغلاف الواقي للصورة المرجعية","Archive handling control","عينة مرجعية من العاملين في الأرشيف"],
      witness:["shoe",1,"Partial sole impression at the service corridor","أثر جزئي لنعل حذاء في ممر الخدمات","Gallery footwear control","عينة مرجعية من أحذية العاملين في المعرض"]
    },
    "red-ledger":{
      approval:["finger",1,"Latent print on the approvals storage sleeve","بصمة كامنة على غلاف حفظ الموافقات","Accounts office handling control","عينة مرجعية من مكتب الحسابات"]
    },
    "room-17":{
      room:["finger",3,"Latent print on the room's inventory surface","بصمة كامنة على سطح داخل الغرفة","Room servicing handling control","عينة مرجعية من العاملين في خدمة الغرف"],
      staff:["shoe",2,"Partial sole impression in the room corridor","أثر جزئي لنعل حذاء في ممر الغرف","Hotel staff footwear control","عينة مرجعية من أحذية موظفي الفندق"]
    }
  };
  function exhibit(caseId,recordId,lang="en"){
    const raw=cases[caseId]?.[recordId];if(!raw)return null;
    const [kind,correct,site,siteAr,identity,identityAr]=raw;
    return {id:recordId,kind,correct:String(correct),site:lang==="ar"?siteAr:site,
      identity:lang==="ar"?identityAr:identity,
      report:lang==="ar"?"سُجلت العينة كوحدة دليل مستقلة. العينة المرجعية عينة مقارنة اصطناعية، ولا تثبت هوية شخص. قارن اتجاه النمط والانقطاعات قبل تسجيل التطابق. لا يمكن تحديد وقت ترك الأثر؛ اربط النتيجة بسجلات الوصول أو الإفادات.":"The questioned trace was recorded as a separate exhibit. The reference is a synthetic comparison control, not proof of personal identity. Compare pattern orientation and interruptions before documenting compatibility. Deposition time is unknown; corroborate with access records or testimony.",values:[0,1,2,3].map(String)};
  }
  const image=(kind,index,trace=false)=>"assets/lab-"+kind+"-"+index+"-"+(trace?"trace":"ref")+".webp";
  function order(caseId,recordId,seed,core){
    const group=exhibit(caseId,recordId);
    return group?core.choiceOrders([{key:"lab:"+caseId+":"+recordId,values:group.values,correct:group.correct}],seed)["lab:"+caseId+":"+recordId]:[];
  }
  function verify(state,caseId,recordId,answer){
    const group=exhibit(caseId,recordId);
    if(!group||state.result)return false;
    if(String(answer)!==group.correct)return false;
    if(!state.forensics.includes(recordId))state.forensics.push(recordId);
    return true;
  }
  return {cases,exhibit,image,order,verify};
});

