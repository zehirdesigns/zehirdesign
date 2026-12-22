(function(){
 const cfg=window.ZEHIR_CONFIG||{};
 const ready=window.supabase&&cfg.SUPABASE_URL.startsWith("https://")&&!cfg.SUPABASE_ANON_KEY.startsWith("PASTE_");
 const $=id=>document.getElementById(id);
 const login=$("loginPanel"),dash=$("dashboard");
 if(!ready){$("loginMessage").textContent="Setup needed: connect this site to your Supabase project using the included SETUP guide.";return;}
 const db=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
 let current=[];
 async function check(){const {data:{session}}=await db.auth.getSession();if(session){login.hidden=true;dash.hidden=false;load()}else{login.hidden=false;dash.hidden=true}}
 $("loginBtn").onclick=async()=>{ $("loginMessage").textContent="Signing in...";const {error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});$("loginMessage").textContent=error?error.message:"";if(!error)check()};
 $("logoutBtn").onclick=async()=>{await db.auth.signOut();check()};
 async function load(){const {data,error}=await db.from("artworks").select("*").order("created_at",{ascending:false});if(error){$("adminList").textContent=error.message;return}current=data||[];$("adminList").innerHTML=current.map(w=>`<article class="admin-item"><img src="${esc(w.image_url)}" alt=""><div><strong>${esc(w.title)}</strong><small>${w.published?"PUBLISHED":"DRAFT"} · ${esc(w.category||"ART & DESIGN")}</small><div class="item-actions"><button data-edit="${w.id}">EDIT</button><button class="danger" data-delete="${w.id}">DELETE</button></div></div></article>`).join("")||'<p class="hint">No works yet. Add your first artwork above.</p>';document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>edit(b.dataset.edit));document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>remove(b.dataset.delete))}
 function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
 function edit(id){const w=current.find(x=>x.id===id);if(!w)return;$("workId").value=w.id;$("title").value=w.title;$("category").value=w.category||"ART & DESIGN";$("year").value=w.year||"";$("description").value=w.description||"";$("published").checked=!!w.published;$("formMessage").textContent="Editing "+w.title;window.scrollTo({top:0,behavior:"smooth"})}
 async function remove(id){if(!confirm("Delete this artwork?"))return;const w=current.find(x=>x.id===id);const {error}=await db.from("artworks").delete().eq("id",id);if(error){$("formMessage").textContent=error.message;return}if(w?.storage_path)await db.storage.from("artworks").remove([w.storage_path]);load()}
 $("cancelBtn").onclick=()=>{$("workForm").reset();$("workId").value="";$("category").value="ART & DESIGN";$("published").checked=true;$("formMessage").textContent=""};
 $("workForm").onsubmit=async e=>{e.preventDefault();$("formMessage").textContent="Saving...";const id=$("workId").value;let existing=current.find(x=>x.id===id);let imageUrl=existing?.image_url||"",storagePath=existing?.storage_path||"";const file=$("image").files[0];if(file){if(!file.type.startsWith("image/")){$("formMessage").textContent="Please choose an image file.";return}const ext=(file.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"");storagePath=`${crypto.randomUUID()}.${ext}`;const {error:upErr}=await db.storage.from("artworks").upload(storagePath,file,{upsert:false,contentType:file.type});if(upErr){$("formMessage").textContent=upErr.message;return}imageUrl=db.storage.from("artworks").getPublicUrl(storagePath).data.publicUrl}
 if(!imageUrl){$("formMessage").textContent="Please upload an artwork image.";return}
 const row={title:$("title").value.trim(),category:$("category").value.trim()||"ART & DESIGN",year:$("year").value.trim(),description:$("description").value.trim(),image_url:imageUrl,storage_path:storagePath,published:$("published").checked};
 const result=id?await db.from("artworks").update(row).eq("id",id):await db.from("artworks").insert(row);
 if(result.error){$("formMessage").textContent=result.error.message;return}
 $("formMessage").textContent="Saved successfully."; $("workForm").reset();$("workId").value="";$("category").value="ART & DESIGN";$("published").checked=true;load();
 };
 check();
})();