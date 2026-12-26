/* Online room connection bootstrap. Does not enable card moves until the server-authoritative rules engine is complete. */
(() => {
  const cfg=window.MUNYAR_ONLINE_CONFIG||{};
  const load=src=>new Promise((resolve,reject)=>{const s=document.createElement("script");s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s);});
  fetch("/api/config").then(r=>r.json()).then(remote=>({url:cfg.supabaseUrl&&!cfg.supabaseUrl.includes("YOUR_PROJECT")?cfg.supabaseUrl:remote.supabaseUrl,key:cfg.supabaseAnonKey&&!cfg.supabaseAnonKey.includes("YOUR_")?cfg.supabaseAnonKey:remote.supabaseAnonKey,ready:remote.onlineReady})).then(settings=>{
    if(!settings.ready||!settings.url||!settings.key) return;
    return load("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2").then(()=>settings);
  }).then(settings=>{
    if(!settings)return;
    const supabase=window.supabase.createClient(settings.url,settings.key);
    const box=document.createElement("section");box.className="panel";box.id="onlinePanel";
    box.innerHTML='<h3>اللعب عبر الإنترنت</h3><p class="muted">أنشئ غرفة وشارك رمزها مع صديقك. اللعب بالأوراق سيُفعّل بعد اكتمال محرك القواعد الآمن.</p><div class="row"><input id="onlineName" aria-label="اسم اللاعب" maxlength="24" placeholder="اسم اللاعب" value="لاعب جديد" style="min-width:0;flex:1;padding:10px;border-radius:10px;border:1px solid #b9965f;background:#092b33;color:white"><button class="choice" id="onlineCreate">إنشاء غرفة</button></div><div class="row" style="margin-top:8px"><input id="onlineCode" aria-label="رمز الغرفة" maxlength="6" placeholder="رمز الغرفة" style="min-width:0;flex:1;text-transform:uppercase;padding:10px;border-radius:10px;border:1px solid #b9965f;background:#092b33;color:white"><button class="choice" id="onlineJoin">انضمام</button></div><div id="onlineInfo" class="muted" style="margin-top:8px">غير متصل</div><div id="onlineChat" class="muted" style="max-height:140px;overflow:auto"></div>';
    const game=document.querySelector(".shell");game.append(box);
    let socket=null,roomCode=null,session=null;
    const info=t=>box.querySelector("#onlineInfo").textContent=t;
    async function identity(){let {data:{session:s}}=await supabase.auth.getSession();if(!s){const {data,error}=await supabase.auth.signInAnonymously();if(error)throw error;s=data.session;}session=s;return s;}
    async function request(path,body){const s=await identity();const r=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+s.access_token},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw new Error(d.error||"فشل الطلب");return d;}
    function connect(code){roomCode=code;const proto=location.protocol==="https:"?"wss:":"ws:";socket=new WebSocket(proto+"//"+location.host+"/ws");socket.onopen=()=>socket.send(JSON.stringify({type:"authenticate",token:session.access_token,roomCode:code}));socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==="connected"||m.type==="room_updated"||m.type==="match_started"){const r=m.room;info("الغرفة "+r.code+" · "+r.seats.filter(Boolean).length+"/"+r.seats.length+" لاعبين · "+r.status);if(m.type==="connected")info("متصل بالغرفة "+r.code+" · شارك الرمز مع صديقك");}else if(m.type==="chat"){const line=document.createElement("div");line.textContent=m.name+": "+m.text;box.querySelector("#onlineChat").append(line);}else if(m.type==="error")info(m.message);};socket.onclose=()=>info("انقطع الاتصال؛ أعد الانضمام للغرفة.");}
    box.querySelector("#onlineCreate").onclick=async()=>{try{const name=box.querySelector("#onlineName").value.trim();const d=await request("/api/rooms",{mode:"duel",rules:"classic",displayName:name});connect(d.room.code);}catch(e){info(e.message);}};
    box.querySelector("#onlineJoin").onclick=async()=>{try{const name=box.querySelector("#onlineName").value.trim(),code=box.querySelector("#onlineCode").value.trim().toUpperCase();await request("/api/rooms/"+encodeURIComponent(code)+"/join",{displayName:name});connect(code);}catch(e){info(e.message);}};
    const hint=document.createElement("div");hint.className="muted";hint.textContent="الغرف والاتصال المباشر جاهزان على مستوى الخادم. تحريك الأحجار أونلاين متوقف مؤقتاً حتى نختبر قوانين الأوراق على الخادم.";box.append(hint);
  }).catch(()=>{});
})();
