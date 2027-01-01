const $=s=>document.querySelector(s);let items=[],auctions=[],mode="cheongyak",checkedDate="2027-01-01",aucCheckedDate="2027-01-01",favs=new Set(JSON.parse(localStorage.getItem("cheongyak-favs")||"[]"));
if(localStorage.getItem("theme")==="dark")document.body.classList.add("dark");
const tb=$("#themeBtn");if(tb)tb.onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("theme",document.body.classList.contains("dark")?"dark":"light")};
const sb=$("#shareBtn");if(sb)sb.onclick=()=>shareText(document.title,location.origin+location.pathname+(mode==="auction"?"#auction":""),sb);
function dday(end){const t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(end+"T00:00:00")-t)/864e5)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

/* CP2027 쿠팡 파트너스 (인피드: 카드 12개마다 1개, 최대 3개) */
var CP_DISC="이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";
var CP_SETS=[["🏠 입주·이사 준비물 추천", [["📦", "수납함", "새집 정리·옷장 수납", "수납함"], ["🧹", "청소용품 세트", "입주 청소 한 번에", "입주 청소용품 세트"], ["🚿", "무타공 욕실선반", "전세집도 구멍 없이", "무타공 욕실선반"], ["🪟", "커튼", "사이즈 재고 고르기", "커튼"]]], ["🧺 새집 정리 필수템", [["👕", "옷장 수납함", "계절옷·이불 정리", "옷장 수납함"], ["🪥", "욕실 청소솔", "타일·줄눈 청소", "욕실 청소솔"], ["🌙", "암막커튼", "침실 빛 차단", "암막커튼"], ["🚪", "현관 매트", "먼지·물기 차단", "현관 매트"]]], ["✨ 생활 편의템 추천", [["♻️", "분리수거함", "주방·베란다 정리", "분리수거함"], ["💧", "제습제", "옷장·신발장 습기", "제습제"], ["🚿", "샤워기 필터", "입주 후 첫 교체", "샤워기 필터"], ["👕", "빨래 건조대", "베란다·실내 건조", "빨래 건조대"]]]];
function cpUrl(q){return "https://www.coupang.com/np/search?q="+encodeURIComponent(q)+"&lptag=AF9746612"}
function cpItemsHtml(items){return items.map(function(it){return '<a class="cp-item" target="_blank" rel="noopener sponsored" href="'+cpUrl(it[3])+'"><span class="cp-emoji" aria-hidden="true">'+it[0]+'</span><b>'+esc(it[1])+'</b><span>'+esc(it[2])+'</span><span class="cp-go">쿠팡에서 보기 ↗</span></a>'}).join("")}
function cpBoxHtml(title,items,cls){return '<aside class="'+(cls||"cp-infeed")+'" aria-label="광고 · 쿠팡 파트너스 추천"><div class="cp-head"><span class="cp-badge">광고</span><h3>'+esc(title)+'</h3></div><div class="cp-grid">'+cpItemsHtml(items)+'</div><p class="cp-disclosure partners-disclosure">'+CP_DISC+'</p></aside>'}
function cpInfeed(idx){var s=CP_SETS[idx%CP_SETS.length];return cpBoxHtml(s[0],s[1])}
function withInfeed(cards){var out=[],n=0;cards.forEach(function(c,i){out.push(c);if((i+1)%12===0&&n<3){out.push(cpInfeed(n));n++}});return out.join("")}

function norm(s){return String(s??"").replace(/\s+/g,"").toLowerCase()}
function shareText(title,url,btn){const done=ok=>{if(btn){const o=btn.textContent;btn.textContent=ok?"링크 복사됨 ✓":"복사 실패";setTimeout(()=>btn.textContent=o,1600)}};
if(navigator.share){navigator.share({title,text:title,url}).catch(e=>{if(e&&e.name==="AbortError")return;copyUrl(url).then(done)});return}
copyUrl(url).then(done)}
async function copyUrl(url){try{await navigator.clipboard.writeText(url);return true}catch(e){try{const t=document.createElement("textarea");t.value=url;document.body.appendChild(t);t.select();const ok=document.execCommand("copy");t.remove();return ok}catch(_){return false}}}
function itemShareUrl(id){return location.origin+location.pathname+"?item="+encodeURIComponent(id)+(mode==="auction"?"#auction":"")}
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
let a=items.filter(i=>(!q||norm(i.title+i.area+i.region+i.type+(i.officialId||"")).includes(norm(q)))&&(!rg||i.region===rg)&&(!tp||i.type===tp)&&(!fo||favs.has(i.id)));
a.sort((x,y)=>so==="supply"?y.supply-x.supply:so==="price"?x.priceMin-y.priceMin:so==="start"?x.start.localeCompare(y.start):x.end.localeCompare(y.end));
$("#count").textContent=a.length+"건 표시 중";$("#empty").hidden=a.length>0;
$("#list").innerHTML=withInfeed(a.map(i=>{const d=dday(i.end),started=dday(i.start)<=0,link=officialLink(i.officialUrl,i.detailUrl||i.officialDetailUrl||i.applyUrl,i.officialId?("공고번호 "+i.officialId):("단지명 \u201C"+i.title.replace(/\s*\([^)]*\)\s*$/,"")+"\u201D"));return `<article class="card"><button class="fav" data-id="${i.id}" aria-label="찜하기">${favs.has(i.id)?"♥":"♡"}</button><span class="badge ${d<=5?"hot":""}">${d===0?"오늘 마감":dday(i.start)===0?"오늘 접수 시작":started?"접수 중":"접수 예정"}</span><span class="badge type">${esc(i.type)}</span><span class="badge">${esc(i.region)}</span><h3>${esc(i.title)}</h3><p class="dday">${d===0?"오늘 마감":"마감 D-"+d} · 접수 ${i.start} ~ ${i.end}</p><p>당첨자 발표 ${i.announce} · 공급 ${i.supply.toLocaleString()}세대</p><p class="price">${esc(i.priceText)}</p><p class="muted">${esc(i.area)}</p><p>${esc(i.desc)}</p><p><a class="btn" target="_blank" rel="noopener" href="${esc(link.href)}" aria-label="${esc(i.title)} ${esc(link.label)}">${esc(link.label)}</a> <button type="button" class="share-card" data-share="${esc(i.id)}">🔗 링크 복사</button> <a target="_blank" rel="noopener" href="${esc(i.sourceUrl)}">출처에서 보기</a></p>${link.note?`<p class="link-note">${esc(link.note)}</p>`:""}</article>`}));
document.querySelectorAll(".fav").forEach(b=>b.onclick=()=>{favs.has(b.dataset.id)?favs.delete(b.dataset.id):favs.add(b.dataset.id);localStorage.setItem("cheongyak-favs",JSON.stringify([...favs]));loadStats();render()});
document.querySelectorAll("[data-share]").forEach(b=>b.onclick=()=>{const it=(mode==="auction"?auctions:items).find(x=>x.id===b.dataset.share);shareText(it?(it.title||(it.court+" "+it.caseNo)):"청약레이더",itemShareUrl(b.dataset.share),b)})}
function favCount(){return mode==="auction"?auctions.filter(i=>favs.has(i.id)).length:items.filter(i=>favs.has(i.id)).length}
function loadStats(){const el=document.querySelectorAll(".stat b")[3];if(el)el.textContent=favCount()+"건"}
["q","region","type","sort","favOnly"].forEach(id=>{const e=document.getElementById(id);if(e)e.addEventListener("input",render)});

function won(m){if(m>=10000){const e=Math.floor(m/10000),r=m%10000;return e+"억"+(r?" "+r.toLocaleString()+"만원":"원")}return m.toLocaleString()+"만원"}
function renderTodayStrip(){const el=$("#todayStrip");if(!el)return;
if(mode==="auction"){const t=auctions.filter(i=>dday(i.bidDate)===0).length,soon=auctions.filter(i=>dday(i.bidDate)<=7).length;
el.innerHTML=`<span class="today-chip">🔨 오늘 입찰 <b>${t}건</b></span><span class="today-chip">⏰ 7일 내 입찰 <b>${soon}건</b></span><span class="today-chip">📅 가장 빠른 입찰일 <b>${auctions.length?auctions.map(i=>i.bidDate).sort()[0]:"-"}</b></span>`;return}
const ing=items.filter(i=>dday(i.start)<=0&&dday(i.end)>=0).length,todayEnd=items.filter(i=>dday(i.end)===0).length,soon=items.filter(i=>dday(i.end)<=7).length,nextStart=items.filter(i=>dday(i.start)>0).map(i=>i.start).sort()[0]||"-";
el.innerHTML=`<span class="today-chip">🟢 접수 중 <b>${ing}건</b></span><span class="today-chip">⏰ 오늘 마감 <b>${todayEnd}건</b> · 7일 내 마감 <b>${soon}건</b></span><span class="today-chip">📅 다음 접수 시작 <b>${nextStart}</b></span>`}
function renderStats(){renderTodayStrip();if(mode==="auction"){const soon=auctions.filter(i=>dday(i.bidDate)<=7).length,big=auctions.filter(i=>i.discountRate>=30).length;
$("#stats").innerHTML=`<div class="stat"><b>${auctions.length}건</b>입찰 예정 물건</div><div class="stat"><b>${soon}건</b>7일 내 입찰</div><div class="stat"><b>${big}건</b>감정가 대비 30%↓</div><div class="stat"><b>${favCount()}건</b>내 찜</div>`;
$("#updated").textContent="경매 데이터 확인: "+aucCheckedDate+" (KST) · 총 "+auctions.length+"건 · 입찰일 지난 물건 제외";return}
const soon=items.filter(i=>dday(i.end)<=7).length,mu=items.filter(i=>i.type==="무순위").length;
$("#stats").innerHTML=`<div class="stat"><b>${items.length}건</b>접수 중·예정 공고</div><div class="stat"><b>${soon}건</b>7일 내 마감</div><div class="stat"><b>${mu}건</b>무순위 줍줍</div><div class="stat"><b>${favCount()}건</b>내 찜</div>`;
$("#updated").textContent="데이터 확인: "+checkedDate+" (KST) · 총 "+items.length+"건 · 마감 지난 공고 제외"}
function renderAuction(){const q=$("#aq").value.trim(),rg=$("#aregion").value,kd=$("#akind").value,pr=$("#aprice").value,so=$("#asort").value,fo=$("#afavOnly").checked;
let a=auctions.filter(i=>(!q||norm(i.caseNo+i.area+i.region+i.kind+i.court).includes(norm(q)))&&(!rg||i.region===rg)&&(!kd||i.kind===kd)&&(!fo||favs.has(i.id)));
if(pr){const[lo,hi]=pr.split("-").map(Number);a=a.filter(i=>lo===0?i.lowest<=hi:i.lowest>=lo&&i.lowest<hi)}
a.sort((x,y)=>so==="discount"?y.discountRate-x.discountRate||x.bidDate.localeCompare(y.bidDate):so==="lowest"?x.lowest-y.lowest:x.bidDate.localeCompare(y.bidDate));
$("#count").textContent=a.length+"건 표시 중";$("#empty").hidden=a.length>0;
$("#list").innerHTML=withInfeed(a.map(i=>{const d=dday(i.bidDate),link=officialLink(i.officialUrl||"https://www.courtauction.go.kr",i.detailUrl||i.officialDetailUrl,i.court+" 사건번호 "+i.caseNo);return `<article class="card"><button class="fav" data-id="${i.id}" aria-label="찜하기">${favs.has(i.id)?"♥":"♡"}</button><span class="badge ${d<=5?"hot":""}">${d===0?"오늘 입찰":"입찰 D-"+d}</span><span class="badge type">${esc(i.kind)}</span><span class="badge">${esc(i.region)}</span>${i.discountRate>0?`<span class="badge disc">감정가 대비 -${i.discountRate}%</span>`:""}${(i.badges||[]).map(b=>`<span class="badge">${esc(b)}</span>`).join("")}<h3>${esc(i.area)}</h3><p class="case">${esc(i.court)} · ${esc(i.caseNo)}</p><p class="dday">입찰일 ${i.bidDate} · 유찰 ${i.failCount}회</p><p class="price">최저매각가격 ${won(i.lowest)}</p><p>감정가 ${won(i.appraisal)}${i.discountRate>0?" · 할인율 "+i.discountRate+"%":" · 신건(유찰 없음)"}</p>${i.note?`<p class="muted">${esc(i.note)}</p>`:""}<p class="muted small">확인일 ${i.checkedDate} · 입찰 전 법원 공고 원문 확인 필수</p><p><a class="btn" target="_blank" rel="noopener" href="${esc(link.href)}" aria-label="${esc(i.caseNo)} ${esc(link.label)}">${esc(link.label)}</a> <button type="button" class="share-card" data-share="${esc(i.id)}">🔗 링크 복사</button> <a target="_blank" rel="noopener" href="${esc(i.sourceUrl)}">출처에서 보기</a></p>${link.note?`<p class="link-note">${esc(link.note)}</p>`:""}</article>`}));
document.querySelectorAll(".fav").forEach(b=>b.onclick=()=>{favs.has(b.dataset.id)?favs.delete(b.dataset.id):favs.add(b.dataset.id);localStorage.setItem("cheongyak-favs",JSON.stringify([...favs]));loadStats();render()});
document.querySelectorAll("[data-share]").forEach(b=>b.onclick=()=>{const it=(mode==="auction"?auctions:items).find(x=>x.id===b.dataset.share);shareText(it?(it.title||(it.court+" "+it.caseNo)):"청약레이더",itemShareUrl(b.dataset.share),b)})}
function setMode(m){mode=m;const auc=m==="auction";
$("#tabCheongyak").classList.toggle("active",!auc);$("#tabAuction").classList.toggle("active",auc);
$("#tabCheongyak").setAttribute("aria-selected",String(!auc));$("#tabAuction").setAttribute("aria-selected",String(auc));
const cc=$("#cheongyakControls"),ac=$("#auctionControls"),aw=$("#auctionWarn");if(cc)cc.hidden=auc;if(ac)ac.hidden=!auc;if(aw)aw.hidden=!auc;
$("#heroSub").textContent=auc?"법원경매 물건 · 입찰 임박순(D-day) · 감정가 대비 할인율":"아파트 청약 일정 · 무순위 줍줍 · 마감 임박순(D-day)";
location.hash=auc?"auction":"";renderStats();render()}
if($("#tabCheongyak")&&$("#tabAuction")){$("#tabCheongyak").onclick=()=>setMode("cheongyak");$("#tabAuction").onclick=()=>setMode("auction");if(location.hash==="#auction")setMode("auction")}
["aq","aregion","akind","aprice","asort","afavOnly"].forEach(id=>{const e=document.getElementById(id);if(e)e.addEventListener("input",render)});
load().then(()=>{const itemId=new URLSearchParams(location.search).get("item");
if(itemId){const ci=items.find(i=>i.id===itemId),ai=auctions.find(i=>i.id===itemId);
if(ai){setMode("auction");$("#aq").value=ai.caseNo;render();return}
if(ci){setMode("cheongyak");$("#q").value=ci.title.replace(/\s*\([^)]*\)\s*$/,"");render();return}}
if(location.hash==="#auction")setMode("auction")});