const cases = {
  "last-train": {number:"001",title:"THE LAST TRAIN",description:"A passenger vanished somewhere between two stations on the final train of the night. Five witnesses were questioned, and every statement contradicts at least one other. Review the timeline, compare the accounts, and work out what happened.",mode:"MULTIPLAYER",time:"45–60 MIN",players:"2–6"},
  "silent-room": {number:"002",title:"THE SILENT ROOM",description:"A private room was found locked from the inside. There are no obvious signs of forced entry, but the scene contains details that do not belong together. Can you reconstruct the sequence of events?",mode:"SOLO",time:"30–45 MIN",players:"1"},
  "blackout": {number:"003",title:"BLACKOUT PROTOCOL",description:"An entire district lost power. When the lights returned, a secure archive had been disturbed. The outage lasted eleven minutes, and the records do not agree about what happened during it.",mode:"MULTIPLAYER",time:"60–75 MIN",players:"3–8"},
  "missing-negative": {number:"004",title:"THE MISSING NEGATIVE",description:"A photograph in a private collection appears to have been altered. The original negative disappeared, leaving behind a trail of conflicting dates, notes, and suspicious edits.",mode:"SOLO",time:"20–30 MIN",players:"1"},
  "red-ledger": {number:"005",title:"THE RED LEDGER",description:"An anonymous ledger connects six people who insist they have never met. Follow the entries, identify the pattern, and decide which explanation fits the evidence.",mode:"MULTIPLAYER",time:"40–55 MIN",players:"2–5"},
  "room-17": {number:"006",title:"ROOM 17",description:"A hotel guest was marked as checked out, but the room tells a different story. Piece together the final night using the available records and witness statements.",mode:"SOLO",time:"35–50 MIN",players:"1"}
};
const modal = document.getElementById("caseModal");
const toast = document.getElementById("toast");
let toastTimer;
function showToast(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2600)}
function openCase(key){const item=cases[key];if(!item)return;document.getElementById("modalNumber").textContent=item.number;document.getElementById("modalTitle").textContent=item.title;document.getElementById("modalDescription").textContent=item.description;document.getElementById("modalMode").textContent=item.mode;document.getElementById("modalTime").textContent=item.time;document.getElementById("modalPlayers").textContent=item.players;modal.dataset.case=key;modal.classList.add("show");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden"}
function closeCase(){modal.classList.remove("show");modal.setAttribute("aria-hidden","true");document.body.style.overflow=""}
document.querySelectorAll(".open-case").forEach(button=>button.addEventListener("click",()=>openCase(button.closest(".case-card").dataset.case)));
document.getElementById("modalClose").addEventListener("click",closeCase);
document.getElementById("closeFile").addEventListener("click",closeCase);
modal.addEventListener("click",event=>{if(event.target===modal)closeCase()});
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeCase()});
document.getElementById("startInvestigation").addEventListener("click",()=>{const item=cases[modal.dataset.case];closeCase();showToast(item.mode==="MULTIPLAYER"?"MULTIPLAYER LOBBY COMING SOON":"INVESTIGATION MODE COMING SOON")});
document.querySelectorAll(".filter").forEach(button=>button.addEventListener("click",()=>{document.querySelectorAll(".filter").forEach(item=>item.classList.remove("active"));button.classList.add("active");const filter=button.dataset.filter;document.querySelectorAll(".case-card").forEach(card=>{card.hidden=filter!=="all"&&card.dataset.mode!==filter})}));
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("nav").classList.toggle("open"));
document.querySelectorAll("#nav a").forEach(link=>link.addEventListener("click",()=>document.getElementById("nav").classList.remove("open")));