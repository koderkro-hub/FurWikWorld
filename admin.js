(() => {
  const SUPABASE_URL = "https://jbxisyyarxdbchxpgkgk.supabase.co";
  // Public anon key. Authorization is enforced by database RLS policies.
  const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpieGlzeXlhcnhkYmNoeHBna2drIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4Mzg2NzksImV4cCI6MjExMzQxNDY3OX0.nReQ3rdt8uS7f9H4vrf9Ddu56xHXM70UYaU4SCjQATU";
  const BUCKET = "furwikworld-images";
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const $ = (id) => document.getElementById(id);
  let currentUser = null;
  let mediaRows = [];

  const show = (id, yes) => $(id).classList.toggle("hidden", !yes);
  const message = (id, value, kind = "") => { const el = $(id); el.textContent = value; el.className = "message " + kind; };
  const errorText = (e) => e?.message || "Не удалось выполнить операцию.";
  const sqlFor = (uid) => "insert into public.fw_admins (user_id) values ('" + uid + "') on conflict (user_id) do nothing;";

  async function refreshSession() {
    const { data: { session } } = await db.auth.getSession();
    currentUser = session?.user || null;
    await renderState();
  }
  async function renderState() {
    show("authPanel", !currentUser);
    show("pendingPanel", false);
    show("adminPanel", false);
    if (!currentUser) return;
    $("signedInAs").textContent = currentUser.email || currentUser.id;
    const { data, error } = await db.from("fw_admins").select("user_id").eq("user_id", currentUser.id).maybeSingle();
    if (error) { show("pendingPanel", true); $("userId").textContent = currentUser.id; $("promoteSql").textContent = sqlFor(currentUser.id); message("pendingMessage", "Не удалось проверить роль: " + errorText(error), "error"); return; }
    if (data) { show("adminPanel", true); await Promise.all([loadMedia(), loadDrafts(), loadAdultQueue()]); }
    else { show("pendingPanel", true); $("userId").textContent = currentUser.id; $("promoteSql").textContent = sqlFor(currentUser.id); }
  }
  $("authForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("email").value.trim(), password = $("password").value;
    $("loginBtn").disabled = true;
    const { error } = await db.auth.signInWithPassword({ email, password });
    $("loginBtn").disabled = false;
    if (error) return message("authMessage", errorText(error), "error");
    message("authMessage", "Вход выполнен.", "success");
    await refreshSession();
  });
  $("signupBtn").addEventListener("click", async () => {
    const email = $("email").value.trim(), password = $("password").value;
    if (!email || password.length < 8) return message("authMessage", "Укажи почту и пароль не короче 8 символов.", "error");
    $("signupBtn").disabled = true;
    const { data, error } = await db.auth.signUp({ email, password });
    $("signupBtn").disabled = false;
    if (error) return message("authMessage", errorText(error), "error");
    if (data.session) { currentUser = data.user; await renderState(); }
    else message("authMessage", "Аккаунт создан. Проверь почту, подтверди адрес, затем войди здесь.", "success");
  });
  async function logout() { await db.auth.signOut(); currentUser = null; await renderState(); }
  $("logoutBtn").addEventListener("click", logout);
  $("logoutPending").addEventListener("click", logout);
  $("checkAdmin").addEventListener("click", async () => { message("pendingMessage", "Проверяю доступ…"); await renderState(); });
  $("copyUserId").addEventListener("click", async () => { await navigator.clipboard.writeText(currentUser.id); message("pendingMessage", "User ID скопирован.", "success"); });
  $("copySql").addEventListener("click", async () => { await navigator.clipboard.writeText(sqlFor(currentUser.id)); message("pendingMessage", "SQL-команда скопирована.", "success"); });

  $("uploadForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const files = Array.from($("files").files || []);
    if (!files.length) return message("uploadMessage", "Сначала выбери изображения.", "error");
    const allowed = ["image/jpeg","image/png","image/webp","image/gif","image/avif"];
    if (files.some(f => !allowed.includes(f.type) || f.size > 15 * 1024 * 1024)) return message("uploadMessage", "Проверь файлы: только JPG, PNG, WebP, GIF, AVIF до 15 МБ каждый.", "error");
    for (const file of files) {
      try {
        if (!(await hasValidImageSignature(file))) return message("uploadMessage", "Файл «" + file.name + "» не похож на настоящее изображение указанного формата.", "error");
      } catch {
        return message("uploadMessage", "Не удалось проверить файл «" + file.name + "». Попробуй другое изображение.", "error");
      }
    }
    $("uploadBtn").disabled = true;
    let done = 0;
    for (const file of files) {
      const ext = (file.name.split(".").pop() || "img").toLowerCase().replace(/[^a-z0-9]/g,"") || "img";
      const path = ( $("articleId").value.trim().replace(/[^a-zA-Z0-9_-]/g,"-") || "library") + "/" + crypto.randomUUID() + "." + ext;
      const { error: uploadError } = await db.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) { message("uploadMessage", "Ошибка загрузки " + file.name + ": " + errorText(uploadError), "error"); continue; }
      const { error: rowError } = await db.from("fw_media").insert({
        bucket_path: path,
        article_id: $("articleId").value.trim() || null,
        alt_text_ru: $("altRu").value.trim(),
        alt_text_en: $("altEn").value.trim(),
        caption_ru: $("captionRu").value.trim(),
        caption_en: $("captionEn").value.trim(),
        source_url: $("sourceUrl").value.trim() || null,
        credit: $("credit").value.trim() || null,
        license: $("license").value.trim() || null,
        is_cover: $("isCover").checked,
        sort_order: Number($("sortOrder").value) || 0,
        created_by: currentUser.id
      });
      if (rowError) { await db.storage.from(BUCKET).remove([path]); message("uploadMessage", "Файл загружен, но запись не сохранилась: " + errorText(rowError), "error"); continue; }
      done++;
      message("uploadMessage", "Загружено: " + done + " из " + files.length, "success");
    }
    $("uploadBtn").disabled = false;
    $("uploadForm").reset();
    await loadMedia();
    if (done) message("uploadMessage", "Готово! Добавлено изображений: " + done, "success");
  });

  async function hasValidImageSignature(file) {
    const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    const ascii = (start, end) => String.fromCharCode(...bytes.slice(start, end));
    if (file.type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    if (file.type === "image/png") return bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10";
    if (file.type === "image/gif") return ["GIF87a", "GIF89a"].includes(ascii(0, 6));
    if (file.type === "image/webp") return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
    if (file.type === "image/avif") return ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12));
    return false;
  }

  async function loadDrafts() {
    const grid=$("draftGrid"); grid.innerHTML='<p class="muted">Загружаю очередь…</p>';
    const {data,error}=await db.from("fw_content_drafts").select("*").order("created_at",{ascending:false}).limit(100);
    if(error){grid.innerHTML='<p class="empty">Ошибка: '+escapeHtml(errorText(error))+'</p>';return}
    const {data:runs}=await db.from("fw_content_generation_runs").select("*").order("started_at",{ascending:false}).limit(5);
    $("generationRuns").textContent=(runs||[]).map(r=>new Date(r.started_at).toLocaleString("ru-RU")+" · "+r.status+" · "+r.drafts_created+" черновиков"+(r.error_message?" · "+r.error_message:"")).join("\\n")||"Запусков пока нет.";
    if(!data?.length){grid.innerHTML='<p class="empty">Очередь пуста.</p>';return}
    const cats={basics:"Основы",characters:"Персонажи",fursuits:"Фурсьюты",art:"Искусство",history:"История",community:"Сообщества",people:"Личности",terms:"Термины",craft:"Рукоделие",safety:"Безопасность"};
    const body=arr=>(arr||[]).map(b=>b.type==="ul"?'<ul>'+(b.items||[]).map(x=>'<li>'+escapeHtml(x)+'</li>').join("")+'</ul>':b.type==="h2"?'<h4>'+escapeHtml(b.text)+'</h4>':'<p>'+escapeHtml(b.text)+'</p>').join("");
    grid.innerHTML=data.map(d=>{
      const sources=(d.sources||[]).map(s=>'<li><a href="'+escapeHtml(s.url)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(s.title||s.publisher||s.url)+'</a> · '+escapeHtml(s.publisher||"Источник")+'</li>').join("");
      const actions=d.status==="pending"?'<div class="actions"><button class="primary" data-approve="'+d.id+'">Одобрить и опубликовать</button><button class="secondary" data-reject="'+d.id+'">Отклонить</button></div>':'<p class="meta">Статус: '+escapeHtml(d.status)+'</p>';
      return '<article class="draft-card"><div class="draft-meta">'+escapeHtml(cats[d.category_id]||d.category_id)+' · '+new Date(d.created_at).toLocaleString("ru-RU")+'</div><h3>'+escapeHtml(d.title_ru)+'</h3><p>'+escapeHtml(d.summary_ru)+'</p><details><summary>Текст на русском</summary>'+body(d.body_ru)+'</details><details><summary>English article</summary><h4>'+escapeHtml(d.title_en)+'</h4><p>'+escapeHtml(d.summary_en)+'</p>'+body(d.body_en)+'</details><details><summary>Источники ('+(d.sources||[]).length+')</summary><ul>'+sources+'</ul></details>'+actions+'</article>';
    }).join("");
    grid.querySelectorAll("[data-approve]").forEach(b=>b.addEventListener("click",()=>reviewDraft(b.dataset.approve,"approved")));
    grid.querySelectorAll("[data-reject]").forEach(b=>b.addEventListener("click",()=>reviewDraft(b.dataset.reject,"rejected")));
  }
  async function reviewDraft(id,status){
    if(!confirm(status==="approved"?"Опубликовать? Проверь текст и источники.":"Отклонить черновик?"))return;
    const {error}=await db.from("fw_content_drafts").update({status,reviewed_at:new Date().toISOString(),reviewed_by:currentUser.id,published_at:status==="approved"?new Date().toISOString():null}).eq("id",id).eq("status","pending");
    if(error){alert(errorText(error));return} await loadDrafts();
  }
  $("refreshDraftsBtn").addEventListener("click",loadDrafts);
  $("generateBtn").addEventListener("click",async()=>{
    $("generateBtn").disabled=true;message("generationMessage","Собираю источники и создаю черновики…");
    const {data,error}=await db.functions.invoke("fw-content-generator",{body:{}});
    $("generateBtn").disabled=false;
    if(error){message("generationMessage","Ошибка генерации: "+errorText(error),"error");return}
    message("generationMessage","Создано черновиков: "+(data?.created||0)+(data?.errors?.length?". "+data.errors.join("; "):""),data?.created?"success":"error");
    await loadDrafts();
  });

  async function loadAdultQueue() {
    const publishedGrid=$("adultPublished"), unpublishedGrid=$("adultUnpublished");
    if(!publishedGrid||!unpublishedGrid)return;
    publishedGrid.innerHTML='<p class="muted">Загружаю опубликованные материалы…</p>';
    unpublishedGrid.innerHTML='<p class="muted">Загружаю остальные материалы…</p>';
    const [publishedResult,unpublishedResult]=await Promise.all([
      db.from("fw_adult_content").select("*").eq("status","approved").order("created_at",{ascending:false}).limit(100),
      db.from("fw_adult_content").select("*").neq("status","approved").order("created_at",{ascending:false}).limit(100)
    ]);
    if(publishedResult.error||unpublishedResult.error){
      const detail=[publishedResult.error,unpublishedResult.error].filter(Boolean).map(errorText).join("; ");
      const err='<p class="empty">Ошибка: '+escapeHtml(detail)+'</p>';
      publishedGrid.innerHTML=err;unpublishedGrid.innerHTML=err;return;
    }
    const published=publishedResult.data||[];
    const unpublished=unpublishedResult.data||[];
    async function renderGroup(grid,items,emptyText,offset){
      if(!items.length){grid.innerHTML='<p class="empty">'+emptyText+'</p>';return;}
      const signed=await Promise.all(items.map(async item=>{
        if(!item.storage_path)return null;
        const {data:result}=await db.storage.from("fw-adult-gallery").createSignedUrl(item.storage_path,3600);
        return result?.signedUrl||null;
      }));
      grid.innerHTML=items.map((item,index)=>{
        const tags=(item.tags||[]).slice(0,20).map(escapeHtml).join(", ");
        const pending=item.status==="pending";
        const actions=(pending
          ? '<div class="actions"><button class="primary" data-adult-approve="'+item.id+'">Получить изображение с e621 и опубликовать</button><button class="secondary" data-adult-reject="'+item.id+'">Отклонить</button></div>'
          : '<p class="meta">Статус: '+escapeHtml(item.status)+'</p>'+(item.storage_path?'<p class="success">Изображение в закрытом хранилище.</p>':''))+
          '<div class="actions"><button class="secondary" data-adult-delete="'+item.id+'">Удалить из Yiff</button></div>';
        const thumbnail=signed[index]
          ? '<img class="adult-admin-thumb" src="'+escapeHtml(signed[index])+'" alt="" loading="lazy" title="Изображение в галерее">'
          : '<span class="adult-admin-thumb-placeholder" title="Изображение появится после импорта">18+</span>';
        return '<article class="draft-card adult-admin-card"><div class="adult-admin-heading">'+thumbnail+'<div class="adult-admin-heading-text"><div class="draft-meta"><span class="adult-admin-number">№ '+(offset+index+1)+'</span> · '+(item.origin==="auto"?"Автопоиск":"Добавлено вручную")+' · '+new Date(item.created_at).toLocaleString("ru-RU")+'</div><h3>'+escapeHtml(item.title)+'</h3></div></div><p>Автор: '+escapeHtml(item.artist||"не указан")+'</p><p>Теги: '+tags+'</p><p>Лицензия: '+escapeHtml(item.license||"не проверена")+'</p><p><a href="'+escapeHtml(item.source_url)+'" target="_blank" rel="noopener noreferrer">Открыть оригинал ↗</a></p><p class="muted">'+escapeHtml(item.editorial_note||"")+'</p>'+actions+'</article>';
      }).join("");
      grid.querySelectorAll("[data-adult-approve]").forEach(b=>b.addEventListener("click",()=>publishAdultItem(b.dataset.adultApprove,b)));
      grid.querySelectorAll("[data-adult-reject]").forEach(b=>b.addEventListener("click",()=>reviewAdultItem(b.dataset.adultReject,"rejected")));
      grid.querySelectorAll("[data-adult-delete]").forEach(b=>b.addEventListener("click",()=>deleteAdultItem(b.dataset.adultDelete,b)));
    }
    await Promise.all([
      renderGroup(publishedGrid,published,"Пока нет опубликованных материалов.",0),
      renderGroup(unpublishedGrid,unpublished,"Неопубликованных материалов нет.",published.length)
    ]);
  }
  async function publishAdultItem(id,button){
    const license=prompt("Укажи подтверждённую лицензию или документированное разрешение автора на копирование и публикацию (например, CC BY 4.0 или ссылка/описание письменного разрешения). Если права не проверены — нажми «Отмена».","");
    if(license===null)return;
    if(license.trim().length<3||/not verified|unknown|не провер/i.test(license)){alert("Без подтверждённой лицензии или разрешения публикация запрещена.");return}
    if(!confirm("Подтверждаешь одновременно, что: персонажи однозначно взрослые; изображение законно; согласие соблюдено; у FurWikWorld есть проверенные права на копирование и публикацию; указанные лицензия/разрешение достоверны?\n\nПосле подтверждения изображение автоматически загрузится с e621 в закрытое хранилище и материал будет опубликован."))return;
    const {data:{session}}=await db.auth.getSession();
    if(!session?.access_token){alert("Сессия истекла. Войди снова.");return}
    button.disabled=true;const original=button.textContent;button.textContent="Получаю изображение и публикую…";
    try{
      const {data,error}=await db.functions.invoke("fw-adult-content",{body:{action:"import-and-approve",rowId:id,license:license.trim(),rightsConfirmed:true},headers:{Authorization:"Bearer "+session.access_token}});
      if(error)throw error;
      if(!data?.ok)throw new Error(data?.error||"Не удалось импортировать изображение.");
      alert("Готово: изображение сохранено в закрытой галерее ("+data.format+", "+Math.round(data.size/1024)+" КБ), материал опубликован.");
      await loadAdultQueue();
    }catch(error){alert("Не удалось опубликовать: "+errorText(error));button.disabled=false;button.textContent=original;}
  }
  async function deleteAdultItem(id,button){
    if(!confirm("Удалить этот материал из Yiff без возможности восстановления? Если у него есть сохранённое изображение, оно тоже будет удалено из закрытого хранилища."))return;
    const {data:{session}}=await db.auth.getSession();
    if(!session?.access_token){alert("Сессия истекла. Войди снова.");return}
    button.disabled=true;const original=button.textContent;button.textContent="Удаляю…";
    try{
      const {data,error}=await db.functions.invoke("fw-adult-content",{body:{action:"delete",rowId:id},headers:{Authorization:"Bearer "+session.access_token}});
      if(error)throw error;
      if(!data?.ok)throw new Error(data?.error||"Не удалось удалить материал.");
      if(data.storageWarning)alert(data.storageWarning);
      await loadAdultQueue();
    }catch(error){alert("Не удалось удалить: "+errorText(error));button.disabled=false;button.textContent=original;}
  }
  async function reviewAdultItem(id,status){
    if(status!=="rejected"||!confirm("Отклонить этот материал?"))return;
    const {error}=await db.from("fw_adult_content").update({status,reviewed_at:new Date().toISOString(),reviewed_by:currentUser.id}).eq("id",id).eq("status","pending");
    if(error){alert(errorText(error));return}
    await loadAdultQueue();
  }

  $("adultAddForm").addEventListener("submit",async e=>{
    e.preventDefault();
    const source=$("adultSourceUrl").value.trim();
    if(!/^https:\/\//i.test(source)) return message("adultAddMessage","Нужна ссылка HTTPS.","error");
    $("adultAddBtn").disabled=true;
    const {error}=await db.from("fw_adult_content").insert({
      title:$("adultTitle").value.trim(),artist:$("adultArtist").value.trim(),
      source_url:source,tags:$("adultTags").value.split(",").map(x=>x.trim()).filter(Boolean).slice(0,40),
      license:$("adultLicense").value.trim(),origin:"manual",status:"pending",
      editorial_note:"Добавлено вручную; ожидает независимой проверки перед публикацией."
    });
    $("adultAddBtn").disabled=false;
    if(error){message("adultAddMessage",errorText(error),"error");return}
    $("adultAddForm").reset();message("adultAddMessage","Добавлено в очередь 18+.","success");await loadAdultQueue();
  });
  $("adultSearchBtn").addEventListener("click",async()=>{
    $("adultSearchBtn").disabled=true;message("adultSearchMessage","Ищу открытые записи с рейтингом Explicit…");
    const {data:{session}}=await db.auth.getSession();
    if(!session?.access_token){$("adultSearchBtn").disabled=false;message("adultSearchMessage","Сессия входа истекла. Выйди из панели и войди снова.","error");return}
    const {data,error}=await db.functions.invoke("fw-adult-content",{body:{action:"search"},headers:{Authorization:"Bearer "+session.access_token}});
    $("adultSearchBtn").disabled=false;
    if(error){
      let detail=errorText(error);
      if(error.context){
        try{
          const body=await error.context.clone().json();
          detail+=" (HTTP "+error.context.status+"): "+(body?.error||body?.message||JSON.stringify(body));
        }catch{
          try{detail+=" (HTTP "+error.context.status+"): "+(await error.context.clone().text()).slice(0,400)}catch{}
        }
      }
      message("adultSearchMessage","Ошибка поиска: "+detail,"error");return
    }
    const detail=Array.isArray(data?.breakdown)?" По запросам: "+data.breakdown.map(x=>x.query+" — "+x.received+" (Explicit: "+x.explicit+", отсеяно фильтром: "+x.blocked+")").join("; "):"";
    const diag=data?.diagnostic?" Проверка аккаунта: HTTP "+data.diagnostic.accountCheck+", уровень "+(data.diagnostic.accountLevel||"не определён")+", записей blacklist: "+data.diagnostic.blacklistEntries+". Контрольный запрос rating:e: HTTP "+data.diagnostic.baselineExplicitStatus+", результатов: "+data.diagnostic.baselineExplicitCount+".":"";
    message("adultSearchMessage","Найдено: "+(data?.found||0)+", добавлено в очередь: "+(data?.queued||0)+"."+detail+diag+" Ничего не опубликовано автоматически.",data?.queued?"success":"");
    await loadAdultQueue();
  });
  $("adultRefreshBtn").addEventListener("click",loadAdultQueue);
  $("adultClearBtn").addEventListener("click",async()=>{
    if(!confirm("Удалить все найденные автоматически материалы, которые ещё ожидают проверки? Ручные добавления и опубликованные материалы останутся."))return;
    $("adultClearBtn").disabled=true;
    const {data,error}=await db.from("fw_adult_content").delete().eq("origin","auto").eq("status","pending").select("id");
    $("adultClearBtn").disabled=false;
    if(error){message("adultSearchMessage","Не удалось очистить найденное: "+errorText(error),"error");return}
    message("adultSearchMessage","Удалено найденных материалов: "+(data?.length||0)+". Ручные и опубликованные записи сохранены.","success");
    await loadAdultQueue();
  });

  async function loadMedia() {
    const grid = $("mediaGrid");
    grid.innerHTML = '<p class="muted">Загружаю медиатеку…</p>';
    const { data, error } = await db.from("fw_media").select("*").order("created_at", { ascending: false });
    if (error) { grid.innerHTML = '<p class="empty">Не удалось загрузить медиатеку: ' + escapeHtml(errorText(error)) + '</p>'; return; }
    mediaRows = data || [];
    if (!mediaRows.length) { grid.innerHTML = '<p class="empty">Пока нет изображений. Загрузи первые файлы выше.</p>'; return; }
    grid.innerHTML = mediaRows.map(row => {
      const url = db.storage.from(BUCKET).getPublicUrl(row.bucket_path).data.publicUrl;
      const title = row.caption_ru || row.caption_en || row.bucket_path;
      return '<article class="media-card"><img src="' + escapeHtml(url) + '" alt="' + escapeHtml(row.alt_text_ru || title) + '" loading="lazy"><div class="media-info"><strong>' + escapeHtml(title) + '</strong><p class="meta">' + escapeHtml(row.article_id || "Без привязки к статье") + (row.is_cover ? " · Обложка" : "") + '</p><p>' + escapeHtml(row.credit || "Автор не указан") + (row.license ? " · " + escapeHtml(row.license) : "") + '</p><div class="actions"><button class="secondary" data-edit="' + row.id + '">Изменить подпись</button><button class="secondary" data-delete="' + row.id + '">Удалить</button></div></div></article>';
    }).join("");
    grid.querySelectorAll("[data-edit]").forEach(btn => btn.addEventListener("click", () => editRow(btn.dataset.edit)));
    grid.querySelectorAll("[data-delete]").forEach(btn => btn.addEventListener("click", () => deleteRow(btn.dataset.delete)));
  }
  function escapeHtml(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }
  async function editRow(id) {
    const row = mediaRows.find(x => x.id === id); if (!row) return;
    const ru = prompt("Подпись (RU):", row.caption_ru || ""); if (ru === null) return;
    const en = prompt("Caption (EN):", row.caption_en || ""); if (en === null) return;
    const altRu = prompt("Alt-текст (RU):", row.alt_text_ru || ""); if (altRu === null) return;
    const altEn = prompt("Alt text (EN):", row.alt_text_en || ""); if (altEn === null) return;
    const credit = prompt("Автор / атрибуция:", row.credit || ""); if (credit === null) return;
    const license = prompt("Лицензия:", row.license || ""); if (license === null) return;
    const { error } = await db.from("fw_media").update({ caption_ru:ru, caption_en:en, alt_text_ru:altRu, alt_text_en:altEn, credit, license }).eq("id", id);
    if (error) return alert(errorText(error));
    await loadMedia();
  }
  async function deleteRow(id) {
    const row = mediaRows.find(x => x.id === id); if (!row) return;
    if (!confirm("Удалить это изображение из медиатеки без возможности восстановления?")) return;
    const { error: storageError } = await db.storage.from(BUCKET).remove([row.bucket_path]);
    if (storageError) return alert("Не удалось удалить файл: " + errorText(storageError));
    const { error } = await db.from("fw_media").delete().eq("id", id);
    if (error) return alert("Файл удалён, но запись осталась: " + errorText(error));
    await loadMedia();
  }
  $("refreshBtn").addEventListener("click", loadMedia);
  db.auth.onAuthStateChange((_event, session) => { currentUser = session?.user || null; setTimeout(renderState, 0); });
  refreshSession();
})();