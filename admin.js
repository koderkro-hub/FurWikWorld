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
    if (data) { show("adminPanel", true); await Promise.all([loadMedia(), loadDrafts()]); }
    else { show("pendingPanel", true); $("userId").textContent = currentUser.id; $("promoteSql").textContent = sqlFor(currentUser.id); }
  }
  $("authForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("email").value.trim(), password = $("password").value;
    $("loginBtn").disabled = true;
    try {
      const { error } = await db.auth.signInWithPassword({ email, password });
      if (error) return message("authMessage", errorText(error), "error");
      message("authMessage", "Вход выполнен.", "success");
      await refreshSession();
    } catch (error) {
      message("authMessage", errorText(error), "error");
    } finally {
      $("loginBtn").disabled = false;
    }
  });
  $("signupBtn").addEventListener("click", async () => {
    const email = $("email").value.trim(), password = $("password").value;
    if (!email || password.length < 8) return message("authMessage", "Укажи почту и пароль не короче 8 символов.", "error");
    $("signupBtn").disabled = true;
    try {
      const { data, error } = await db.auth.signUp({ email, password });
      if (error) return message("authMessage", errorText(error), "error");
      if (data.session) { currentUser = data.user; await renderState(); }
      else message("authMessage", "Аккаунт создан. Проверь почту, подтверди адрес, затем войди здесь.", "success");
    } catch (error) {
      message("authMessage", errorText(error), "error");
    } finally {
      $("signupBtn").disabled = false;
    }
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
    try {
      for (const file of files) {
        const ext = (file.name.split(".").pop() || "img").toLowerCase().replace(/[^a-z0-9]/g,"") || "img";
        const path = ($("articleId").value.trim().replace(/[^a-zA-Z0-9_-]/g,"-") || "library") + "/" + crypto.randomUUID() + "." + ext;
        try {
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
        } catch (error) {
          message("uploadMessage", "Ошибка обработки " + file.name + ": " + errorText(error), "error");
        }
      }
    } finally {
      $("uploadBtn").disabled = false;
    }
    $("uploadForm").reset();
    try { await loadMedia(); } catch (error) { message("uploadMessage", "Загрузка завершена, но медиатека не обновилась: " + errorText(error), "error"); }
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
    let publishedDraft=null;
    if(status==="approved"){
      const {data,error:readError}=await db.from("fw_content_drafts").select("title_ru,slug").eq("id",id).maybeSingle();
      if(readError){alert("Не удалось получить данные статьи: "+errorText(readError));return}
      publishedDraft=data;
    }
    const {error}=await db.from("fw_content_drafts").update({status,reviewed_at:new Date().toISOString(),reviewed_by:currentUser.id,published_at:status==="approved"?new Date().toISOString():null}).eq("id",id).eq("status","pending");
    if(error){alert(errorText(error));return}
    await loadDrafts();
    if(status==="approved"&&publishedDraft?.slug){
      const articleUrl="https://furwikfur.vercel.app/#article/"+encodeURIComponent(publishedDraft.slug);
      const {error:notifyError}=await db.functions.invoke("fw-telegram-notify",{body:{title_ru:publishedDraft.title_ru,url:articleUrl}});
      if(notifyError)alert("Статья опубликована, но уведомление в Telegram не отправлено. Проверь секреты бота в Supabase. Ошибка: "+errorText(notifyError));
    }
  }
  $("refreshDraftsBtn").addEventListener("click",loadDrafts);
  $("generateBtn").addEventListener("click",async()=>{
    $("generateBtn").disabled=true;message("generationMessage","Собираю источники и создаю черновики…");
    try {
      const {data,error}=await db.functions.invoke("fw-content-generator",{body:{}});
      if(error){message("generationMessage","Ошибка генерации: "+errorText(error),"error");return}
      message("generationMessage","Создано черновиков: "+(data?.created||0)+(data?.errors?.length?". "+data.errors.join("; "):""),data?.created?"success":"error");
      await loadDrafts();
    } catch(error) {
      message("generationMessage","Ошибка генерации: "+errorText(error),"error");
    } finally {
      $("generateBtn").disabled=false;
    }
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