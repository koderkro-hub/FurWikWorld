(()=>{'use strict';
const db=window.supabase.createClient('https://jbxisyyarxdbchxpgkgk.supabase.co','sb_publishable_FZILnG92iL8xGRxgC91dng_8wl59I0E');
const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let user=null,profile=null;
function note(msg,bad=false){const n=$('#profile-notice');n.textContent=msg;n.hidden=false;n.classList.toggle('error',bad);}
function avatar(url){$('#profile-avatar-preview').innerHTML=url?'<img src="'+esc(url)+'" alt="Аватар">':'🐾';}
async function upload(file){if(!file)return profile?.avatar_url||null;if(!/^image\/(jpeg|png|webp|avif)$/.test(file.type)||file.size>10*1024*1024)throw Error('Нужен JPG, PNG, WebP или AVIF до 10 МБ.');const ext=file.type.split('/')[1].replace('jpeg','jpg'),path=user.id+'/avatar/'+crypto.randomUUID()+'.'+ext;const {error}=await db.storage.from('fw-community-media').upload(path,file,{contentType:file.type,upsert:false});if(error)throw error;return db.storage.from('fw-community-media').getPublicUrl(path).data.publicUrl;}

const badgeCatalog=[
 {key:'reader_first',icon:'📖',name:'Первая страница',desc:'Прочитать первую статью.',test:s=>s.reads>=1},
 {key:'reader_5',icon:'📚',name:'Любознательный читатель',desc:'Прочитать 5 разных статей.',test:s=>s.reads>=5},
 {key:'reader_10',icon:'🦉',name:'Книжный совёнок',desc:'Прочитать 10 разных статей.',test:s=>s.reads>=10},
 {key:'history_first',icon:'⌛',name:'Путешественник во времени',desc:'Изучить первую статью об истории.',test:s=>s.history>=1},
 {key:'history_3',icon:'🏛️',name:'Хранитель истории',desc:'Изучить 3 статьи об истории.',test:s=>s.history>=3},
 {key:'social_post',icon:'🎨',name:'Голос стаи',desc:'Опубликовать первый пост.',test:s=>s.posts>=1},
 {key:'social_comment',icon:'💬',name:'Тёплое общение',desc:'Оставить первый комментарий.',test:s=>s.comments>=1},
 {key:'social_5',icon:'🐾',name:'Свой среди своих',desc:'Опубликовать 5 постов или комментариев.',test:s=>s.posts+s.comments>=5}
];
async function loadBadges(){
 const panel=$('#profile-badges-panel');panel.hidden=false;
 const [{data:reads,error:readError},{data:posts,error:postError},{data:comments,error:commentError},{data:earned,error:earnedError}]=await Promise.all([
  db.from('fw_article_reads').select('article_id,category_id').eq('user_id',user.id),
  db.from('fw_posts').select('id').eq('user_id',user.id),
  db.from('fw_comments').select('id').eq('user_id',user.id),
  db.from('fw_user_badges').select('badge_key,earned_at').eq('user_id',user.id)
 ]);
 const problem=readError||postError||commentError||earnedError;if(problem)throw problem;
 const stats={reads:(reads||[]).length,history:(reads||[]).filter(x=>x.category_id==='history').length,posts:(posts||[]).length,comments:(comments||[]).length};
 const known=new Set((earned||[]).map(x=>x.badge_key));
 const newly=badgeCatalog.filter(b=>b.test(stats)&&!known.has(b.key));
 if(newly.length){
  const {error}=await db.from('fw_user_badges').upsert(newly.map(b=>({user_id:user.id,badge_key:b.key})),{onConflict:'user_id,badge_key',ignoreDuplicates:true});
  if(error)throw error;
 }
 const {data:finalEarned,error:finalError}=await db.from('fw_user_badges').select('badge_key,earned_at').eq('user_id',user.id);
 if(finalError)throw finalError;
 const unlocked=new Set((finalEarned||[]).map(x=>x.badge_key));
 $('#profile-badge-progress').innerHTML='<span>📖 '+stats.reads+' статей</span><span>⌛ '+stats.history+' исторических материалов</span><span>🎨 '+stats.posts+' постов</span><span>💬 '+stats.comments+' комментариев</span><span>🏅 '+unlocked.size+' / '+badgeCatalog.length+' значков</span>';
 $('#profile-badge-grid').innerHTML=badgeCatalog.map(b=>'<article class="profile-badge '+(unlocked.has(b.key)?'':'locked')+'"><div class="badge-icon">'+b.icon+'</div><div><strong>'+b.name+'</strong><small>'+b.desc+'</small><small>'+(unlocked.has(b.key)?'Получен ✓':'Ещё впереди')+'</small></div></article>').join('');
}
async function loadFursonas(){const {data,error}=await db.from('fw_fursonas').select('*').eq('user_id',user.id).order('created_at',{ascending:false});if(error)throw error;$('#profile-fursonas').innerHTML=(data||[]).map(f=>'<article class="profile-fursona"><strong>🐾 '+esc(f.name)+'</strong><span>'+esc(f.species||'Персонаж')+'</span><p>'+esc(f.description||'')+'</p><small>'+esc((f.colors||[]).join(' · '))+'</small></article>').join('')||'<p class="cw-muted">Пока здесь пусто. Добавь свою первую фурсону 💗</p>';}
(async()=>{try{const {data:{user:u}}=await db.auth.getUser();user=u;if(!user){$('#profile-login').hidden=false;$('#profile-content').hidden=true;return;}$('#profile-content').hidden=false;$('#profile-user-label').textContent=user.email||'Мой аккаунт';$('#profile-signout').hidden=false;const {data,error}=await db.from('fw_profiles').select('*').eq('id',user.id).maybeSingle();if(error)throw error;profile=data||{};$('#profile-username').value=profile.username||'';$('#profile-display').value=profile.display_name||'';$('#profile-bio').value=profile.bio||'';$('#profile-location').value=profile.location||'';$('#profile-interests').value=(profile.interests||[]).join(', ');avatar(profile.avatar_url);await loadFursonas();await loadBadges();}catch(e){note(e.message||'Не удалось загрузить профиль.',true);}})();
$('#profile-form').addEventListener('submit',async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;try{const avatar_url=await upload($('#profile-avatar-file').files[0]);const payload={id:user.id,username:$('#profile-username').value.trim(),display_name:$('#profile-display').value.trim(),bio:$('#profile-bio').value.trim(),location:$('#profile-location').value.trim(),interests:$('#profile-interests').value.split(',').map(x=>x.trim()).filter(Boolean).slice(0,12),avatar_url,updated_at:new Date().toISOString()};const {error}=await db.from('fw_profiles').upsert(payload,{onConflict:'id'});if(error)throw error;profile=payload;avatar(avatar_url);note('Профиль сохранён! Хорошо устроился в стае ✨');}catch(err){note(err.message,true);}finally{b.disabled=false;}});
$('#fursona-form').addEventListener('submit',async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;try{const {error}=await db.from('fw_fursonas').insert({user_id:user.id,name:$('#fursona-name').value.trim(),species:$('#fursona-species').value.trim(),description:$('#fursona-desc').value.trim(),colors:$('#fursona-colors').value.split(',').map(x=>x.trim()).filter(Boolean).slice(0,8)});if(error)throw error;e.target.reset();await loadFursonas();note('Фурсона поселилась в твоём профиле 🐺');}catch(err){note(err.message,true);}finally{b.disabled=false;}});
$('#profile-avatar-file').addEventListener('change',e=>{const f=e.target.files[0];if(f){const url=URL.createObjectURL(f);avatar(url);}});
$('#profile-signout').addEventListener('click',async()=>{const {error}=await db.auth.signOut();if(error)note(error.message,true);else location.href='community.html';});
})();