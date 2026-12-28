const cases = window.BlackvaultCases;
const core = window.BlackvaultCore;
const i18n=window.BlackvaultI18n, tr=i18n.t;
function readCase(c){try{return core.normalize(c,JSON.parse(localStorage.getItem("blackvault:"+c.number+":v1")));}catch{return core.initial(c)}}
document.querySelectorAll(".open-case").forEach(button=>button.addEventListener("click",()=>{
  const key=button.closest(".case-card").dataset.case;
  if(Object.hasOwn(cases,key))window.location.href=i18n.url("field.html?case="+encodeURIComponent(key));
}));
document.querySelectorAll(".filter").forEach(button=>button.addEventListener("click",()=>{document.querySelectorAll(".filter").forEach(item=>(item.classList.remove("active"),item.setAttribute("aria-pressed","false")));button.classList.add("active");button.setAttribute("aria-pressed","true");const filter=button.dataset.filter;document.querySelectorAll(".case-card").forEach(card=>{card.hidden=filter!=="all"&&card.dataset.category!==filter})}));
document.getElementById("menuToggle").addEventListener("click",()=>{const open=document.getElementById("nav").classList.toggle("open");document.getElementById("menuToggle").setAttribute("aria-expanded",String(open))});
document.querySelectorAll("#nav a").forEach(link=>link.addEventListener("click",()=>{document.getElementById("nav").classList.remove("open");document.getElementById("menuToggle").setAttribute("aria-expanded","false")}));

if(i18n.isArabic){
  const categoryLabels={theft:"سرقة",kidnapping:"اختطاف",homicide:"جريمة قتل",fraud:"احتيال",disappearance:"اختفاء"};
  document.querySelectorAll(".case-card").forEach(card=>{
    const c=i18n.localizeCase(cases[card.dataset.case]);
    card.querySelector(".case-number").textContent=tr("Case {n}",{n:c.number});
    card.querySelector("h3").textContent=c.title;
    card.querySelector(".case-info p").textContent=c.summary;
    const el=card.querySelector(".case-type"), duration=document.createElement("span");
    duration.textContent=c.duration;
    el.textContent=categoryLabels[card.dataset.category]+" · "+c.difficulty;
    el.append(duration);
  });
}
function refreshCards(){document.querySelectorAll(".case-card").forEach(card=>{const c=cases[card.dataset.case];if(!c)return;let p;try{p=JSON.parse(localStorage.getItem("blackvault:field:1:"+c.id))}catch{}const n=Array.isArray(p?.discovered)?p.discovered.length:0;const classic=readCase(c);const label=card.querySelector(".case-progress");label.textContent=p?.result?tr("Result: {n}/100",{n:p.result.score}):n?tr("{n}/{total} clues inspected",{n,total:c.evidence.length}):tr("Not started");const button=card.querySelector(".open-case");button.textContent=p?.result?tr("Review result →"):n?tr("Continue case →"):tr("Play case →");let old=card.querySelector(".classic-link");if(!old){old=document.createElement("a");old.className="classic-link";old.href=i18n.url("investigate.html?case="+c.id);old.style.cssText="font-size:11px;display:block;margin-top:8px;color:#b1ac9e";card.querySelector(".case-info").append(old)}old.textContent=i18n.isArabic?(classic.checkpoints.length?"استئناف النمط الموجّه":"النمط الموجّه الأصلي"):(classic.checkpoints.length?"Resume guided case":"Classic guided mode");});}
refreshCards();window.addEventListener("pageshow",refreshCards);

