const cases = window.BlackvaultCases;
const core = window.BlackvaultCore;
function readCase(c){try{return core.normalize(c,JSON.parse(localStorage.getItem("blackvault:"+c.number+":v1")));}catch{return core.initial(c)}}
document.querySelectorAll(".open-case").forEach(button=>button.addEventListener("click",()=>{
  const key=button.closest(".case-card").dataset.case;
  if(Object.hasOwn(cases,key))window.location.href="investigate.html?case="+encodeURIComponent(key);
}));
document.querySelectorAll(".filter").forEach(button=>button.addEventListener("click",()=>{document.querySelectorAll(".filter").forEach(item=>(item.classList.remove("active"),item.setAttribute("aria-pressed","false")));button.classList.add("active");button.setAttribute("aria-pressed","true");const filter=button.dataset.filter;document.querySelectorAll(".case-card").forEach(card=>{card.hidden=filter!=="all"&&card.dataset.category!==filter})}));
document.getElementById("menuToggle").addEventListener("click",()=>{const open=document.getElementById("nav").classList.toggle("open");document.getElementById("menuToggle").setAttribute("aria-expanded",String(open))});
document.querySelectorAll("#nav a").forEach(link=>link.addEventListener("click",()=>{document.getElementById("nav").classList.remove("open");document.getElementById("menuToggle").setAttribute("aria-expanded","false")}));

function refreshCards(){document.querySelectorAll(".case-card").forEach(card=>{const c=cases[card.dataset.case];if(!c)return;const p=readCase(c);const label=card.querySelector(".case-progress");label.textContent=p.result?"Result: "+p.result.score+"/100":p.discovered.length?p.discovered.length+"/"+c.evidence.length+" clues inspected":"Not started";card.querySelector(".open-case").textContent=p.result?"Review result →":p.discovered.length||p.interviews.length||p.notes?"Continue case →":"Play case →";});}
refreshCards();window.addEventListener("pageshow",refreshCards);
