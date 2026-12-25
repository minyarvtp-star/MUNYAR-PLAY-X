const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const defaults = [
 {id:1,name:"سهرة الأصدقاء ✨",desc:"جلسة خفيفة وتعارف وموسيقى هادئة",type:"chat",users:28,icon:"🌙"},
 {id:2,name:"تحدي الأذكياء",desc:"ألغاز وأسئلة وتحديات يومية",type:"games",users:16,icon:"🧠"},
 {id:3,name:"مساحة هادئة",desc:"تعال نحكي عن يومنا",type:"chat",users:42,icon:"☕"},
 {id:4,name:"وقت المرح 🎉",desc:"ضحك وألعاب ومسابقات",type:"music",users:31,icon:"🎉"}
];
let rooms = JSON.parse(localStorage.getItem("mp_rooms") || "null") || defaults;
let points = Number(localStorage.getItem("mp_points") || 120);
let activeFilter = "all", currentRoom = null, xo = Array(9).fill(""), xoTurn = "X", xoDone = false;
const toast = (msg) => { const el=$("#toast"); el.textContent=msg; el.classList.add("show"); clearTimeout(window.__toast); window.__toast=setTimeout(()=>el.classList.remove("show"),2400); };
const save = () => { localStorage.setItem("mp_rooms",JSON.stringify(rooms)); localStorage.setItem("mp_points",String(points)); };
function showPage(name){
 $$(".page").forEach(p=>p.classList.toggle("active",p.id===`page-${name}`));
 $$("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
 $("#sidebar").classList.remove("open");
 window.scrollTo({top:0,behavior:"smooth"});
}
$$("[data-page]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
function roomCard(r){return `<article class="room-card"><div class="room-card-top"><div class="room-icon">${r.icon||"🎙️"}</div><span class="live">● ${r.users} متصل</span></div><h3>${escapeHtml(r.name)}</h3><p>${escapeHtml(r.desc||"غرفة مجتمعية")}</p><div class="room-meta"><span>◉ ${r.type==="games"?"ألعاب":r.type==="music"?"ترفيه":"دردشة"}</span><button class="btn primary" data-room="${r.id}">دخول الغرفة</button></div></article>`}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderRooms(){
 const q=($("#roomSearch")?.value||"").trim().toLowerCase();
 const list=rooms.filter(r=>(activeFilter==="all"||r.type===activeFilter)&&(`${r.name} ${r.desc}`.toLowerCase().includes(q)));
 $("#allRooms").innerHTML=list.length?list.map(roomCard).join(""):'<div class="panel">لا توجد غرف مطابقة. جرّب بحثاً آخر.</div>';
 $("#homeRooms").innerHTML=rooms.slice(0,3).map(roomCard).join("");
 $("#adminRooms").textContent=rooms.length;
 $$("[data-room]").forEach(b=>b.addEventListener("click",()=>openRoom(Number(b.dataset.room))));
}
function openRoom(id){currentRoom=rooms.find(r=>r.id===id);if(!currentRoom)return;$("#detailTitle").textContent=currentRoom.name;$("#detailDesc").textContent=currentRoom.desc;$("#roomDetail").showModal();}
$("#closeRoom").onclick=()=>$("#roomDetail").close();
$("#joinRoom").onclick=()=>{toast("انضممت إلى الغرفة التجريبية. الصوت غير مفعّل بعد.");$("#roomDetail").close();};
$("#roomSearch").addEventListener("input",renderRooms);
$$(".filter").forEach(b=>b.addEventListener("click",()=>{activeFilter=b.dataset.filter;$$(".filter").forEach(x=>x.classList.toggle("active",x===b));renderRooms();}));
$("#createRoomBtn").onclick=()=>$("#roomDialog").showModal();
$("#roomCreateForm").addEventListener("submit",e=>{e.preventDefault();const name=$("#newRoomName").value.trim();if(!name)return;rooms.unshift({id:Date.now(),name,desc:$("#newRoomDesc").value.trim()||"غرفة جديدة في مجتمع منيار",type:$("#newRoomType").value,users:1,icon:"🎙️"});save();renderRooms();$("#roomDialog").close();e.target.reset();toast("تم إنشاء الغرفة على هذا الجهاز.");});
function renderGifts(){const gifts=[["🌹","وردة",10],["💎","ماسة",35],["👑","تاج",60],["🚀","انطلاقة",80],["🦋","فراشة",20],["🎂","كيكة",25],["💜","قلب بنفسجي",15],["🌟","نجمة",30]];$("#giftGrid").innerHTML=gifts.map(g=>`<article class="gift"><div class="emoji">${g[0]}</div><h3>${g[1]}</h3><p>✦ ${g[2]} نقطة</p><button class="btn ghost" data-gift="${g[2]}" data-name="${g[1]}">إرسال هدية</button></article>`).join("");$$("[data-gift]").forEach(b=>b.onclick=()=>{let cost=Number(b.dataset.gift);if(points<cost){toast("نقاطك لا تكفي لهذه الهدية.");return;}points-=cost;save();updatePoints();toast(`تم إرسال ${b.dataset.name} تجريبياً 🎁`);});}
function updatePoints(){$("#coinBalance").textContent=points;$("#profilePoints").textContent=points;}
function renderFriends(){const friends=[["ل","ليان"],["ع","عمر"],["س","سارة"]];$("#friendsList").innerHTML=friends.map((f,i)=>`<div class="friend" data-friend="${f[1]}"><div class="avatar small">${f[0]}</div><div><b>${f[1]}</b><small>● متصل الآن</small></div></div>`).join("");$$("[data-friend]").forEach(b=>b.onclick=()=>{$("#chatName").textContent=b.dataset.friend;toast(`فتحت محادثة ${b.dataset.friend} التجريبية`);});}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();let v=$("#chatInput").value.trim();if(!v)return;let m=document.createElement("div");m.className="bubble mine";m.textContent=v;$("#chatMessages").append(m);$("#chatInput").value="";$("#chatMessages").scrollTop=$("#chatMessages").scrollHeight;});
function renderRanking(){const names=[["ل","ليان",980],["ع","عمر",860],["م","منيار",720],["س","سارة",650],["ر","رامي",520]];$("#rankingList").innerHTML=names.map((n,i)=>`<div class="rank-row"><span class="rank-number">#${i+1}</span><div class="avatar">${n[0]}</div><strong>${n[1]} ${n[1]==="منيار"?"(أنت)":""}</strong><small>✦ ${n[2]} نقطة</small></div>`).join("");}
$("#xoStart").onclick=()=>{$("#xoPanel").classList.remove("hidden");$("#guessPanel").classList.add("hidden");renderXO();};
$("#xoReset").onclick=()=>{xo=Array(9).fill("");xoTurn="X";xoDone=false;renderXO();};
function renderXO(){const board=$("#xoBoard");board.innerHTML=xo.map((v,i)=>`<button class="xo-cell" data-cell="${i}" ${v||xoDone?"disabled":""}>${v}</button>`).join("");$("#xoStatus").textContent=xoDone?"انتهت الجولة":`دور اللاعب ${xoTurn}`;$$("[data-cell]").forEach(b=>b.onclick=()=>{let i=Number(b.dataset.cell);if(xo[i]||xoDone)return;xo[i]=xoTurn;let win=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].some(line=>line.every(k=>xo[k]===xoTurn));if(win){xoDone=true;$("#xoStatus").textContent=`فاز اللاعب ${xoTurn} 🎉`;}else if(xo.every(Boolean)){xoDone=true;$("#xoStatus").textContent="تعادل!";}else xoTurn=xoTurn==="X"?"O":"X";renderXO();});}
let secret=0;
$("#guessStart").onclick=()=>{secret=Math.floor(Math.random()*20)+1;$("#guessPanel").classList.remove("hidden");$("#xoPanel").classList.add("hidden");$("#guessStatus").textContent="لديك محاولات غير محدودة.";};
$("#guessForm").addEventListener("submit",e=>{e.preventDefault();let n=Number($("#guessInput").value);$("#guessStatus").textContent=n===secret?"أحسنت! وجدت الرقم 🎉":n<secret?"الرقم أكبر من تخمينك ↑":"الرقم أصغر من تخمينك ↓";if(n===secret){points+=10;save();updatePoints();}});
$("#editProfile").onclick=()=>$("#editDialog").showModal();
$("#editForm").addEventListener("submit",e=>{e.preventDefault();const name=$("#editName").value.trim();if(name){$(".profile-banner h1").textContent=name;$(".side-user strong").textContent=name;$("#bioText").textContent=$("#editBio").value;toast("تم تحديث الملف محلياً.");$("#editDialog").close();}});
$("#resetDemo").onclick=()=>{if(!confirm("إعادة بيانات العرض إلى حالتها الأولى؟"))return;rooms=defaults;points=120;save();renderRooms();renderGifts();updatePoints();toast("تمت إعادة ضبط بيانات العرض.");};
renderRooms();renderGifts();renderFriends();renderRanking();updatePoints();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));