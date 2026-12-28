/* BLACKVAULT V8.1 — original fictional case supplements.
   Each challenge is tied to explicit primary records; no external knowledge required. */
(function(root,factory){const api=factory();if(typeof module==="object")module.exports=api;else root.BlackvaultAdvanced=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
const R=(id,type,time,en,ar,extra={})=>({id,type,time,en,ar,...extra});
const C=(question,arQuestion,answer,arAnswer,aliases=[])=>({question,arQuestion,answer,arAnswer,aliases});
const data={
"last-train":{
 duration:"45–60 min",
 records:[
 R("return-scan","Document","22:58",["Badge return bench","Station reception","Two green badges are recorded.","22:31 V-12 assigned to Soren Voss of SV Consultancy; 22:36 V-18 assigned to courier R. Karim of Meridian Delivery. V-18 returned at 22:47; V-12 returned at 22:58. No transfer recorded. Both badges were green.","Badge colour alone is ambiguous; assignment and return records distinguish the two visitors."],["سجل إعادة بطاقات الزوار","استقبال المحطة","سُجلت بطاقتان خضراوان.","22:31 سُلّمت V-12 إلى سورين فوس من SV للاستشارات؛ 22:36 سُلّمت V-18 إلى المندوب ر. كريم من ميريديان للتوصيل. أُعيدت V-18 عند 22:47 وV-12 عند 22:58. لا يوجد نقل مسجل. كلتاهما خضراء.","لون البطاقة وحده ملتبس؛ سجلا التخصيص والإعادة يميزان الزائرين."]),
 R("phone-clock","Document","23:26",["Independent phone clock calibration","Newsroom systems","Two systems disagree on a timestamp.","Console export: cancellation call displayed at 22:53. Calibration against the station clock shows the console was 3 minutes fast at that moment. Call duration: 41 seconds. No other cancellation call entered the queue.","Correct the console reading before comparing it with the station timeline."],["معايرة مستقلة لساعة الهاتف","أنظمة غرفة الأخبار","يختلف توقيت نظامين.","يظهر اتصال الإلغاء في سجل المُبدّل عند 22:53. أظهرت المعايرة بساعة المحطة أن المُبدّل كان متقدماً 3 دقائق آنذاك. مدة الاتصال 41 ثانية. لم يدخل أي اتصال إلغاء آخر.","صحّح قراءة المُبدّل قبل مقارنتها بتسلسل المحطة."]),
 R("dispatch","Document","22:49",["Dispatch incident log","Northline control desk","A separate passenger complaint is recorded.","22:46 — Mira flags a late luggage transfer. 22:49 — Dane reports a passenger ticket dispute at platform 4; the complaint concerned a different passenger. These records do not mention Cole's meeting.","The luggage and ticket disputes are genuine but do not explain the false cancellation."],["سجل حوادث التحكم","مكتب التحكم بنورثلاين","سُجلت شكوى منفصلة لمسافر.","22:46 أبلغت ميرا عن تأخر نقل الأمتعة. 22:49 أبلغ دين عن نزاع تذكرة في الرصيف 4؛ يخص راكباً آخر. لا تذكر السجلات اجتماع كول.","مشكلتا الأمتعة والتذكرة حقيقيتان لكنهما لا تفسران الإلغاء المزيف."])
 ],
 extraTimeline:[["x1","22:47","Courier returns badge V-18","المندوب يعيد البطاقة V-18","return-scan"],["x2","22:58","Badge V-12 returned","إعادة البطاقة V-12","return-scan"]],
 interview:["voss","Did you return your visitor badge before the cancellation call?","I thought so. Reception may have kept the badge longer than I remember.","هل أعدت بطاقة الزائر قبل اتصال الإلغاء؟","أظن ذلك. ربما أبقى الاستقبال البطاقة مدة أطول مما أتذكر."],
 evidence:C("The call console was fast. What was the actual station-clock time of the cancellation call? Enter HH:MM.","كانت ساعة مُبدّل الهاتف متقدمة. ما وقت اتصال الإلغاء وفق ساعة المحطة؟ اكتب الساعة والدقيقة.","22:50","22:50"),
 suspects:C("Which exact badge code contradicts the consultancy visitor's early-departure account?","ما رمز البطاقة المحدد الذي يناقض رواية مغادرة زائر شركة الاستشارات المبكرة؟","V-12","V-12",["V12"])
},
"silent-room":{
 duration:"45–65 min",
 records:[
 R("hall-camera","CCTV","19:58",["Hallway camera excerpt","Building reception","Camera is outside the study; interior not visible.","Two silhouettes are visible at different moments. The camera does not establish identities or what happened in the study. The hallway recorder was 2 minutes slow; use the independent reception log for actual time.","The camera corroborates traffic in the hall, not guilt."],["مقطع كاميرا الردهة","استقبال المبنى","الكاميرا خارج المكتب ولا ترى داخله.","يظهر شخصان في وقتين مختلفين. لا تحدد الكاميرا هوياتهما أو ما حدث داخل المكتب. ساعة آلة التسجيل متأخرة دقيقتين؛ استخدم سجل الاستقبال للوقت الفعلي.","تؤيد الكاميرا حركة الردهة، ولا تثبت الإدانة."],{video:"assets/cam-study-hall.mp4",frames:[["19:22","A figure enters the hall; face not identifiable.","يدخل شخص الردهة؛ الوجه غير واضح."],["19:56","A figure passes toward the exit.","يمر شخص باتجاه المخرج."]]}),
 R("hall-clock","Document","20:18",["Reception recorder calibration","Building systems technician","A clock offset was independently measured.","The hallway recorder showed 19:56 when the reception terminal recorded 19:58. It was two minutes slow. The technician confirmed no interruption or missing footage between these events.","Add two minutes to the recorder timestamp."],["معايرة مسجل الردهة","فني أنظمة المبنى","قِيس فرق التوقيت بصورة مستقلة.","عرض سجل الردهة 19:56 فيما سجل جهاز الاستقبال 19:58. كانت ساعته متأخرة دقيقتين. أكد الفني عدم وجود انقطاع أو لقطات مفقودة بين الحدثين.","أضف دقيقتين إلى توقيت مسجل الردهة."]),
 R("library-note","Document","20:10",["Library sign-in correction","Library desk","One signature was initially attributed to the wrong person.","The 19:18 entry H. Price was overwritten by the attendant as Helen Price, badge L-63. Staff and attendees independently place her there through 20:10. A previous complaint about Marlow concerned access to books, not the corrected research manuscript.","The overwritten signature needs corroboration; it is not evidence of a fabricated alibi."],["تصحيح سجل حضور المكتبة","مكتب المكتبة","نُسب توقيع في البداية إلى شخص آخر.","صحح الموظف قيد 19:18 باسم H. Price إلى هيلين برايس، البطاقة L-63. يثبت الموظفون والحضور وجودها حتى 20:10 بصورة مستقلة. تتعلق شكوى سابقة ضد مارلو باستعارة الكتب لا بالمخطوطة البحثية المصححة.","يحتاج التوقيع المصحح إلى تأييد مستقل؛ لا يثبت اختلاق حجة غياب."])
 ],
 extraTimeline:[["x1","19:18","Library attendance recorded","تسجيل حضور المكتبة","library-note"],["x2","20:18","Recorder calibration certified","اعتماد معايرة المسجل","hall-clock"]],
 interview:["clara","What time did reception record your departure?","I cannot remember precisely. The camera clock should settle it.","في أي وقت سجل الاستقبال مغادرتك؟","لا أتذكر بدقة. يفترض أن تحسم ساعة الكاميرا الأمر."],
 evidence:C("The recorder shows a departure at 19:56. What is the corrected time? Enter HH:MM.","يعرض المسجل مغادرة عند 19:56. ما الوقت المصحح؟ اكتب الساعة والدقيقة.","19:58","19:58"),
 suspects:C("Give the exact exhibit code of the independently corroborated corrected library sign-in.","اكتب رمز الدليل المحدد لسجل حضور المكتبة المصحح والمؤيد بشكل مستقل.","E-10","E-10",["E10","10"])
},
"blackout":{
 duration:"50–70 min",
 records:[
 R("restored-camera","CCTV","20:14",["Restored corridor camera","Archive security","Recording resumes after the genuine district outage.","At restoration, a corridor camera shows a figure with a bulky burgundy case. Identity is unclear. No recording exists during the outage itself; the utility bulletin and exit records are independent.","Do not infer what happened in the unrecorded interval from the first restored frame."],["كاميرا الممر بعد عودة الكهرباء","أمن الأرشيف","يستأنف التسجيل بعد الانقطاع الحقيقي.","تظهر كاميرا الممر عند عودة الكهرباء شخصاً يحمل حافظة وثائق كبيرة عنابية. الهوية غير واضحة. لا تسجيل أثناء الانقطاع؛ نشرة الكهرباء وسجل الخروج مستقلان.","لا تستنتج ما حدث أثناء غياب التسجيل من أول لقطة بعد العودة."],{video:"assets/cam-blackout-restore.mp4",frames:[["20:12","Emergency lamps and the corridor are visible as recording resumes.","تظهر مصابيح الطوارئ والممر عند استئناف التسجيل."],["20:14","A figure carrying a bulky case crosses the corridor.","يعبر شخص يحمل حافظة كبيرة الممر."]]}),
 R("battery","Document","20:26",["Utility and recorder service reconciliation","District utility technician","Recorder restart is not the same as alarm restoration.","District meter: power interrupted 20:01; restored 20:12. The archive recorder logs its first valid frame at 20:12. The alarm panel completed its self-test at 20:16. The recorder gap and alarm verification gap are different intervals.","Calculate the power outage from the independent district meter, not the alarm self-test."],["مطابقة سجلات الكهرباء والمسجل","فني كهرباء الحي","إعادة تشغيل المسجل لا تعني استعادة تحقق الإنذار.","عداد الحي: انقطاع الكهرباء 20:01 وعودتها 20:12. أول لقطة صالحة للمسجل عند 20:12. أكمل جهاز الإنذار اختباره الذاتي عند 20:16. انقطاع تسجيل الكاميرا وفترة تحقق الإنذار مختلفان.","احسب مدة انقطاع الكهرباء من عداد الحي المستقل لا من اختبار الإنذار."]),
 R("seal","Document","20:17",["Unrelated display transfer","Exhibition inventory office","Another burgundy document case was logged that night.","At 19:34, curator Noor signed a transfer for sealed display replica R-19. At 20:17, the replica case was weighed and still sealed in the office. Register MT-184 was not listed in that transfer. Two burgundy cases of the same general style existed.","Colour alone does not establish which item was carried; the sealed replica remained accounted for."],["نقل معروض غير ذي صلة","مكتب جرد المعرض","سُجلت حافظة عنابية أخرى في تلك الليلة.","عند 19:34 وقعت تاليا نور نقل النسخة المختومة R-19. وعند 20:17 وُزنت حافظة النسخة وكانت لا تزال مختومة في المكتب. لم يُذكر السجل MT-184 في النقل. كانت هناك حافظتان عنابيتان متشابهتان.","اللون وحده لا يحدد ما حُمل؛ بقيت النسخة المختومة موثقة."])
 ],
 extraTimeline:[["x1","19:34","Replica transfer signed","توقيع نقل النسخة","seal"],["x2","20:16","Alarm self-test finishes","انتهاء اختبار الإنذار","battery"]],
 interview:["blake","Did your exit receipt identify the returned item?","The desk should have filled it in. I did not wait for their checks.","هل حدد إيصال خروجك القطعة التي أعدتها؟","كان يجب أن يملأ المكتب الخانة. لم أنتظر التحقق."],
 evidence:C("How many minutes did the independent district power outage last? Enter a number.","كم دقيقة استمر انقطاع كهرباء الحي وفق العداد المستقل؟ اكتب رقماً.","11","11",["11 minutes","11 دقيقة","eleven"]),
 suspects:C("What exact item code belongs to the sealed, unrelated replica, rather than missing MT-184?","ما رمز القطعة المختومة غير المرتبطة بالقضية بدلاً من السجل المفقود MT-184؟","R-19","R-19",["R19"])
},
"missing-negative":{
 duration:"45–60 min",
 records:[
 R("print-clock","Document","19:18",["Print queue calibration","Archive technician","The workstation clock and badge clock disagree.","The 18:55 time on job 4098 was generated by a workstation that was four minutes fast. Badge controller time is correct. Job 4099 began after job 4098 and did not produce an exhibition print.","The actual proof production time must be corrected before reconstructing the movements."],["معايرة ساعة قائمة الطباعة","فني الأرشيف","تختلف ساعة محطة الطباعة عن ساعة البطاقات.","توقيت 18:55 للعملية 4098 صادر عن محطة متقدمة أربع دقائق. ساعة وحدة البطاقات صحيحة. بدأت العملية 4099 بعد 4098 ولم تنتج نسخة عرض.","يجب تصحيح توقيت إنتاج نسخة العرض قبل إعادة بناء التحركات."]),
 R("replica-proof","Photograph","18:57",["Contact sheet comparison: frame 11","Archive visual records","A near-identical photograph provides a tempting false lead.","Frame 11 shows the same warehouse from a wider angle; a worker obscures part of the wall. Its restoration plaque remains visible at the edge. Frame 12 matches the exhibited print exactly in perspective, except for the repeated brick pattern.","Frame 11 is not the source of the replacement; compare matching scene geometry rather than the subject alone."],["مقارنة لوحة الصور: الإطار 11","السجلات البصرية للأرشيف","صورة متشابهة قد تقود إلى استنتاج خاطئ.","يُظهر الإطار 11 المستودع نفسه من زاوية أوسع؛ يحجب عامل جزءاً من الجدار. تبقى لوحة الترميم مرئية عند الطرف. يتطابق منظور الإطار 12 مع نسخة العرض باستثناء نمط الطوب المتكرر.","الإطار 11 ليس مصدر النسخة البديلة؛ قارن هندسة المشهد لا موضوع الصورة وحده."]),
 R("receipt-copy","Document","19:12",["Duplicate delivery receipt","Gallery desk","A second delivery bears a similar signature.","At 18:47, Leo Chen delivered label stock receipt L-4098 to the reading-room desk. Its number resembles print job 4098 but is a different ledger namespace. It records paper labels, not photographs. At 19:12 a gallery inspection recorded the replacement image in frame.","Matching digits do not establish a matching transaction. The print station log records the actual print job."],["نسخة إيصال التسليم","مكتب المعرض","حمل تسليم ثان توقيعاً مشابهاً.","عند 18:47 سلّم ليو تشين ورق الملصقات بالإيصال L-4098 إلى مكتب قاعة القراءة. رقمه يشبه عملية الطباعة 4098 لكنه من سجل مختلف. يخص ملصقات ورقية لا صوراً. وثق فحص المعرض عند 19:12 الصورة البديلة في إطارها.","تطابق الأرقام لا يعني تطابق المعاملة. يسجل جهاز الطباعة عملية الطباعة الفعلية."])
 ],
 extraTimeline:[["x1","18:47","Label stock delivered","تسليم ورق الملصقات","receipt-copy"],["x2","19:18","Print clock offset certified","اعتماد فرق ساعة الطباعة","print-clock"]],
 interview:["leo","Your receipt resembles the print job number. Did you retrieve a photographic negative?","No. L-4098 is a label delivery receipt; the L prefix identifies the desk ledger.","يشبه رقم إيصالك رقم عملية الطباعة. هل استلمت سالباً فوتوغرافياً؟","لا. L-4098 إيصال تسليم ملصقات؛ تحدد L سجل المكتب."],
 evidence:C("At what actual controller-clock time did job 4098 produce the exhibition proof? Enter HH:MM.","في أي وقت فعلي وفق وحدة البطاقات أنتجت عملية 4098 نسخة العرض؟ اكتب الساعة والدقيقة.","18:51","18:51"),
 suspects:C("Enter the exact label-delivery receipt identifier that is not the print job.","اكتب معرّف إيصال تسليم الملصقات الذي لا يخص عملية الطباعة.","L-4098","L-4098",["L4098"])
},
"red-ledger":{
 duration:"45–65 min",
 records:[
 R("cash-log","Document","09:27",["Bank settlement extract","Foundation reconciliation","Three settlement amounts and one reversed transfer.","Posted payments to Lark & Co.: 1,260; 845; 395 accounting credits. A separate 200-credit transfer was reversed before settlement and is not included in the posted amounts. Currency is a fictional accounting unit.","The actual diverted total is the sum of posted payments, excluding the reversed transfer."],["كشف التسوية المصرفية","مطابقة حسابات المؤسسة","ثلاث دفعات مسوّاة وتحويل ملغى.","الدفعات المسوّاة لشركة Lark & Co.: 1,260 و845 و395 وحدة حسابية. أُلغي تحويل آخر بقيمة 200 قبل التسوية ولا يشمله المجموع المسوّى. الوحدة الحسابية خيالية.","المبلغ المحوّل فعلياً هو مجموع الدفعات المسوّاة دون التحويل الملغى."]),
 R("accounts-camera","CCTV","09:45",["Accounts office corridor","Facilities security","An anonymized corridor reconstruction.","A figure carries a red binder past the accounts door. Badge details and binder contents are not visible. The clip cannot identify the owner or establish who edited the electronic records.","Use the electronic revision history rather than identifying a person by possession of a binder."],["ممر مكتب الحسابات","أمن المرافق","إعادة تصوير مجهّلة للممر.","يمر شخص يحمل ملفاً أحمر أمام باب الحسابات. لا تظهر تفاصيل البطاقة ولا محتوى الملف. لا يحدد المقطع المالك أو محرر السجلات الإلكترونية.","استخدم سجل التعديلات الإلكتروني بدلاً من تحديد المسؤول من حيازته الملف."],{video:"assets/cam-ledger-office.mp4",frames:[["09:44","A figure enters the accounts corridor.","يدخل شخص ممر الحسابات."],["09:45","The red binder is visible, but its contents are not.","يظهر الملف الأحمر دون محتواه."]]}),
 R("permission","Document","09:49",["Independent permissions register","System administration","An old shared login was retired.","Read-only role VIEW-2 assigned to Rhea; submission role SUB-1 assigned to Jon; beneficiary editor role REV-4 assigned to Caleb Flint. Retired account FIN-OLD was disabled before the reimbursement changes. The audit history attributes the beneficiary edits to REV-4.","The retired login cannot explain these revisions; only the active editor role could change recipients."],["سجل صلاحيات مستقل","إدارة النظام","أُلغي حساب مشترك قديم.","دور القراءة VIEW-2 لريا؛ دور التقديم SUB-1 لجون؛ دور تعديل المستفيد REV-4 لكاليب فلينت. عُطّل حساب FIN-OLD قبل تعديلات التعويضات. ينسب سجل التدقيق تعديلات المستفيد إلى REV-4.","لا يفسر الحساب الملغى التعديلات؛ يملك دور المحرر الفعّال وحده صلاحية تغيير المستفيدين."])
 ],
 extraTimeline:[["x1","09:27","Settlement extract obtained","استلام كشف التسوية","cash-log"],["x2","09:49","Permissions register exported","تصدير سجل الصلاحيات","permission"]],
 interview:["rhea","Could the retired finance account have been used to edit beneficiaries?","IT disabled it before these changes. My active role is read-only.","هل كان يمكن استخدام حساب المالية الملغى لتعديل المستفيدين؟","عطّلته تقنية المعلومات قبل التعديلات. دوري الفعّال للقراءة فقط."],
 evidence:C("What is the total posted amount sent to Lark & Co., excluding the reversed transfer? Enter digits.","ما مجموع المبلغ المسوّى المحوّل إلى Lark & Co. باستثناء التحويل الملغى؟ اكتب الأرقام.","2500","2500",["2,500","2500 credits","2500 وحدة"]),
 suspects:C("What exact active editor role can change beneficiaries?","ما رمز دور المحرر الفعّال الذي يستطيع تغيير المستفيدين؟","REV-4","REV-4",["REV4"])
},
"room-17":{
 duration:"45–60 min",
 records:[
 R("lobby-camera","CCTV","07:25",["Lobby camera excerpt","Hotel security","A guest passes the lobby without luggage.","A figure in a light coat walks toward the breakfast area. No luggage is visible. Faces and room number cannot be confirmed from this camera. The guest's call independently establishes her intended return.","The camera is consistent with a temporary departure, not proof of identity or consent to checkout."],["مقطع كاميرا البهو","أمن الفندق","يمر نزيل في البهو دون أمتعة.","يتجه شخص بمعطف فاتح إلى منطقة الإفطار دون أمتعة ظاهرة. لا يمكن تأكيد الوجه أو رقم الغرفة. يثبت اتصال النزيلة نيتها العودة بصورة مستقلة.","تتوافق الكاميرا مع خروج مؤقت، ولا تثبت الهوية أو الموافقة على المغادرة."],{video:"assets/cam-room17-lobby.mp4",frames:[["07:24","A figure stands near the lobby doors with no visible luggage.","يقف شخص قرب أبواب البهو دون أمتعة ظاهرة."],["07:25","The figure moves toward the breakfast area.","يتجه الشخص إلى منطقة الإفطار."]]}),
 R("occupancy","Document","07:31",["Room-class booking capacity","Reservations desk","The arrival estimate includes a room already occupied.","Corporate party HN-303 needs 4 rooms of class B. Only 3 class-B rooms are available. Room 17 remains occupied until tomorrow. An unrelated class-A vacancy cannot satisfy the class-B agreement without approval; none was given.","The shortfall is one class-B room; a vacancy in a different class is irrelevant."],["سعة حجوزات فئة الغرف","مكتب الحجوزات","يشمل تقدير الوصول غرفة مشغولة.","تحتاج مجموعة HN-303 إلى أربع غرف من الفئة B. تتوفر ثلاث غرف فقط من الفئة B. تبقى الغرفة 17 مشغولة حتى غد. لا تلبي غرفة شاغرة من الفئة A الاتفاق دون موافقة؛ لم تُعطَ موافقة.","النقص غرفة واحدة من الفئة B؛ لا يحله شغور في فئة أخرى."]),
 R("terminal","Document","07:46",["Terminal and receipt correlation","Hotel systems","Two employees shared a desk, not a login.","The checkout receipt was generated by user OM-17 at 07:42. The booking status was updated by OM-17 at 07:43. Anna's role HS-02 is view-only and Milo's GS-05 is limited to welfare calls. The desk terminal is shared; the account identifiers are individual.","The account audit distinguishes an individual operator from a shared physical terminal."],["مطابقة الجهاز والإيصال","أنظمة الفندق","شارك موظفان مكتباً لا حساباً.","أنشأ المستخدم OM-17 إيصال المغادرة عند 07:42. حدّث OM-17 حالة الحجز عند 07:43. دور آنا HS-02 للقراءة فقط ودور مايلو GS-05 لاتصالات الرعاية. الجهاز مشترك لكن معرّفات الحسابات فردية.","يميز تدقيق الحسابات بين المستخدم الفردي والجهاز المشترك."])
 ],
 extraTimeline:[["x1","07:25","Guest passes breakfast lobby","مرور النزيلة باتجاه بهو الإفطار","lobby-camera"],["x2","07:31","Class B shortage documented","توثيق نقص غرف الفئة B","occupancy"]],
 interview:["mercer","Did a class-A vacancy satisfy the corporate request?","No, the contract specified class B; we still needed one room.","هل لبّت غرفة شاغرة من الفئة A طلب الشركة؟","لا، حدد العقد الفئة B؛ كنا بحاجة إلى غرفة واحدة."],
 evidence:C("How many class-B rooms were missing from the corporate booking capacity? Enter a number.","كم غرفة من الفئة B كانت ناقصة لتلبية الحجز الجماعي؟ اكتب رقماً.","1","1",["one","واحد","واحدة","1 room","غرفة واحدة"]),
 suspects:C("Enter the operator account code that generated the receipt AND changed the booking.","اكتب رمز حساب المستخدم الذي أنشأ الإيصال وغيّر حالة الحجز معاً.","OM-17","OM-17",["OM17"])
}
};
const digits=s=>String(s??"").replace(/[٠-٩]/g,c=>"٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/[۰-۹]/g,c=>"۰۱۲۳۴۵۶۷۸۹".indexOf(c));
const norm=s=>digits(s).normalize("NFKC").toLowerCase().replace(/[\u064b-\u065f\u0670]/g,"").replace(/[أإآ]/g,"ا").replace(/\s+/g," ").trim().replace(/[.]$/,"");
function challenge(id,stage,lang="en"){const c=data[id]?.[stage];return c?{prompt:lang==="ar"?c.arQuestion:c.question,answer:lang==="ar"?c.arAnswer:c.answer}:null}
function verify(id,stage,answer){
 const c=data[id]?.[stage];if(!c)return true;const v=norm(answer),expected=norm(c.answer);
 if([c.answer,c.arAnswer,...c.aliases].some(x=>norm(x)===v))return true;
 // Formatting is forgiving, but exact factual values are still required.
 if(/^\d{2}:\d{2}$/.test(expected)){
  const m=v.match(/^(?:at\s+|الساعه\s+|الساعة\s+)?(\d{1,2})\s*[:h.]\s*(\d{2})\s*(am|pm|a\.m\.|p\.m\.|صباحا|مساء|مساءً|ص|م)?$/);
  if(!m)return false;let h=Number(m[1]),min=Number(m[2]);if(m[3]){if(h<1||h>12)return false;const pm=/^(?:p|م)/.test(m[3]);h=(h%12)+(pm?12:0)}return h<24&&min<60&&String(h).padStart(2,"0")+":"+String(min).padStart(2,"0")===expected;
 }
 if(/^\d+$/.test(expected)){
  const m=v.match(/^(\d{1,3}(?:[,٬ ]\d{3})+|\d+)\s*(?:minutes?|mins?|rooms?|usd|dollars?|دقيق[هة]|دقائق|غرف[هة]|غرف|دولار(?:ات)?|\$)?$/);
  return !!m&&Number(m[1].replace(/[,٬ ]/g,""))===Number(expected);
 }
 if(/^[a-z]+-\d+$/.test(expected)){
  const m=v.match(/^(?:(?:badge|code|role|operator|receipt|exhibit|item|reference|account|رمز|بطاق[هة]|حساب|دليل|ايصال|معرف)\s+)?([a-z]+)\s*[-‐‑–—]?\s*(\d+)$/);
  return !!m&&m[1]+"-"+m[2]===expected;
 }
 return false;
}
function add(cases){
 for(const c of cases){const x=data[c.id];if(!x)continue;
  c.edition=9;c.difficulty="Expert";c.duration=x.duration;
  if(c.id==="missing-negative"){
   c.evidence.find(e=>e.id==="original").image="assets/evidence-harbor-original.webp";
   c.evidence.find(e=>e.id==="replacement").image="assets/evidence-harbor-replacement.webp";
  }
  // Correct old displayed recorder timestamps to canonical independent-clock times.
  if(c.id==="last-train")c.timeline.find(t=>t.id==="t4").time="22:50";
  if(c.id==="missing-negative")c.timeline.find(t=>t.id==="t5").time="18:51";
  for(const r of x.records){
   const [title,source,summary,detail,finding]=r.en;
   const code="E-"+String(c.evidence.length+1).padStart(2,"0");
   c.evidence.push({id:r.id,type:r.type,code,title,source,time:r.time,summary,detail,finding,
    ...(r.frames?{frames:r.frames.map(([time,caption])=>({time,caption})),video:r.video,videoCaption:"Fictional CCTV reconstruction. Compare the written retained frames and independent records."}:{})});
  }
  for(const [id,time,label,,evidence] of x.extraTimeline)c.timeline.push({id,time,label,evidence});
  c.timeline.sort((a,b)=>a.time.localeCompare(b.time));
  if(c.id==="missing-negative")c.evidence.find(e=>e.id==="replica-proof").image="assets/evidence-harbor-frame11.webp";
  c.timelineStart=[...c.timelineStart,...x.extraTimeline.map(t=>t[0])];
  const [suspect,q,a]=x.interview;c.suspects.find(s=>s.id===suspect).questions.push({q,a});
  // Timestamp annotations live in exhibits, not on the chronology puzzle.
  for(const e of c.evidence){const events=c.timeline.filter(t=>t.evidence===e.id);if(events.length)e.detail+="\n\nChronology record: "+events.map(t=>((c.id==="last-train"&&t.id==="t4")||(c.id==="missing-negative"&&t.id==="t5")?"Calibrated time — inspect the clock record":t.time)+" — "+t.label).join("; ")+".";
  }
 }
 return cases;
}
function addArabic(translations,cases){
 for(const c of Object.values(cases)){const x=data[c.id],a=translations[c.id];if(!x||!a)continue;
  const oldLabels=Object.fromEntries(c.timeline.filter(t=>t.id.startsWith("t")).sort((a,b)=>Number(a.id.slice(1))-Number(b.id.slice(1))).map((t,i)=>[t.id,a.timeline[i]]));
  for(const [id,, ,label] of x.extraTimeline)oldLabels[id]=label;
  a.timeline=c.timeline.map(t=>oldLabels[t.id]);
  for(const r of x.records)a.evidence[r.id]=[...r.ar,...(r.frames?[r.frames.map(f=>f[2]),"إعادة تصوير خيالية لكاميرا مراقبة. قارن اللقطات المحفوظة بالسجلات المستقلة."]:[])];
  for(const e of c.evidence){const events=c.timeline.filter(t=>t.evidence===e.id);if(events.length)a.evidence[e.id][3]+="\n\nالسجل الزمني: "+events.map(t=>((c.id==="last-train"&&t.id==="t4")||(c.id==="missing-negative"&&t.id==="t5")?"وقت مصحح — افحص سجل المعايرة":t.time)+" — "+oldLabels[t.id]).join("؛ ")+"."}
  const [suspect,,,q,answer]=x.interview;a.suspects[suspect][4].push([q,answer]);
 }
}
return {data,add,addArabic,challenge,verify};
});
