/* Shared language preference, interpolation and right-to-left layout. */
(function(root,factory){
  const api=factory();
  if(typeof module==="object")module.exports=api;
  else root.BlackvaultI18n=api.init(root);
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  const ar={
 "Written lab report":"تقرير المختبر المكتوب",
 "Synthetic evidence illustration — open to enlarge":"صورة دليل اصطناعية — افتحها للتكبير",
 "Enter the exact answer":"اكتب الإجابة الدقيقة",
 "Exhibit filed. Cross-reference the primary record with other exhibits.":"تم حفظ الدليل. قارن السجل الأساسي بالأدلة الأخرى.",
 "Use ↑ and ↓ to reconstruct the sequence. Return to the evidence to find each event’s time.":"استخدم السهمين لإعادة بناء التسلسل. عد إلى الأدلة لمعرفة وقت كل حدث.",
 "Cross-reference {code}":"راجع الدليل {code}",
    "Write your deduction":"اكتب استنتاجك",
    "Enter the matching reference number":"اكتب رقم العينة المطابقة",
    "Incorrect attempts reduce your accuracy score.":"تقلل المحاولات الخاطئة من نقاط الدقة.",
    "Verify this step before moving on. Incorrect attempts reduce your accuracy score.":"تحقق من هذه الخطوة قبل المتابعة. تقلل المحاولات الخاطئة من نقاط الدقة.",
    "Write the suspect’s name":"اكتب اسم المشتبه به",
    "Describe the motive":"اشرح الدافع",
    "Describe the method":"اشرح الطريقة",
    "Write three exhibit codes separated by commas":"اكتب رموز ثلاثة أدلة وافصل بينها بفواصل",
    "Write who did it, why, how, and three supporting exhibit codes. Your score and the solution appear after you submit.":"اكتب من المسؤول ولماذا وكيف، وثلاثة رموز لأدلة داعمة. تظهر نتيجتك والحل بعد تقديم التقرير.",
    "Checkpoint accuracy":"دقة التحقق من المراحل",
    "Master Detective":"محقق خبير",
    "Senior Investigator":"محقق أول",
    "Detective":"محقق",
    "Rookie":"محقق مبتدئ",
    "Open each clue and inspect its records. Review CCTV footage and verify forensic comparisons before collecting the clue.":"افتح كل دليل وافحص سجلاته. راجع تسجيلات المراقبة وتحقق من المقارنات الجنائية قبل جمع الدليل.",
    "Forensic laboratory":"مختبر الأدلة الجنائية",
    "FINGERPRINT ANALYSIS":"تحليل البصمات",
    "FOOTWEAR IMPRESSION":"تحليل آثار الأحذية",
    "Fictional laboratory sample":"عينة مختبرية خيالية",
    "Questioned trace":"الأثر قيد الفحص",
    "Reference {n}":"العينة المرجعية {n}",
    "Tap any image to examine it at full size. Compare the ridge flow and interruptions to the reference cards.":"اضغط على أي صورة لتكبيرها. قارن اتجاه خطوط البصمة والانقطاعات بالعينات المرجعية.",
    "Tap any image to examine it at full size. Compare the tread shapes and spacing with the reference cards.":"اضغط على أي صورة لتكبيرها. قارن أشكال نقوش النعل والمسافات بينها بالعينات المرجعية.",
    "Which reference is consistent with the trace?":"أي عينة مرجعية تتوافق مع الأثر؟",
    "Verify comparison":"تحقق من المقارنة",
    "Comparison not verified. Examine the images again.":"لم يتم التحقق من المقارنة. أعد فحص الصور.",
    "Comparison verified":"تم التحقق من المقارنة",
    "Consistent with {reference}: {identity}.":"يتوافق مع العينة {reference}: {identity}.",
    "A compatible pattern does not prove who left it, when it was deposited, or who committed the crime.":"توافق النمط لا يثبت هوية من ترك الأثر أو وقت تركه أو من ارتكب الجريمة.",
    "Open enlarged image":"افتح الصورة المكبّرة",
    "Close image":"أغلق الصورة",
    "Lab comparison":"مقارنة مختبرية",
    "Inspect the lab sample before collecting this clue.":"افحص العينة المختبرية قبل جمع هذا الدليل.",
    "Camera playback":"تشغيل تسجيل المراقبة",
    "Replay clip":"أعد تشغيل المقطع",
    "Back 5s":"ارجع 5 ثوانٍ",
    "Forward 5s":"تقدّم 5 ثوانٍ",
    "Playback speed":"سرعة التشغيل",
    "Video could not load. Retry or review the retained records below.":"تعذّر تحميل الفيديو. حاول مجدداً أو راجع السجلات المحفوظة أدناه.",
    "Retry video":"أعد تحميل الفيديو",
    "Retained camera records":"سجلات الكاميرا المحفوظة",
    "The short reconstruction and the archive records are separate: review every retained record.":"المقطع المعاد تمثيله وسجلات الأرشيف منفصلان: راجع جميع السجلات المحفوظة.",
    "Verified lab exhibit":"دليل مختبري تم التحقق منه",
    "Use the original case records alongside this fictional lab exercise.":"استعن بسجلات القضية الأصلية إلى جانب هذا التمرين المختبري الخيالي.",

    "Case {n}":"القضية {n}","Case {n} — BLACKVAULT":"القضية {n} — BLACKVAULT","{title} — BLACKVAULT Investigation":"{title} — تحقيق BLACKVAULT",
    "Progress saved on this device":"تم حفظ تقدمك على هذا الجهاز","Storage unavailable — progress lasts until exit":"التخزين غير متاح — سيُحفظ تقدمك حتى مغادرة الصفحة فقط",
    "{n} / {total} evidence inspected":"تم فحص {n} من {total} أدلة","CASE CLOSED":"القضية مغلقة","INVESTIGATION OPEN":"التحقيق جارٍ",
    "Next: interview suspects":"التالي: استجواب المشتبه بهم","Next: order the timeline":"التالي: ترتيب الأحداث","Next: connect clues":"التالي: ربط الأدلة","Next: submit your answer":"التالي: تقديم إجابتك",
    "You can come back to inspect more clues anytime.":"يمكنك العودة لفحص المزيد من الأدلة في أي وقت.","Compare answers with your evidence. You can return anytime.":"قارن الإجابات بأدلتك. يمكنك العودة في أي وقت.","Use the arrows to put events in time order.":"استخدم الأسهم لترتيب الأحداث زمنياً.","When your theory is ready, submit your answer.":"عندما تصبح استنتاجاتك جاهزة، قدّم إجابتك.",
    "CASE BRIEF / BV-{n}":"ملخص القضية / BV-{n}","Solo investigation":"تحقيق فردي","ACTIVE FILE":"قضية مفتوحة","CASE LOCATION":"موقع القضية",
    "Incident report":"تقرير الحادثة","Investigation objective":"هدف التحقيق","How to solve this case":"كيف تحل هذه القضية؟","Inspect all {n} pieces of evidence.":"افحص جميع الأدلة وعددها {n}.","Interview the {n} suspects.":"استجوب جميع المشتبه بهم وعددهم {n}.","Put events in chronological order.":"رتّب الأحداث زمنياً.","Connect clues that support the same conclusion.":"اربط الأدلة التي تدعم الاستنتاج نفسه.","Choose the culprit, motive, method and three supporting clues.":"اختر المسؤول والدافع والطريقة وثلاثة أدلة تدعم إجابتك.","You can revisit any step before submitting your answer.":"يمكنك العودة إلى أي خطوة قبل تقديم إجابتك.",
    "Review result":"عرض النتيجة","Start: inspect evidence":"ابدأ: افحص الأدلة","View suspects":"عرض المشتبه بهم",
    "EVIDENCE ARCHIVE":"أرشيف الأدلة","Examine the records":"افحص الأدلة","Open a clue, read it and tap Mark inspected. For CCTV, review each frame using Next.":"افتح الدليل واقرأه ثم اضغط «تم الفحص». راجع كل لقطات كاميرات المراقبة باستخدام زر «التالي».","{n} / {total} COLLECTED":"تم جمع {n} من {total}",
    "Selected evidence":"الدليل المحدد","← All evidence":"كل الأدلة ←","Fictional CCTV reconstruction":"إعادة تصوير خيالية لكاميرا المراقبة","Your browser does not support video playback.":"متصفحك لا يدعم تشغيل الفيديو.",
    "CCTV / {time} / RETAINED FRAME":"كاميرا مراقبة / {time} / لقطة محفوظة","ARCHIVE TRANSCRIPT · FRAME {n} OF {total}":"وصف الأرشيف · اللقطة {n} من {total}","← Previous":"السابق →","Next →":"التالي ←","{n} / {total} reviewed":"تمت مراجعة {n} من {total}",
    "Recorded observation:":"الملاحظة المسجلة:","Back to evidence list":"العودة إلى قائمة الأدلة","Mark inspected":"تم الفحص","Evidence filters":"تصفية الأدلة","✓ INSPECTED":"✓ تم الفحص","UNREVIEWED":"لم يُفحص بعد","Open clue →":"افتح الدليل ←",
    "All":"الكل","Document":"وثيقة","Photograph":"صورة","CCTV":"كاميرا مراقبة","Statement":"إفادة",
    "INTERROGATION ROOM":"غرفة الاستجواب","Question the suspects":"استجوب المشتبه بهم","Choose a suspect, then tap each question to reveal their answer. Compare their story with your clues.":"اختر مشتبهاً به، ثم اضغط على كل سؤال لعرض إجابته. قارن روايته بالأدلة.","{n} / {total} QUESTIONS":"{n} من {total} أسئلة","← All suspects":"كل المشتبه بهم ←","Possible motive:":"الدافع المحتمل:","Claimed alibi:":"مكان الوجود بحسب روايته:","RECORDED RESPONSE":"الإجابة المسجلة","{n} / {total} questions completed":"تم طرح {n} من {total} أسئلة","Interview suspect →":"استجوب المشتبه به ←",
    "CHRONOLOGY":"التسلسل الزمني","Reconstruct the sequence":"أعد ترتيب الأحداث","Use ↑ and ↓ to arrange events from earliest to latest. Inspect evidence to reveal missing times.":"استخدم السهمين ↑ و↓ لترتيب الأحداث من الأقدم إلى الأحدث. افحص الأدلة لكشف الأوقات المجهولة.","TIME UNKNOWN — INSPECT {code}":"الوقت مجهول — افحص الدليل {code}","Move {event} earlier":"حرّك الحدث إلى وقت أسبق: {event}","Move {event} later":"حرّك الحدث إلى وقت لاحق: {event}","Your sequence is saved automatically. It will be assessed when you close the case.":"يُحفظ ترتيبك تلقائياً ويُقيّم عند إغلاق القضية.",
    "DEDUCTION BOARD":"لوحة الاستنتاجات","Connect the evidence":"اربط الأدلة","Choose two inspected clues that support the same fact, then connect them.":"اختر دليلين سبق فحصهما يدعمان الحقيقة نفسها، ثم اربطهما.","{n} CONNECTIONS":"عدد الروابط: {n}","Inspect at least two evidence items to create your first link.":"افحص دليلين على الأقل لإنشاء أول رابط.","Open evidence archive":"افتح أرشيف الأدلة","Create a connection":"أنشئ رابطاً","First clue":"الدليل الأول","Second clue":"الدليل الثاني","Choose a clue":"اختر دليلاً","Choose another clue":"اختر دليلاً آخر","Connect clues":"اربط الأدلة","Saved connections":"الروابط المحفوظة","Remove":"إزالة","No connections yet.":"لا توجد روابط بعد.",
    "Correct suspect, motive and method":"المسؤول والدافع والطريقة الصحيحة","Evidence collected":"الأدلة التي جُمعت","Interviews conducted":"الاستجوابات","Timeline accuracy":"دقة التسلسل الزمني","Valid evidence connections":"الروابط الصحيحة بين الأدلة","Supporting exhibits":"الأدلة الداعمة",
    "CASE RESOLUTION":"حل القضية","Case solved":"تم حل القضية","Case closed — theory incomplete":"أُغلقت القضية — الاستنتاج غير مكتمل","Your conclusion has been assessed against the complete investigation.":"تم تقييم استنتاجك بناءً على التحقيق الكامل.","The truth has been uncovered.":"لقد كشفت الحقيقة.","Some parts of your theory were incorrect.":"بعض أجزاء استنتاجك غير صحيحة.","Investigation breakdown":"تفاصيل تقييم التحقيق","Your theory":"استنتاجك","Suspect:":"المسؤول:","Motive:":"الدافع:","Method:":"الطريقة:","Correct":"صحيح","Incorrect":"خطأ","Key deductions":"أهم الاستنتاجات","RETURN TO CASE LIBRARY":"العودة إلى قائمة القضايا","Replay case":"أعد لعب القضية",
    "FINAL REPORT":"التقرير النهائي","Make your accusation":"قدّم اتهامك النهائي","Choose who did it, why, how, and three clues that prove your answer. Your score and the solution appear after you submit.":"اختر من فعل ذلك، ولماذا وكيف، وثلاثة أدلة تثبت إجابتك. ستظهر نتيجتك والحل بعد الإرسال.","1. Who did it?":"1. من المسؤول؟","2. Why did they do it?":"2. ما الدافع؟","3. How did they do it?":"3. كيف حدث ذلك؟","4. Choose exactly three supporting clues":"4. اختر ثلاثة أدلة داعمة بالضبط","Inspect evidence before submitting.":"افحص الأدلة قبل تقديم الإجابة.","{n} / 3 selected":"تم اختيار {n} من 3","Submit answer →":"قدّم إجابتك ←",
    "Restart investigation?":"هل تريد إعادة التحقيق؟","This will erase the current case progress and notebook.":"سيؤدي ذلك إلى مسح تقدمك الحالي وملاحظاتك في هذه القضية.","New investigation started":"بدأ تحقيق جديد","Evidence added to case file":"أُضيف الدليل إلى ملف القضية","Choose exactly three exhibits":"اختر ثلاثة أدلة بالضبط","Choose two different exhibits":"اختر دليلين مختلفين","Connection already recorded":"هذا الرابط مسجل مسبقاً","Connection added":"تمت إضافة الرابط","Select exactly three supporting exhibits":"اختر ثلاثة أدلة داعمة بالضبط","Close this investigation?":"هل تريد إغلاق التحقيق؟","Your report will be graded and the solution revealed. To try again, restart the case.":"سيُقيّم تقريرك ويُكشف الحل. لإعادة المحاولة، أعد بدء القضية.","Select valid answers and three inspected evidence items.":"اختر إجابات صحيحة من القائمة وثلاثة أدلة سبق فحصها.",
    "Not started":"لم تبدأ بعد","Result: {n}/100":"النتيجة: {n}/100","{n}/{total} clues inspected":"تم فحص {n} من {total} أدلة","Review result →":"عرض النتيجة ←","Continue case →":"متابعة القضية ←","Play case →":"العب القضية ←","Start here":"ابدأ هنا","Theft":"سرقة","Murder":"جريمة قتل","Fraud":"احتيال",
    "Case closed — review any stage":"القضية مغلقة — يمكنك مراجعة أي مرحلة","{n} / 5 checkpoints verified":"تم التحقق من {n} من 5 مراحل",
    "Verify the previous checkpoint first.":"تحقق من المرحلة السابقة أولاً.","Finish this stage before checking.":"أكمل هذه المرحلة قبل التحقق.",
    "Checkpoint {n} of 5":"التحقق من المرحلة {n} من 5","Correct answer:":"الإجابة الصحيحة:","Checkpoint verified":"تم التحقق من المرحلة",
    "All events are in the correct chronological order.":"جميع الأحداث مرتبة زمنياً بشكل صحيح.","All four required evidence connections are correct.":"جميع الروابط الأربعة المطلوبة بين الأدلة صحيحة.",
    "Check your deduction":"تحقق من استنتاجك","Verify this step before moving on. You can retry without losing points.":"تحقق من هذه المرحلة قبل الانتقال إلى التالية. يمكنك إعادة المحاولة دون خسارة نقاط.",
    "Inspect every clue to unlock the question. ({n}/{total})":"افحص كل الأدلة لفتح السؤال. ({n}/{total})","Ask every suspect question to unlock the checkpoint. ({n}/{total})":"اطرح جميع الأسئلة على المشتبه بهم لفتح التحقق. ({n}/{total})",
    "{n} of {total} events are in the correct positions. Compare their times and move the rows.":"{n} من {total} أحداث في ترتيبها الصحيح. قارن الأوقات وحرّك الأحداث.",
    "{n} of {total} required connections found. {extra} other connection(s) do not match the required facts.":"تم العثور على {n} من {total} روابط مطلوبة. عدد الروابط الأخرى التي لا تطابق الحقائق المطلوبة: {extra}.",
    "Not quite — try again":"لم تصل إلى الإجابة الصحيحة بعد — حاول مجدداً","When every event is in order, check your timeline.":"عند ترتيب جميع الأحداث زمنياً، تحقق من التسلسل.","Match all four facts above, then check your connections. Only those four pairs are required.":"اربط الدليلين المناسبين لكل حقيقة من الحقائق الأربع أعلاه، ثم تحقق من روابطك. هذه الروابط الأربعة فقط مطلوبة.",
    "Check my answer":"تحقق من إجابتي","Check timeline":"تحقق من ترتيب الأحداث","Check connections":"تحقق من الروابط",
    "Four connections to find":"أربعة روابط عليك اكتشافها","For each fact, connect the two records that establish it.":"لكل حقيقة، اربط الدليلين اللذين يثبتانها.","✓ Verified":"✓ مؤكد","Not matched yet":"لم يُربط بعد",
    "Complete each checkpoint to unlock the next stage.":"تحقق من كل مرحلة لفتح المرحلة التالية.",
    "Verify each stage to unlock the next. You can revisit earlier stages anytime.":"تحقق من كل مرحلة لفتح المرحلة التالية. يمكنك العودة إلى المراحل السابقة في أي وقت.",
    "✓ Required connection":"✓ رابط مطلوب","Not one of the four required pairs":"ليس من الروابط الأربعة المطلوبة",
    "Review the case materials and try again. No answers are revealed.":"راجع مواد القضية وحاول مرة أخرى. لن تظهر لك الإجابة الصحيحة.",
    "Review previous checkpoint answers":"راجع إجابات المراحل السابقة","Review previous answers":"راجع الإجابات السابقة","Return to current checkpoint":"العودة إلى المرحلة الحالية",
    "Only checkpoints you have verified are shown here. Use them to help with the current stage.":"تظهر هنا فقط المراحل التي تحققت منها بنجاح. استعِن بها في المرحلة الحالية.",
    "Checkpoint {n} — {stage}":"المرحلة {n} — {stage}","Verified":"تم التحقق",
    "Verified chronological order":"التسلسل الزمني الصحيح","Verified evidence connections":"الروابط الصحيحة بين الأدلة",
    "All cases":"كل القضايا","Briefing":"الملخص","Evidence":"الأدلة","Suspects":"المشتبه بهم","Timeline":"التسلسل الزمني","Submit answer":"قدّم إجابتك","Notebook":"دفتر الملاحظات","Language":"اللغة"
  };
  function create(lang){
    const isArabic=lang==="ar";
    const t=(key,values={})=>{
      const str=(isArabic?ar[key]:null)||key;
      return str.replace(/\{(\w+)\}/g,(match,id)=>Object.hasOwn(values,id)?String(values[id]):match);
    };
    return {lang:isArabic?"ar":"en",isArabic,t};
  }
  function init(w){
    let stored;
    try{stored=w.localStorage.getItem("blackvault:language")}catch{}
    const explicit=new URLSearchParams(w.location.search).get("lang");
    const api=create(["ar","en"].includes(explicit)?explicit:stored);
    try{w.localStorage.setItem("blackvault:language",api.lang)}catch{}
    const d=w.document;
    d.documentElement.lang=api.lang;d.documentElement.dir=api.isArabic?"rtl":"ltr";
    api.url=(href,lang=api.lang)=>{const u=new URL(href,w.location.href);u.searchParams.set("lang",lang);u.searchParams.set("build","7");return u.href;};
    api.localizeCase=c=>api.isArabic?w.BlackvaultArabic.localize(c):c;
    if(api.isArabic){
      d.querySelectorAll("[data-ar]").forEach(el=>el.textContent=el.dataset.ar);
      d.querySelectorAll("[data-ar-html]").forEach(el=>el.innerHTML=el.dataset.arHtml);
      d.querySelectorAll("[data-ar-label]").forEach(el=>el.setAttribute("aria-label",el.dataset.arLabel));
      d.querySelectorAll("[data-ar-placeholder]").forEach(el=>el.setAttribute("placeholder",el.dataset.arPlaceholder));
      d.querySelectorAll("[data-ar-content]").forEach(el=>el.setAttribute("content",el.dataset.arContent));
    }
    d.querySelectorAll(".language-switch").forEach(el=>{
      el.textContent=api.isArabic?"English":"العربية";
      el.lang=api.isArabic?"en":"ar";el.dir=api.isArabic?"ltr":"rtl";
      el.setAttribute("aria-label",api.isArabic?"Switch to English":"التبديل إلى العربية");
      el.href=api.url(w.location.href,api.isArabic?"en":"ar");
    });
    d.querySelectorAll("a[href]").forEach(el=>{
      const href=el.getAttribute("href");
      if(href.startsWith("index.html")||href.startsWith("investigate.html")||href.startsWith("multiplayer.html")||href.startsWith("field.html"))el.href=api.url(href);
    });
    if(api.isArabic && !d.body.classList.contains("investigation-body"))d.title="BLACKVAULT — لكل سر حكاية";
    return api;
  }
  return {create,init,ar};
});

