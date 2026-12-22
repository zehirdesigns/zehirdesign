(function(){
 const cfg=window.ZEHIR_CONFIG||{};
 const ready=window.supabase&&cfg.SUPABASE_URL.startsWith("https://")&&!cfg.SUPABASE_ANON_KEY.startsWith("PASTE_");
 const grid=document.getElementById("workGrid");
 const viewer=document.getElementById("viewer");
 function show(items){
   if(!items.length){grid.innerHTML='<p class="empty">The archive is being prepared. New works will appear here soon.</p>';return;}
   grid.innerHTML=items.map(item=>`<article class="work-card" data-id="${item.id}"><img src="${escapeAttr(item.image_url)}" alt="${escapeAttr(item.title)}"><div class="work-meta"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.year||"ZEHIR ARCHIVE")}</small></div></article>`).join("");
   grid.querySelectorAll(".work-card").forEach((card,i)=>card.addEventListener("click",()=>open(items[i])));
 }
 function open(item){
   document.getElementById("viewerImg").src=item.image_url;
   document.getElementById("viewerTitle").textContent=item.title;
   document.getElementById("viewerMeta").textContent=item.category||"ART & DESIGN";
   document.getElementById("viewerDesc").textContent=item.description||"";
   viewer.classList.add("open");
 }
 function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
 function escapeAttr(s=""){return escapeHtml(s);}
 document.getElementById("viewerClose").onclick=()=>viewer.classList.remove("open");
 viewer.addEventListener("click",e=>{if(e.target===viewer)viewer.classList.remove("open")});
 document.getElementById("menuBtn").onclick=()=>alert("Mobile navigation will be expanded in the next design pass.");
 if(!ready){show([]);return;}
 const db=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
 db.from("artworks").select("*").eq("published",true).order("created_at",{ascending:false})
 .then(({data,error})=>{if(error){console.error(error);show([])}else show(data||[])});
})();