const $=s=>document.querySelector(s);let items=[],auctions=[],mode="cheongyak",checkedDate="2027-01-01",aucCheckedDate="2027-01-01",favs=new Set(JSON.parse(localStorage.getItem("cheongyak-favs")||"[]"));
if(localStorage.getItem("theme")==="dark")document.body.classList.add("dark");
const tb=$("#themeBtn");if(tb)tb.onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("theme",document.body.classList.contains("dark")?"dark":"light")};
function dday(end){const t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(end+"T00:00:00")-t)/864e5)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
const MAIN_PATHS=new Set(["","/","/app","/app/","/main","/main.do","/index.do","/home","/home.do"]);
function siteName(host){if(host.includes("applyhome"))return "청약홈";if(host.includes("lh.or.kr"))return "LH청약플러스";if(host.includes("i-sh.co.kr"))return "SH(서울주택도시개발공사)";if(host.includes("courtauction"))return "법원경매정보";return "공식 사이트"}
function officialLink(href,detailHref,searchTerm){const url=detailHref||href||"";let host="",path="",query="";try{const u=new URL(url);host=u.hostname;path=u.pathname;query=u.search}catch(e){}
const site=siteName(host),isDetail=!!detailHref||!MAIN_PATHS.has(path)||!!query;
return isDetail?{href:url,label:site+" 상세 공고 보기 ↗",note:""}
:{href:url,label:site+" 메인에서 검색해 확인 ↗",note:"상세 공고 직링크가 없어 "+site+" 메인으로 이동합니다. 이동 후 "+searchTerm+"으로 검색하세요."}}
function syncAdSlot(){const ad=$("#adslot");if(!ad)return;const id=window.SITE_CONFIG&&SITE_CONFIG.ADSENSE_CLIENT_ID;if(id){ad.hidden=false;ad.textContent="광고"}else{ad.hidden=true}}
syncAdSlot();
async function load(){if(!$("#list"))return;try{const r=await fetch("data/items.json");const d=await r.json();checkedDate=d.checkedDate;items=d.items.filter(i=>dday(i.end)>=0);
try{const r2=await fetch("data/auctions.json");const d2=await r2.json();aucCheckedDate=d2.checkedDate;auctions=d2.items.filter(i=>dday(i.bidDate)>=0);
[...new Set(auctions.map(i=>i.region))].forEach(v=>$("#aregion").insertAdjacentHTML("beforeend",`<option>${esc(v)}</option>`));
[...new Set(auctions.map(i=>i.kind))].forEach(v=>$("#akind").insertAdjacentHTML("beforeend",`<option>${esc(v)}</option>`));}catch(e){auctions=[]}
$("#updated").textContent="데이터 확인: "+d.checkedDate+" (KST) · 총 "+items.length+"건 · 마감 지난 공고 제외";
const regions=[...new Set(items.map(i=>i.region))],types=[...new Set(items.map(i=>i.type))];
regions.forEach(v=>$("#region").insertAdjacentHTML("beforeend",`<option>${esc(v)}</option>`));
types.forEach(v=>$("#type").insertAdjacentHTML("beforeend",`<option>${esc(v)}</option>`));
renderStats();
syncAdSlot();render()}catch(e){$("#list").innerHTML="<p>데이터를 불러오지 못했습니다. 새로고침 해주세요.</p>"}}
function render(){if(mode==="auction")return renderAuction();const q=$("#q").value.trim(),rg=$("#region").value,tp=$("#type").value,so=$("#sort").value,fo=$("#favOnly").checked;
let a=items.filter(i=>(!q||(i.title+i.area+i.region+i.type).includes(q))&&(!rg||i.region===rg)&&(!tp||i.type===tp)&&(!fo||favs.has(i.id)));
a.sort((x,y)=>so==="supply"?y.supply-x.supply:so==="price"?x.priceMin-y.priceMin:so==="start"?x.start.localeCompare(y.start):x.end.localeCompare(y.end));
$("#count").textContent=a.length+"건 표시 중";$("#empty").hidden=a.length>0;
$("#list").innerHTML=a.map(i=>{const d=dday(i.end),started=dday(i.start)<=0,link=officialLink(i.officialUrl,i.detailUrl||i.officialDetailUrl||i.applyUrl,"단지명 \u201C"+i.title.replace(/\s*\([^)]*\)\s*$/,"")+"\u201D");return `<article class="card"><button class="fav" data-id="${i.id}" aria-label="찜하기">${favs.has(i.id)?"♥":"♡"}</button><span class="badge ${d<=5?"hot":""}">${started?"접수 중":"접수 예정"}</span><span class="badge type">${esc(i.type)}</span><span class="badge">${esc(i.region)}</span><h3>${esc(i.title)}</h3><p class="dday">마감 D-${d} · 접수 ${i.start} ~ ${i.end}</p><p>당첨자 발표 ${i.announce} · 공급 ${i.supply.toLocaleString()}세대</p><p class="price">${esc(i.priceText)}</p><p class="muted">${esc(i.area)}</p><p>${esc(i.desc)}</p><p><a class="btn" target="_blank" rel="noopener" href="${esc(link.href)}" aria-label="${esc(i.title)} ${esc(link.label)}">${esc(link.label)}</a> <a target="_blank" rel="noopener" href="${esc(i.sourceUrl)}">출처에서 보기</a></p>${link.note?`<p class="link-note">${esc(link.note)}</p>`:""}</article>`}).join("");
document.querySelectorAll(".fav").forEach(b=>b.onclick=()=>{favs.has(b.dataset.id)?favs.delete(b.dataset.id):favs.add(b.dataset.id);localStorage.setItem("cheongyak-favs",JSON.stringify([...favs]));loadStats();render()})}
function favCount(){return mode==="auction"?auctions.filter(i=>favs.has(i.id)).length:items.filter(i=>favs.has(i.id)).length}
function loadStats(){const el=document.querySelectorAll(".stat b")[3];if(el)el.textContent=favCount()+"건"}
["q","region","type","sort","favOnly"].forEach(id=>{const e=document.getElementById(id);if(e)e.addEventListener("input",render)});

function won(m){if(m>=10000){const e=Math.floor(m/10000),r=m%10000;return e+"억"+(r?" "+r.toLocaleString()+"만원":"원")}return m.toLocaleString()+"만원"}
function renderStats(){if(mode==="auction"){const soon=auctions.filter(i=>dday(i.bidDate)<=7).length,big=auctions.filter(i=>i.discountRate>=30).length;
$("#stats").innerHTML=`<div class="stat"><b>${auctions.length}건</b>입찰 예정 물건</div><div class="stat"><b>${soon}건</b>7일 내 입찰</div><div class="stat"><b>${big}건</b>감정가 대비 30%↓</div><div class="stat"><b>${favCount()}건</b>내 찜</div>`;
$("#updated").textContent="경매 데이터 확인: "+aucCheckedDate+" (KST) · 총 "+auctions.length+"건 · 입찰일 지난 물건 제외";return}
const soon=items.filter(i=>dday(i.end)<=7).length,mu=items.filter(i=>i.type==="무순위").length;
$("#stats").innerHTML=`<div class="stat"><b>${items.length}건</b>접수 중·예정 공고</div><div class="stat"><b>${soon}건</b>7일 내 마감</div><div class="stat"><b>${mu}건</b>무순위 줍줍</div><div class="stat"><b>${favCount()}건</b>내 찜</div>`;
$("#updated").textContent="데이터 확인: "+checkedDate+" (KST) · 총 "+items.length+"건 · 마감 지난 공고 제외"}
function renderAuction(){const q=$("#aq").value.trim(),rg=$("#aregion").value,kd=$("#akind").value,pr=$("#aprice").value,so=$("#asort").value,fo=$("#afavOnly").checked;
let a=auctions.filter(i=>(!q||(i.caseNo+i.area+i.region+i.kind+i.court).includes(q))&&(!rg||i.region===rg)&&(!kd||i.kind===kd)&&(!fo||favs.has(i.id)));
if(pr){const[lo,hi]=pr.split("-").map(Number);a=a.filter(i=>lo===0?i.lowest<=hi:i.lowest>=lo&&i.lowest<hi)}
a.sort((x,y)=>so==="discount"?y.discountRate-x.discountRate||x.bidDate.localeCompare(y.bidDate):so==="lowest"?x.lowest-y.lowest:x.bidDate.localeCompare(y.bidDate));
$("#count").textContent=a.length+"건 표시 중";$("#empty").hidden=a.length>0;
$("#list").innerHTML=a.map(i=>{const d=dday(i.bidDate),link=officialLink(i.officialUrl||"https://www.courtauction.go.kr",i.detailUrl||i.officialDetailUrl,"사건번호 "+i.caseNo);return `<article class="card"><button class="fav" data-id="${i.id}" aria-label="찜하기">${favs.has(i.id)?"♥":"♡"}</button><span class="badge ${d<=5?"hot":""}">입찰 D-${d}</span><span class="badge type">${esc(i.kind)}</span><span class="badge">${esc(i.region)}</span>${i.discountRate>0?`<span class="badge disc">감정가 대비 -${i.discountRate}%</span>`:""}${(i.badges||[]).map(b=>`<span class="badge">${esc(b)}</span>`).join("")}<h3>${esc(i.area)}</h3><p class="case">${esc(i.court)} · ${esc(i.caseNo)}</p><p class="dday">입찰일 ${i.bidDate} · 유찰 ${i.failCount}회</p><p class="price">최저매각가격 ${won(i.lowest)}</p><p>감정가 ${won(i.appraisal)}${i.discountRate>0?" · 할인율 "+i.discountRate+"%":" · 신건(유찰 없음)"}</p>${i.note?`<p class="muted">${esc(i.note)}</p>`:""}<p class="muted small">확인일 ${i.checkedDate} · 입찰 전 법원 공고 원문 확인 필수</p><p><a class="btn" target="_blank" rel="noopener" href="${esc(link.href)}" aria-label="${esc(i.caseNo)} ${esc(link.label)}">${esc(link.label)}</a> <a target="_blank" rel="noopener" href="${esc(i.sourceUrl)}">출처에서 보기</a></p>${link.note?`<p class="link-note">${esc(link.note)}</p>`:""}</article>`}).join("");
document.querySelectorAll(".fav").forEach(b=>b.onclick=()=>{favs.has(b.dataset.id)?favs.delete(b.dataset.id):favs.add(b.dataset.id);localStorage.setItem("cheongyak-favs",JSON.stringify([...favs]));loadStats();render()})}
function setMode(m){mode=m;const auc=m==="auction";
$("#tabCheongyak").classList.toggle("active",!auc);$("#tabAuction").classList.toggle("active",auc);
$("#tabCheongyak").setAttribute("aria-selected",String(!auc));$("#tabAuction").setAttribute("aria-selected",String(auc));
const cc=$("#cheongyakControls"),ac=$("#auctionControls"),aw=$("#auctionWarn");if(cc)cc.hidden=auc;if(ac)ac.hidden=!auc;if(aw)aw.hidden=!auc;
$("#heroSub").textContent=auc?"법원경매 물건 · 입찰 임박순(D-day) · 감정가 대비 할인율":"아파트 청약 일정 · 무순위 줍줍 · 마감 임박순(D-day)";
location.hash=auc?"auction":"";renderStats();render()}
if($("#tabCheongyak")&&$("#tabAuction")){$("#tabCheongyak").onclick=()=>setMode("cheongyak");$("#tabAuction").onclick=()=>setMode("auction");if(location.hash==="#auction")setMode("auction")}
["aq","aregion","akind","aprice","asort","afavOnly"].forEach(id=>{const e=document.getElementById(id);if(e)e.addEventListener("input",render)});
load().then(()=>{if(location.hash==="#auction")setMode("auction")});