const $=s=>document.querySelector(s);let items=[],favs=new Set(JSON.parse(localStorage.getItem("cheongyak-favs")||"[]"));
if(localStorage.getItem("theme")==="dark")document.body.classList.add("dark");
const tb=$("#themeBtn");if(tb)tb.onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("theme",document.body.classList.contains("dark")?"dark":"light")};
function dday(end){const t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(end+"T00:00:00")-t)/864e5)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function load(){if(!$("#list"))return;try{const r=await fetch("data/items.json");const d=await r.json();items=d.items.filter(i=>dday(i.end)>=0);
$("#updated").textContent="데이터 확인: "+d.checkedDate+" (KST) · 총 "+items.length+"건 · 마감 지난 공고 제외";
const regions=[...new Set(items.map(i=>i.region))],types=[...new Set(items.map(i=>i.type))];
regions.forEach(v=>$("#region").insertAdjacentHTML("beforeend",`<option>${esc(v)}</option>`));
types.forEach(v=>$("#type").insertAdjacentHTML("beforeend",`<option>${esc(v)}</option>`));
const soon=items.filter(i=>dday(i.end)<=7).length,mu=items.filter(i=>i.type==="무순위").length;
$("#stats").innerHTML=`<div class="stat"><b>${items.length}건</b>접수 중·예정 공고</div><div class="stat"><b>${soon}건</b>7일 내 마감</div><div class="stat"><b>${mu}건</b>무순위 줍줍</div><div class="stat"><b>${favs.size}건</b>내 찜</div>`;
if(window.SITE_CONFIG&&SITE_CONFIG.ADSENSE_CLIENT_ID){$("#adslot").textContent="광고"}render()}catch(e){$("#list").innerHTML="<p>데이터를 불러오지 못했습니다. 새로고침 해주세요.</p>"}}
function render(){const q=$("#q").value.trim(),rg=$("#region").value,tp=$("#type").value,so=$("#sort").value,fo=$("#favOnly").checked;
let a=items.filter(i=>(!q||(i.title+i.area+i.region+i.type).includes(q))&&(!rg||i.region===rg)&&(!tp||i.type===tp)&&(!fo||favs.has(i.id)));
a.sort((x,y)=>so==="supply"?y.supply-x.supply:so==="price"?x.priceMin-y.priceMin:so==="start"?x.start.localeCompare(y.start):x.end.localeCompare(y.end));
$("#count").textContent=a.length+"건 표시 중";$("#empty").hidden=a.length>0;
$("#list").innerHTML=a.map(i=>{const d=dday(i.end),started=dday(i.start)<=0;return `<article class="card"><button class="fav" data-id="${i.id}" aria-label="찜하기">${favs.has(i.id)?"♥":"♡"}</button><span class="badge ${d<=5?"hot":""}">${started?"접수 중":"접수 예정"}</span><span class="badge type">${esc(i.type)}</span><span class="badge">${esc(i.region)}</span><h3>${esc(i.title)}</h3><p class="dday">마감 D-${d} · 접수 ${i.start} ~ ${i.end}</p><p>당첨자 발표 ${i.announce} · 공급 ${i.supply.toLocaleString()}세대</p><p class="price">${esc(i.priceText)}</p><p class="muted">${esc(i.area)}</p><p>${esc(i.desc)}</p><p><a class="btn" target="_blank" rel="noopener" href="${i.officialUrl}">청약홈에서 확인</a> <a target="_blank" rel="noopener" href="${i.sourceUrl}">출처</a></p></article>`}).join("");
document.querySelectorAll(".fav").forEach(b=>b.onclick=()=>{favs.has(b.dataset.id)?favs.delete(b.dataset.id):favs.add(b.dataset.id);localStorage.setItem("cheongyak-favs",JSON.stringify([...favs]));loadStats();render()})}
function loadStats(){const el=document.querySelectorAll(".stat b")[3];if(el)el.textContent=favs.size+"건"}
["q","region","type","sort","favOnly"].forEach(id=>{const e=document.getElementById(id);if(e)e.addEventListener("input",render)});
load();