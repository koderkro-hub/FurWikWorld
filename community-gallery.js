(() => {
'use strict';
const db=window.supabase.createClient('https://jbxisyyarxdbchxpgkgk.supabase.co','sb_publishable_FZILnG92iL8xGRxgC91dng_8wl59I0E');
const box=document.getElementById('community-gallery-grid');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=v=>new Intl.DateTimeFormat('ru',{dateStyle:'medium'}).format(new Date(v));
async function load(){
 const {data:posts,error}=await db.from('fw_posts').select('id,user_id,body,image_url,created_at').eq('visibility','public').not('image_url','is',null).order('created_at',{ascending:false}).limit(100);
 if(error){box.innerHTML='<p class="gallery-loading">Не удалось загрузить галерею. Попробуй обновить страницу.</p>';return;}
 if(!posts?.length){box.innerHTML='<p class="gallery-loading">Пока галерея пуста. Добавь фотографию или рисунок в публикацию сообщества! 🐾</p>';return;}
 const ids=[...new Set(posts.map(p=>p.user_id))];
 const {data:authors}=await db.from('fw_profiles').select('id,username,display_name').in('id',ids);
 const map=new Map((authors||[]).map(a=>[a.id,a]));
 box.innerHTML=posts.map(p=>{const a=map.get(p.user_id)||{};const name=a.display_name||a.username||'Участник';return '<article class="community-gallery-card"><img src="'+esc(p.image_url)+'" alt="'+esc(p.body||'Работа участника')+'" loading="lazy"><div class="community-gallery-caption"><p>'+esc(p.body||'Без подписи')+'</p><a href="community.html?profile='+encodeURIComponent(a.username||'')+'">🐾 '+esc(name)+'</a><small>'+date(p.created_at)+'</small></div></article>';}).join('');
}
load();
})();