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
    if (data) { show("adminPanel", true); await loadMedia(); }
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