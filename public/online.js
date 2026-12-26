/* MUNYAR JACKAROO: Supabase guest identity, room lobby, WebSocket and admin console. */
(() => {
  const load = src => new Promise((resolve,reject) => { const s=document.createElement("script"); s.src=src; s.onload=resolve; s.onerror=reject; document.head.append(s); });
  fetch("/api/config").then(r=>r.json()).then(remote=>{
    const cfg=window.MUNYAR_ONLINE_CONFIG||{};
    const url=cfg.supabaseUrl&&!cfg.supabaseUrl.includes("YOUR_PROJECT")?cfg.supabaseUrl:remote.supabaseUrl;
    const key=cfg.supabaseAnonKey&&!cfg.supabaseAnonKey.includes("YOUR_")?cfg.supabaseAnonKey:remote.supabaseAnonKey;
    if(!remote.onlineReady||!url||!key) return null;
    return load("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2").then(()=>({url,key}));
  }).then(settings=>{
    if(!settings)return;
    const supabase=window.supabase.createClient(settings.url,settings.key);
    const box=document.createElement("section"); box.className="panel"; box.id="onlinePanel";
    box.innerHTML=`
      <h3>اللعب عبر الإنترنت</h3>
      <p class="muted">أنشئ غرفة وشارك رمزها مع أصدقائك. يدير الخادم الغرفة ويتحقق من هوية المشاركين.</p>
      <div class="row">
        <input id="onlineName" aria-label="اسم اللاعب" maxlength="24" placeholder="اسم اللاعب" value="لاعب جديد" style="min-width:0;flex:1;padding:10px;border-radius:10px;border:1px solid #b9965f;background:#092b33;color:white">
        <select id="onlineMode" aria-label="نمط اللعب" style="padding:9px;border-radius:10px;background:#123d46;color:white"><option value="duel">1 ضد 1</option><option value="team">2 ضد 2</option></select>
        <select id="onlineRules" aria-label="القواعد" style="padding:9px;border-radius:10px;background:#123d46;color:white"><option value="classic">Classic</option><option value="complex">Complex</option></select>
      </div>
      <div class="row" style="margin-top:8px"><button class="choice" id="onlineCreate">إنشاء غرفة</button><input id="onlineCode" aria-label="رمز الغرفة" maxlength="6" placeholder="رمز الغرفة" style="min-width:0;flex:1;text-transform:uppercase;padding:10px;border-radius:10px;border:1px solid #b9965f;background:#092b33;color:white"><button class="choice" id="onlineJoin">انضمام</button></div>
      <div class="row" style="margin-top:8px"><button class="choice" id="onlineReady" disabled>أنا جاهز</button><button class="choice" id="onlineStart" disabled>بدء المباراة</button></div>
      <div id="onlineInfo" class="muted" style="margin-top:8px">متصل بالخادم — سجّل كضيف لإنشاء غرفة.</div>
      <div id="onlineChat" class="muted" style="max-height:130px;overflow:auto"></div>
      <div class="row" style="margin-top:8px"><input id="adminEmail" type="email" aria-label="بريد المشرف" placeholder="بريد المشرف" style="min-width:0;flex:1;padding:10px;border-radius:10px;border:1px solid #b9965f;background:#092b33;color:white"><button class="choice" id="adminLogin">دخول الإدارة</button><button class="choice" id="adminRefresh">تحديث المراقبة</button></div>
      <div id="adminView" class="muted" style="max-height:220px;overflow:auto;white-space:pre-wrap"></div>`;
    document.querySelector(".shell").append(box);
    let socket=null, session=null, currentRoom=null;
    const $=id=>box.querySelector("#"+id);
    const info=t=>$("onlineInfo").textContent=t;
    async function identity(){
      const {data:{session:s}}=await supabase.auth.getSession();
      if(s){session=s;return s;}
      const {data,error}=await supabase.auth.signInAnonymously();
      if(error)throw error; session=data.session; return session;
    }
    async function request(path,body){
      const s=await identity();
      const r=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+s.access_token},body:JSON.stringify(body)});
      const d=await r.json(); if(!r.ok)throw new Error(d.error||"فشل الطلب"); return d;
    }
    function connect(room){
      currentRoom=room; const protocol=location.protocol==="https:"?"wss:":"ws:";
      socket=new WebSocket(protocol+"//"+location.host+"/ws");
      socket.onopen=()=>socket.send(JSON.stringify({type:"authenticate",token:session.access_token,roomCode:room.code}));
      socket.onmessage=e=>{
        const m=JSON.parse(e.data);
        if(["connected","room_updated","match_started"].includes(m.type)){
          const r=m.room; currentRoom=r;
          info("الغرفة "+r.code+" · "+r.seats.filter(Boolean).length+"/"+r.seats.length+" لاعبين · "+(r.status==="waiting"?"بانتظار اللاعبين":r.status));
          $("onlineReady").disabled=false; $("onlineStart").disabled=false;
          if(m.type==="match_started") info("بدأت الغرفة. محرك تحريك الأحجار سيُفعّل بعد استكمال اختبارات القواعد.");
        } else if(m.type==="chat"){
          const line=document.createElement("div"); line.textContent=m.name+": "+m.text; $("onlineChat").append(line);
        } else if(m.type==="presence") {
          const line=document.createElement("div"); line.textContent="تغيّر اتصال أحد اللاعبين."; $("onlineChat").append(line);
        } else if(m.type==="error") info(m.message);
      };
      socket.onclose=()=>info("انقطع الاتصال. أعد الانضمام إلى الغرفة.");
    }
    $("onlineCreate").onclick=async()=>{
      try{
        const name=$("onlineName").value.trim();
        const d=await request("/api/rooms",{mode:$("onlineMode").value,rules:$("onlineRules").value,displayName:name});
        $("onlineCode").value=d.room.code; connect(d.room);
      }catch(e){info(e.message);}
    };
    $("onlineJoin").onclick=async()=>{
      try{
        const name=$("onlineName").value.trim(),code=$("onlineCode").value.trim().toUpperCase();
        const d=await request("/api/rooms/"+encodeURIComponent(code)+"/join",{displayName:name}); connect(d.room);
      }catch(e){info(e.message);}
    };
    $("onlineReady").onclick=()=>{if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify({type:"ready",value:true}));};
    $("onlineStart").onclick=()=>{if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify({type:"start"}));};
    $("adminLogin").onclick=async()=>{
      const email=$("adminEmail").value.trim(); if(!email){$("adminView").textContent="أدخل بريد المشرف أولاً.";return;}
      const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin}});
      $("adminView").textContent=error?error.message:"تم إرسال رابط تسجيل دخول إلى بريدك. افتحه ثم ارجع واضغط تحديث المراقبة.";
    };
    $("adminRefresh").onclick=async()=>{
      try{
        const {data:{session:s}}=await supabase.auth.getSession();
        if(!s)throw new Error("سجّل دخول المشرف عبر البريد أولاً.");
        const r=await fetch("/api/admin/overview",{headers:{Authorization:"Bearer "+s.access_token}});
        const d=await r.json(); if(!r.ok)throw new Error(d.error||"تعذر تحميل لوحة الإدارة.");
        $("adminView").textContent="الغرف النشطة: "+d.activeRooms.length+"\nإجمالي الغرف المسجلة: "+d.totalRooms+"\n\nآخر الأحداث:\n"+d.recentEvents.map(x=>x.created_at+" · "+x.event_type+" · "+x.room_code).join("\n");
      }catch(e){$("adminView").textContent=e.message;}
    };
    info("الخادم متصل. أنشئ غرفة أو انضم باستخدام رمز.");
  }).catch(err=>console.warn("MUNYAR online setup:",err));
})();
