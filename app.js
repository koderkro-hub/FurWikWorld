(() => {
 const D=window.FW_DATA; let lang=localStorage.getItem("fw-lang")||"ru"; let factIndex=0;
 // Furry paw cursor: enable on mouse/trackpad devices.
 if(window.matchMedia("(pointer:fine)").matches){
  const paw=document.createElement("div");
  paw.id="fww-paw-cursor";
  paw.setAttribute("aria-hidden","true");
  paw.innerHTML='<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><g stroke="#382947" stroke-width="3.2" stroke-linejoin="round"><ellipse cx="15" cy="19" rx="7.2" ry="9.2" fill="#f5b4d0" transform="rotate(-24 15 19)"/><ellipse cx="29" cy="11" rx="7.2" ry="9.2" fill="#c9a0ed" transform="rotate(-8 29 11)"/><ellipse cx="44" cy="17" rx="7.2" ry="9.2" fill="#f5b4d0" transform="rotate(22 44 17)"/><ellipse cx="53" cy="30" rx="6.2" ry="8" fill="#c9a0ed" transform="rotate(48 53 30)"/><path d="M12 39c0-9 8-15 19-15s21 7 21 17c0 9-8 15-20 15S12 49 12 39Z" fill="#f5b4d0"/></g><path d="M22 39q9-7 18 0" fill="none" stroke="#fff0f7" stroke-width="3" stroke-linecap="round"/></svg>';
  document.body.appendChild(paw);
  document.addEventListener("pointermove",e=>{
   paw.style.left=e.clientX+"px";
   paw.style.top=e.clientY+"px";
   paw.classList.add("visible");
   paw.classList.toggle("is-link",!!e.target.closest("a,button,[role='button'],summary"));
   paw.classList.toggle("is-text",!!e.target.closest("input,textarea,[contenteditable='true']"));
  },{passive:true});
  document.addEventListener("pointerdown",()=>paw.classList.add("pressed"));
  document.addEventListener("pointerup",()=>paw.classList.remove("pressed"));
  document.addEventListener("pointerout",e=>{if(!e.relatedTarget)paw.classList.remove("visible")});
 }

 const $=s=>document.querySelector(s), app=$("#app"), homeMarkup=app.innerHTML;
 const t=(ru,en)=>lang==="ru"?ru:(translations[lang]?.[ru]||en), field=o=>o?.[lang]||o?.en||o?.ru||"";
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const categoryLabels={es:{basics:"Fundamentos del furry fandom",characters:"Personajes y especies",fursuits:"Fursuits y creación",art:"Arte furry",history:"Historia y desarrollo",community:"Comunidades y eventos",people:"Personas destacadas",terms:"Terminología y glosario",craft:"Artesanía y creación",safety:"Seguridad y etiqueta"},de:{basics:"Grundlagen des Furry-Fandoms",characters:"Charaktere und Tierarten",fursuits:"Fursuits und Herstellung",art:"Furry-Kunst",history:"Geschichte und Entwicklung",community:"Communities und Veranstaltungen",people:"Bekannte Persönlichkeiten",terms:"Begriffe und Glossar",craft:"Handwerk und Gestaltung",safety:"Sicherheit und Umgangsformen"}}; const catName=id=>{const c=D.categories.find(x=>x.id===id);return c?(categoryLabels[lang]?.[id]||c[lang]||c.en):id};
 function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
 function setLang(next){lang=next;localStorage.setItem("fw-lang",lang);document.documentElement.lang=lang;$("#langToggle").textContent=({ru:"EN",en:"ES",es:"DE",de:"RU"})[lang];document.querySelectorAll("[data-i18n]").forEach(el=>{const v=el.dataset.i18n;el.textContent=translations[lang][v]||el.textContent});document.querySelectorAll("[data-i18n-html]").forEach(el=>el.innerHTML=translations[lang][el.dataset.i18nHtml]||el.innerHTML);document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>el.placeholder=translations[lang][el.dataset.i18nPlaceholder]||el.placeholder);if(app.querySelector("#home"))renderHome();if(location.hash&&location.hash!=="#home")route(); }
 const translations={
 ru:{nav_home:"Главная",nav_categories:"Категории",nav_history:"История",nav_glossary:"Словарь",nav_about:"О проекте",eyebrow:"ОТКРЫТАЯ ЭНЦИКЛОПЕДИЯ ФЭНДОМА",hero_title:"Мир furry-культуры.<br><em>Без границ.</em>",hero_lead:"Исследуй историю, творчество и людей furry fandom — от первых шагов до глубоких знаний.",search_placeholder:"Найти статью, термин или тему…",search_button:"Найти",try_search:"Попробуй:",chip_creativity:"Творчество",chip_community:"Сообщество",hero_footer:"ЗНАНИЯ, КОТОРЫЕ ОБЪЕДИНЯЮТ",stat_categories:"направлений",stat_languages:"языка интерфейса",stat_growth:"пространство для роста",stats_note:"Энциклопедия развивается вместе с сообществом.",discover:"ОТКРЫВАЙ",popular_title:"С чего начать",all_categories:"Все категории ↗",knowledge_map:"КАРТА ЗНАНИЙ",categories_title:"Исследуй направления",categories_subtitle:"Десять тематических областей — от основ до культуры сообщества.",gallery_title:"Фэндом в фотографиях",gallery_subtitle:"Фотографии сообщества и оригинальная иллюстрация FurWikWorld.",timeline_title:"Ключевые вехи истории",timeline_subtitle:"Ориентировочная хронология по академическим и официальным источникам.",timeline_1976:"Появление фанзина Vootie часто отмечается в исследованиях как одна из ранних документированных точек развития антропоморфной фан-сцены.",timeline_1980:"Публикация работ Стива Галлачи часто упоминается в обзорах раннего furry-фэндома и комиксной сцены.",timeline_1989:"Событие часто описывается как первый самостоятельный furry-конвент; ранняя история основывается на сохранившихся свидетельствах и фанатских хрониках.",timeline_1997:"Согласно официальной истории Anthrocon, мероприятие началось в Albany в 1997 году.",timeline_2006:"Anthrocon переехал в Питтсбург в 2006 году, где мероприятие продолжило расти.",timeline_note:"Это не исчерпывающая история и не утверждение об одной точной дате основания фэндома.",fresh_updates:"СВЕЖИЕ МАТЕРИАЛЫ",latest_title:"Последние статьи",browse_articles:"К материалам ↗",did_you_know:"ЗНАЛ ЛИ ТЫ?",about_title:"Знание — это общий язык.",about_text:"FurWikWorld — независимая энциклопедия о furry fandom с интерфейсом на четырёх языках. Сообщество многоязычно и объединяет людей по всему миру; мы не перечисляем здесь все используемые языки. Наша задача — собирать проверяемую информацию, сохранять контекст и показывать разнообразие сообщества.",explore:"Начать исследование ↗",footer_note:"Открытая энциклопедия furry fandom · Проект в разработке",back_top:"Наверх ↑"},
 en:{nav_home:"Home",nav_categories:"Categories",nav_history:"History",nav_glossary:"Glossary",nav_about:"About",eyebrow:"OPEN FANDOM ENCYCLOPEDIA",hero_title:"The world of furry.<br><em>Without limits.</em>",hero_lead:"Explore the history, creativity and people of the furry fandom — from first steps to deeper knowledge.",search_placeholder:"Find an article, term or topic…",search_button:"Search",try_search:"Try:",chip_creativity:"Creativity",chip_community:"Community",hero_footer:"KNOWLEDGE THAT BRINGS US TOGETHER",stat_categories:"topic areas",stat_languages:"interface languages",stat_growth:"room to grow",stats_note:"An encyclopedia growing with its community.",discover:"DISCOVER",popular_title:"Start exploring",all_categories:"All categories ↗",knowledge_map:"KNOWLEDGE MAP",categories_title:"Explore the topics",categories_subtitle:"Ten subject areas, from the basics to community culture.",gallery_title:"The fandom in pictures",gallery_subtitle:"Community photographs and original FurWikWorld artwork.",timeline_title:"Historical milestones",timeline_subtitle:"An indicative chronology based on academic and official sources.",timeline_1976:"The appearance of the Vootie fanzine is often noted in research as an early documented point in the anthropomorphic fan scene.",timeline_1980:"Steve Gallacci’s work is frequently mentioned in accounts of early furry fandom and comics culture.",timeline_1989:"The event is often described as the first standalone furry convention; early history relies on surviving accounts and fan chronicles.",timeline_1997:"According to Anthrocon’s official history, the event began in Albany in 1997.",timeline_2006:"Anthrocon moved to Pittsburgh in 2006, where the event continued to grow.",timeline_note:"This is not a complete history or a claim that the fandom has one exact founding date.",fresh_updates:"RECENT MATERIAL",latest_title:"Latest articles",browse_articles:"Browse articles ↗",did_you_know:"DID YOU KNOW?",about_title:"Knowledge is a shared language.",about_text:"FurWikWorld is an independent encyclopedia about the furry fandom with an interface available in four languages. The community is multilingual and spans the world; this page does not attempt to list every language used. Our goal is to collect verifiable information, preserve context and reflect the community’s diversity.",explore:"Start exploring ↗",footer_note:"Open furry fandom encyclopedia · Project in development",back_top:"Back to top ↑"},
 es:{nav_home:"Inicio",nav_categories:"Categorías",nav_history:"Historia",nav_glossary:"Glosario",nav_about:"Acerca de",eyebrow:"ENCICLOPEDIA ABIERTA DEL FANDOM",hero_title:"El mundo furry.<br><em>Sin fronteras.</em>",hero_lead:"Explora la historia, la creatividad y las personas del furry fandom: desde los primeros pasos hasta conocimientos más profundos.",search_placeholder:"Buscar un artículo, término o tema…",search_button:"Buscar",try_search:"Prueba:",chip_creativity:"Creatividad",chip_community:"Comunidad",hero_footer:"CONOCIMIENTO QUE NOS UNE",stat_categories:"áreas temáticas",stat_languages:"idiomas de interfaz",stat_growth:"espacio para crecer",stats_note:"La enciclopedia crece junto con su comunidad.",discover:"DESCUBRIR",popular_title:"Por dónde empezar",all_categories:"Todas las categorías ↗",knowledge_map:"MAPA DEL CONOCIMIENTO",categories_title:"Explora los temas",categories_subtitle:"Diez áreas temáticas, desde los conceptos básicos hasta la cultura comunitaria.",gallery_title:"El fandom en imágenes",gallery_subtitle:"Fotografías de la comunidad e ilustraciones originales de FurWikWorld.",timeline_title:"Hitos históricos",timeline_subtitle:"Cronología orientativa basada en fuentes académicas y oficiales.",timeline_1976:"La aparición del fanzine Vootie suele señalarse como uno de los primeros hitos documentados de la escena de fans antropomórficos.",timeline_1980:"La obra de Steve Gallacci se menciona a menudo en relatos sobre los inicios del furry fandom y la cultura del cómic.",timeline_1989:"El evento suele describirse como la primera convención furry independiente; la historia temprana se basa en testimonios y crónicas conservadas.",timeline_1997:"Según la historia oficial de Anthrocon, el evento comenzó en Albany en 1997.",timeline_2006:"Anthrocon se trasladó a Pittsburgh en 2006, donde el evento siguió creciendo.",timeline_note:"Esta no es una historia completa ni afirma que el fandom tenga una única fecha exacta de fundación.",fresh_updates:"NOVEDADES",latest_title:"Artículos recientes",browse_articles:"Ver artículos ↗",did_you_know:"¿LO SABÍAS?",about_title:"El conocimiento es un lenguaje común.",about_text:"FurWikWorld es una enciclopedia independiente sobre el furry fandom. Su interfaz está disponible en cuatro idiomas. La comunidad furry es multilingüe y está presente en todo el mundo; no pretendemos enumerar aquí todos los idiomas que se hablan en ella.",explore:"Comenzar a explorar ↗",footer_note:"Enciclopedia abierta del furry fandom · Proyecto en desarrollo",back_top:"Volver arriba ↑"},
 de:{nav_home:"Startseite",nav_categories:"Kategorien",nav_history:"Geschichte",nav_glossary:"Glossar",nav_about:"Über das Projekt",eyebrow:"OFFENE FANDOM-ENZYKLOPÄDIE",hero_title:"Die Welt des Furry-Fandoms.<br><em>Ohne Grenzen.</em>",hero_lead:"Entdecke die Geschichte, Kreativität und Menschen des Furry-Fandoms – von den ersten Schritten bis zu vertieftem Wissen.",search_placeholder:"Artikel, Begriff oder Thema suchen…",search_button:"Suchen",try_search:"Probiere:",chip_creativity:"Kreativität",chip_community:"Gemeinschaft",hero_footer:"WISSEN, DAS UNS VERBINDET",stat_categories:"Themenbereiche",stat_languages:"Oberflächensprachen",stat_growth:"Raum zum Wachsen",stats_note:"Die Enzyklopädie wächst gemeinsam mit ihrer Community.",discover:"ENTDECKEN",popular_title:"Erste Schritte",all_categories:"Alle Kategorien ↗",knowledge_map:"WISSENSKARTE",categories_title:"Themen entdecken",categories_subtitle:"Zehn Themenbereiche – von den Grundlagen bis zur Community-Kultur.",gallery_title:"Das Fandom in Bildern",gallery_subtitle:"Fotos aus der Community und originale Illustrationen von FurWikWorld.",timeline_title:"Historische Meilensteine",timeline_subtitle:"Ein orientierender Zeitstrahl auf Grundlage akademischer und offizieller Quellen.",timeline_1976:"Das Fanzine Vootie gilt in Forschungsarbeiten häufig als einer der frühen dokumentierten Bezugspunkte der anthropomorphen Fanszene.",timeline_1980:"Die Arbeiten von Steve Gallacci werden oft in Darstellungen der frühen Furry-Szene und Comic-Kultur erwähnt.",timeline_1989:"Die Veranstaltung wird häufig als erste eigenständige Furry-Convention beschrieben; die frühe Geschichte stützt sich auf erhaltene Berichte und Fan-Chroniken.",timeline_1997:"Laut der offiziellen Geschichte von Anthrocon begann die Veranstaltung 1997 in Albany.",timeline_2006:"Anthrocon zog 2006 nach Pittsburgh um und entwickelte sich dort weiter.",timeline_note:"Dies ist keine vollständige Geschichte und legt kein einziges exaktes Gründungsdatum des Fandoms fest.",fresh_updates:"NEUE INHALTE",latest_title:"Neueste Artikel",browse_articles:"Zu den Artikeln ↗",did_you_know:"SCHON GEWUSST?",about_title:"Wissen ist eine gemeinsame Sprache.",about_text:"FurWikWorld ist eine unabhängige Enzyklopädie über das Furry-Fandom. Die Benutzeroberfläche ist in vier Sprachen verfügbar. Die Furry-Community ist mehrsprachig und weltweit vertreten; wir erheben hier keinen Anspruch darauf, alle verwendeten Sprachen aufzuzählen.",explore:"Jetzt entdecken ↗",footer_note:"Offene Furry-Fandom-Enzyklopädie · Projekt in Entwicklung",back_top:"Nach oben ↑"}

 };
 const favoriteKey="fww-favorite-articles";
 function getFavorites(){try{return JSON.parse(localStorage.getItem(favoriteKey)||"[]").filter(id=>D.articles.some(a=>a.id===id))}catch{return[]}}
 function setFavorites(ids){localStorage.setItem(favoriteKey,JSON.stringify([...new Set(ids)]));updateFavoriteCount()}
 function updateFavoriteCount(){const el=$("#favoriteCount");if(el)el.textContent=String(getFavorites().length)}
 function dailyArticle(){const items=D.articles.filter(a=>a.title&&a.summary);if(!items.length)return null;const day=Math.floor(Date.now()/86400000);return items[day%items.length]}
 function renderDiscovery(){
  const a=dailyArticle(),slot=$("#dailyArticleCard");
  if(slot)slot.innerHTML=a?'<div class="result-meta">'+esc(catName(a.cat).toUpperCase())+' · '+esc(a.date||"")+'</div><h3 class="discovery-article-title">'+esc(field(a.title))+'</h3><p class="discovery-article-summary">'+esc(field(a.summary))+'</p><a class="discovery-article-open" href="#article/'+encodeURIComponent(a.id)+'">Заглянуть в статью ↗</a>':'<p>Статьи скоро появятся.</p>';
  updateFavoriteCount();
 }
 function renderFavorites(){
  const ids=getFavorites(),items=ids.map(id=>D.articles.find(a=>a.id===id)).filter(Boolean);
  base("Мои закладки","Статьи, которые ты решил оставить рядом.",items.length?'<div class="results-grid">'+items.map(articleCard).join("")+'</div>':'<div class="favorites-empty">Пока здесь пусто. Открой любую статью и нажми «Сохранить в закладки» — она появится на этой полочке. <p><a class="text-link" href="#home">Вернуться к энциклопедии ↗</a></p></div>');
 }
 function initMascot(){
  if(document.getElementById("fww-mascot"))return;
  const widget=document.createElement("aside");widget.id="fww-mascot";widget.className="mascot-widget";widget.innerHTML='<div class="mascot-bubble"><button type="button" aria-label="Закрыть">×</button><strong>Привет! Я Плюш 🐾</strong><p>Потерялся среди статей? Могу подсказать, с чего начать. Загляни в случайную статью или сохрани интересное на потом.</p><a href="#discover-more">Покажи находки дня ↗</a></div><button class="mascot-toggle" type="button" aria-label="Открыть подсказку маскота" aria-expanded="false">🦊🐾</button>';
  document.body.appendChild(widget);
  const toggle=widget.querySelector(".mascot-toggle");
  toggle.addEventListener("click",()=>{const open=widget.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open))});
  widget.querySelector(".mascot-bubble button").addEventListener("click",()=>{widget.classList.remove("open");toggle.setAttribute("aria-expanded","false")});
  // A gentle, occasional greeting: once per browser tab session, never on every page load.
  try{if(!sessionStorage.getItem("fww-plush-greeted")&&Math.random()<0.45){sessionStorage.setItem("fww-plush-greeted","1");setTimeout(()=>{if(!widget.isConnected||!document.getElementById("home"))return;widget.classList.add("open");toggle.setAttribute("aria-expanded","true");setTimeout(()=>{if(widget.classList.contains("open")){widget.classList.remove("open");toggle.setAttribute("aria-expanded","false")}},7000)},9000)}}catch{}
 }
 function getCalendarSeason(){const month=new Date().getMonth();return month===11||month<=1?"winter":month>=2&&month<=4?"spring":month>=5&&month<=7?"summer":"autumn"}
 function renderSeasonalRibbon(){
  const hero=document.querySelector("#home");if(!hero)return;
  localStorage.removeItem("fw-season-theme");
  const season=getCalendarSeason();
  const copy={winter:{icon:"❄️",ru:"Зимние открытия",en:"Winter discoveries",es:"Descubrimientos de invierno",de:"Winterliche Entdeckungen"},spring:{icon:"🌸",ru:"Время новых открытий",en:"A season for new discoveries",es:"Tiempo de nuevos descubrimientos",de:"Zeit für neue Entdeckungen"},summer:{icon:"☀️",ru:"Лето творчества и приключений",en:"A summer of creativity and adventure",es:"Un verano de creatividad y aventuras",de:"Ein Sommer voller Kreativität und Abenteuer"},autumn:{icon:"🍂",ru:"Уютный сезон историй",en:"A cozy season for stories",es:"Una temporada acogedora de historias",de:"Eine gemütliche Zeit für Geschichten"}}[season];
  document.body.dataset.season=season;document.documentElement.dataset.season=season;
  const existing=document.querySelector(".seasonal-ribbon");
  if(!existing){const ribbon=document.createElement("div");ribbon.className="seasonal-ribbon";ribbon.setAttribute("aria-label","Seasonal theme");hero.insertAdjacentElement("afterend",ribbon)}
  const ribbon=document.querySelector(".seasonal-ribbon");ribbon.innerHTML='<span class="seasonal-icon" aria-hidden="true">'+copy.icon+'</span><span>'+esc(copy[lang]||copy.en)+'</span><span class="seasonal-sparkle" aria-hidden="true">✦</span>';
 }
 function renderHome(){
  const articles=Array.isArray(D.articles)?D.articles:[];
  const categories=Array.isArray(D.categories)?D.categories:[];
  const facts=Array.isArray(D.facts)?D.facts:[];
  if(facts.length)factIndex=Math.floor(Math.random()*facts.length);
  try{$("#popularGrid").innerHTML=articles.filter(a=>a.featured).slice(0,3).map((a,i)=>`<article class="feature-card" data-open="${esc(a.id)}"><span class="card-number">0${i+1} / FEATURED</span><span class="card-icon">${["✦","◇","♧"][i]}</span><h3>${esc(field(a.title))}</h3><p>${esc(field(a.summary))}</p><span class="card-arrow">↗</span></article>`).join("")}catch(e){console.error("FurWikWorld: featured section failed",e)}
  try{$("#categoryGrid").innerHTML=categories.map((c,i)=>{const count=c.id==="terms"?(D.terms||[]).length:articles.filter(a=>a.cat===c.id).length;return `<article class="category-card" data-category="${esc(c.id)}"><div class="cat-icon">${c.icon||"✦"}</div><h3>${esc(catName(c.id))}</h3><span>${count} ${t("материалов","items")} · 0${i+1}</span></article>`}).join("")}catch(e){console.error("FurWikWorld: category section failed",e);$("#categoryGrid").innerHTML='<div class="empty-state">Не удалось загрузить категории. Обновите страницу позже.</div>'}
  try{$("#latestList").innerHTML=[...articles].sort((a,b)=>(b.date||"").localeCompare(a.date||"")).slice(0,5).map((a,i)=>`<article class="latest-item" data-open="${esc(a.id)}"><span class="latest-num">0${i+1}</span><div><h3>${esc(field(a.title))}</h3><p>${esc(field(a.summary))}</p></div><span class="latest-tag">${esc(catName(a.cat))}</span><span class="latest-arrow">↗</span></article>`).join("")}catch(e){console.error("FurWikWorld: latest section failed",e)}
  const fact=$("#factText");if(fact)fact.textContent=facts.length?field(facts[factIndex%facts.length]):"";
  renderDiscovery();
  renderSeasonalRibbon();
 }
 function articleCard(a){return `<article class="result-card ${a.image?"has-image":""}" data-open="${esc(a.id)}">${a.image?`<img class="result-card-image" src="${esc(a.image)}" alt="${esc(field(a.imageAlt||{ru:"Иллюстрация к статье",en:"Article illustration"}))}" loading="lazy">`:""}<div class="result-card-copy"><div class="result-meta">${esc(catName(a.cat).toUpperCase())} · ${esc(a.date||"")}</div><h3>${esc(field(a.title))}</h3><p>${esc(field(a.summary))}</p></div></article>`}
 function base(title,intro,content){app.innerHTML=`<div class="view-wrap"><a class="back-link" href="#home">← ${t("На главную","Home")}</a><div class="eyebrow">FURWIKWORLD / ${t("ЭНЦИКЛОПЕДИЯ","ENCYCLOPEDIA")}</div><h1 class="view-title">${title}</h1><p class="view-intro">${intro}</p>${content}</div>`}
 function renderSearch(query=""){
  let q=query.trim().toLowerCase();let selected="all";
  const draw=()=>{let hits=D.articles.filter(a=>(selected==="all"||a.cat===selected)&&(!q||[field(a.title),field(a.summary),...(a.body?.[lang]||a.body?.ru||[]).map(x=>x[1])].join(" ").toLowerCase().includes(q)||[a.title.ru,a.title.en,a.summary.ru,a.summary.en].join(" ").toLowerCase().includes(q)));const termHits=selected==="all"?D.terms.filter(x=>!q||x.join(" ").toLowerCase().includes(q)):[];const articleHtml=hits.map(articleCard).join("");const termHtml=termHits.length?`<div class="search-terms"><h2>${t("Подходящие термины","Matching glossary terms")}</h2><div class="glossary-list">${termHits.map(x=>`<div class="term-card"><strong>${esc(x[0])}</strong><span class="translation">${esc(x[1])}</span><p>${esc(lang==="ru"?x[2]:x[3])}</p></div>`).join("")}</div></div>`:"";$("#searchResults").innerHTML=articleHtml+termHtml||( `<div class="empty-state">${t("Ничего не найдено. Попробуй изменить запрос или категорию.","No results. Try another query or category.")}</div>`);$("#resultCount").textContent=`${hits.length+termHits.length} ${t("результатов","results")}`};
  base(t("Поиск по энциклопедии","Search the encyclopedia"),t("Ищи по заголовкам, описаниям и тексту статей. Поиск учитывает русские и английские названия.","Search titles, descriptions and article text. Russian and English titles are indexed."),`<div class="view-toolbar"><input id="searchPageInput" type="search" value="${esc(query)}" placeholder="${t("Поисковый запрос…","Search query…")}"><select id="categoryFilter"><option value="all">${t("Все категории","All categories")}</option>${D.categories.map(c=>`<option value="${c.id}">${esc(t(c.ru,c.en))}</option>`).join("")}</select><span id="resultCount" class="result-meta"></span></div><div class="results-grid" id="searchResults"></div>`);
  $("#searchPageInput").addEventListener("input",e=>{q=e.target.value.toLowerCase();draw()});$("#categoryFilter").addEventListener("change",e=>{selected=e.target.value;draw()});draw();
 }
 function renderCategory(id){if(id==="terms"){renderGlossary();return}const c=D.categories.find(x=>x.id===id);if(!c){renderHome();return}const items=D.articles.filter(a=>a.cat===id);base(esc(t(c.ru,c.en)),esc(t(c.descRu,c.descEn)),`<div class="eyebrow">${items.length} ${t("СТАТЕЙ","ARTICLES")}</div><div class="results-grid" style="margin-top:18px">${items.length?items.map(articleCard).join(""):`<div class="empty-state">${t("Материалы этого раздела готовятся к публикации.","Articles for this section are being prepared.")}</div>`}</div>`)}
 function renderArticle(id){const a=D.articles.find(x=>x.id===id);if(!a){renderHome();return}recordArticleRead(a.id,a.cat);const blocks=a.body?.[lang]||a.body?.ru||[];const headings=blocks.filter(b=>b[0]==="h2");let n=0;const body=blocks.map(b=>{if(b[0]==="h2"){n++;return `<h2 id="part-${n}">${esc(b[1])}</h2>`}if(b[0]==="ul")return `<ul>${b.slice(1).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`;return `<p>${esc(b[1])}</p>`}).join("");const sources=(a.sources||[]).filter(s=>{try{return new URL(s.url).protocol==="https:"}catch{return false}}).map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a>`).join("");
  const isSaved=getFavorites().includes(a.id);base(esc(field(a.title)),esc(field(a.summary)),`<div class="result-meta">${esc(catName(a.cat).toUpperCase())} · ${a.date}</div><div class="article-tools"><button class="article-save ${isSaved?"is-saved":""}" type="button" data-favorite="${esc(a.id)}">${isSaved?"✓ В закладках":"＋ Сохранить в закладки"}</button></div>${a.image?`<figure class="article-figure"><img src="${esc(a.image)}" alt="${esc(field(a.imageAlt||{ru:"Иллюстрация к статье",en:"Article illustration"}))}"><figcaption>${esc(a.imageCredit||"")} · <a href="${esc(a.imageSource||"#")}" target="_blank" rel="noopener">${t("Источник изображения и лицензия","Image source and license")}</a></figcaption></figure>`:""}<div class="article-layout"><article class="article-body">${body}<div class="source-list"><strong>${t("Источники и дополнительное чтение","Sources & further reading")}</strong>${sources||`<p>${t("Источники пока не добавлены.","Sources not added yet.")}</p>`}<p>${t("Последняя редакционная проверка:","Last editorial review:")} ${a.reviewed||t("не указана","not specified")}</p><p>${t("Примечание: материал является обзорным; проверяйте первоисточники и дату их актуальности.","Note: this is an introductory overview; verify primary sources and their current status.")}</p></div></article><aside class="article-aside"><h3>${t("В ЭТОЙ СТАТЬЕ","IN THIS ARTICLE")}</h3>${headings.map((h,i)=>`<a href="#part-${i+1}">${esc(h[1])}</a>`).join("")}<h3 style="margin-top:28px">${t("СВЯЗАННЫЕ МАТЕРИАЛЫ","RELATED")}</h3>${D.articles.filter(x=>x.cat===a.cat&&x.id!==a.id).map(x=>`<a href="#article/${x.id}">${esc(field(x.title))} ↗</a>`).join("")||`<a href="#category/${a.cat}">${t("Открыть категорию","Open category")} ↗</a>`}</aside></div>`);
 }
 function renderGlossary(query=""){
  const visuals=[
   {titleRu:"Персонажи и виды",titleEn:"Characters & species",descRu:"Фурсоны, антро-формы, гибриды и визуальные референсы.",descEn:"Fursonas, anthro forms, hybrids and visual references.",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Illustrated_example_of_a_kemono_furry.png?width=900",alt:"Kemono character example",credit:"SODABYTES · CC0 1.0",source:"https://commons.wikimedia.org/wiki/File:Illustrated_example_of_a_kemono_furry.png"},
   {titleRu:"Дизайн и анатомия",titleEn:"Design & anatomy",descRu:"Силуэт, пропорции, отметины и построение персонажа.",descEn:"Silhouette, proportions, markings and character construction.",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Anthro_vixen_fullbody_front.svg?width=900",alt:"Anthropomorphic fox character reference",credit:"Yamavu · CC BY-SA 4.0",source:"https://commons.wikimedia.org/wiki/File:Anthro_vixen_fullbody_front.svg"},
   {titleRu:"Фурсьюты и крафт",titleEn:"Fursuits & craft",descRu:"Типы костюмов, детали конструкции и культура фурсьютинга.",descEn:"Suit types, construction details and fursuiting culture.",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Megaplex_2025_synth_fursuit.jpg?width=900",alt:"Colorful synth fursuit at Megaplex 2025",credit:"Yoshyoshyoshyosh · CC BY-SA 4.0",source:"https://commons.wikimedia.org/wiki/File:Megaplex_2025_synth_fursuit.jpg"},
   {titleRu:"Конвенты и творчество",titleEn:"Conventions & art",descRu:"Artist Alley, встречи, выставки и обмен работами.",descEn:"Artist Alley, meetups, showcases and art exchanges.",image:"https://commons.wikimedia.org/wiki/Special:FilePath/ArtistsAlleyAnthrocon2006GreenReaper.jpg?width=900",alt:"Artists Alley at Anthrocon",credit:"Laurence Parry · CC BY-SA",source:"https://commons.wikimedia.org/wiki/File:ArtistsAlleyAnthrocon2006GreenReaper.jpg"}
  ];
  const draw=q=>{
   const terms=D.terms.filter(x=>!q||x.join(" ").toLowerCase().includes(q.toLowerCase()));
   $("#glossaryList").innerHTML=terms.map(x=>`<div class="term-card"><strong>${esc(x[0])}</strong><span class="translation">${esc(x[1])}</span><p>${esc(lang==="ru"?x[2]:x[3])}</p></div>`).join("")||`<div class="empty-state">${t("Термины не найдены.","No terms found.")}</div>`;
   $("#glossaryCount").textContent=`${terms.length} / ${D.terms.length}`;
  };
  const visualHtml=visuals.map(v=>`<figure class="glossary-visual"><img src="${v.image}" alt="${esc(v.alt)}" loading="lazy"><figcaption><strong>${esc(t(v.titleRu,v.titleEn))}</strong><span>${esc(t(v.descRu,v.descEn))}</span><small>${esc(v.credit)} · <a href="${v.source}" target="_blank" rel="noopener noreferrer">${t("Источник изображения","Image source")} ↗</a></small></figcaption></figure>`).join("");
  base(t("Словарь furry fandom","Furry fandom glossary"),t("Расширенный справочник терминов на русском и английском языках: персонажи, искусство, костюмы, события и культура общения. Значения могут различаться в зависимости от сообщества.","An expanded Russian-English reference covering characters, art, costumes, events and community culture. Meanings may vary between communities."),`<div class="glossary-visual-grid">${visualHtml}</div><div class="view-toolbar"><input id="glossaryInput" type="search" value="${esc(query)}" placeholder="${t("Найти термин…","Find a term…")}"><span class="result-meta" id="glossaryCount"></span></div><div id="glossaryList" class="glossary-list"></div>`);
  draw(query);$("#glossaryInput").addEventListener("input",e=>draw(e.target.value));
}
 function restoreHome(){if(!app.querySelector("#home"))app.innerHTML=homeMarkup;renderHome();loadHomepageImages().then(decorateHomeImages)}
 function route(){
  const raw=location.hash.slice(1);
  if(!raw||raw==="home"){if(!app.querySelector("#home"))restoreHome();window.scrollTo(0,0);return}
  const slash=raw.indexOf("/");
  let type,arg;
  try{type=decodeURIComponent(slash<0?raw:raw.slice(0,slash));arg=slash<0?"":decodeURIComponent(raw.slice(slash+1))}
  catch{if(location.hash!=="#home")location.hash="#home";return}
  if(type.startsWith("part-")){document.getElementById(type)?.scrollIntoView({behavior:"smooth"});return}
  if(["categories","popular","gallery","timeline","about","discover-more"].includes(type)){
    if(!app.querySelector("#home"))restoreHome();
    document.getElementById(type)?.scrollIntoView({behavior:"smooth",block:"start"});
    return;
  }
  if(type==="category"&&arg)renderCategory(arg);
  else if(type==="article"&&arg)renderArticle(arg);
  else if(type==="search")renderSearch(arg);
  else if(type==="glossary")renderGlossary();
  else if(type==="favorites")renderFavorites();
  else {if(!app.querySelector("#home"))restoreHome();window.scrollTo(0,0);return}
  window.scrollTo(0,0);
 }
 async function loadApprovedArticles(){
  if(!window.supabase?.createClient)return;
  const client=window.supabase.createClient("https://jbxisyyarxdbchxpgkgk.supabase.co","sb_publishable_FZILnG92iL8xGRxgC91dng_8wl59I0E");
  const {data,error}=await client.from("fw_content_drafts").select("slug,category_id,title_ru,title_en,summary_ru,summary_en,body_ru,body_en,sources,reviewed_at,created_at,published_at").eq("status","approved").order("published_at",{ascending:false}).limit(300);
  if(error){console.warn("Approved article feed unavailable",error.message);return}
  const toBlocks=arr=>(Array.isArray(arr)?arr:[]).filter(b=>b&&["h2","p","ul"].includes(b.type)).map(b=>b.type==="ul"?["ul",...(Array.isArray(b.items)?b.items:[]).filter(x=>typeof x==="string").slice(0,30)]:[b.type,typeof b.text==="string"?b.text:""]);
  for(const row of data||[]){
    if(typeof row.slug!=="string"||!/^[a-z0-9]+(?:-[a-z0-9]+){1,9}$/.test(row.slug)||D.articles.some(a=>a.id===row.slug))continue;
    const categoryId=D.categories.some(c=>c.id===row.category_id)?row.category_id:"basics";
    D.articles.push({id:row.slug,cat:categoryId,date:(row.published_at||row.created_at||"").slice(0,10),title:{ru:row.title_ru,en:row.title_en},summary:{ru:row.summary_ru,en:row.summary_en},body:{ru:toBlocks(row.body_ru),en:toBlocks(row.body_en)},sources:(row.sources||[]).map(s=>({label:(s.title||s.publisher||"Source")+" — "+(s.publisher||"Reference"),url:s.url})),reviewed:row.reviewed_at?(row.reviewed_at.slice(0,10)):""});
  }
 }
 document.addEventListener("click",e=>{
  const random=e.target.closest("#randomArticle");
  if(random){
   e.preventDefault();
   const items=Array.isArray(D?.articles)?D.articles.filter(a=>a&&a.id&&a.title):[];
   if(!items.length){toast("Пока нет статей для случайного выбора.");return}
   const current=location.hash.startsWith("#article/")?decodeURIComponent(location.hash.slice(9)):"";
   const pool=items.filter(a=>a.id!==current);
   const choices=pool.length?pool:items;
   const chosen=choices[Math.floor(Math.random()*choices.length)];
   if(chosen.id===current)route();else location.hash="article/"+encodeURIComponent(chosen.id);
   return;
  }
  const favorite=e.target.closest("[data-favorite]");
  if(favorite){const id=favorite.dataset.favorite,ids=getFavorites(),saved=ids.includes(id);setFavorites(saved?ids.filter(x=>x!==id):[...ids,id]);favorite.classList.toggle("is-saved",!saved);favorite.textContent=saved?"＋ Сохранить в закладки":"✓ В закладках";return}
  const open=e.target.closest("[data-open]");
  if(open){location.hash="article/"+encodeURIComponent(open.dataset.open);return}
  const cat=e.target.closest("[data-category]");
  if(cat){location.hash="category/"+encodeURIComponent(cat.dataset.category);return}
  const sug=e.target.closest(".suggestion");
  if(sug){location.hash="search/"+encodeURIComponent(sug.dataset.query);return}
  const link=e.target.closest('a[href^="#"]');
  if(link){
    const target=link.getAttribute("href").slice(1);
    if(!target)return;
    e.preventDefault();
    if(location.hash==="#"+target)route();
    else location.hash=target;
    $(".desktop-nav")?.classList.remove("open");
  }
 });
 $("#searchForm").addEventListener("submit",e=>{e.preventDefault();location.hash="search/"+encodeURIComponent($("#heroSearchInput").value)});
 $("#langToggle").addEventListener("click",()=>setLang(({ru:"en",en:"es",es:"de",de:"ru"})[lang]||"ru"));$("#nextFact").addEventListener("click",()=>{const facts=Array.isArray(D.facts)?D.facts:[];if(facts.length>1){const current=factIndex;factIndex=Math.floor(Math.random()*(facts.length-1));if(factIndex>=current)factIndex++}else factIndex++;renderHome()});$("#menuToggle").addEventListener("click",()=>$(".desktop-nav").classList.toggle("open"));document.querySelectorAll(".desktop-nav a").forEach(a=>a.addEventListener("click",()=>$(".desktop-nav").classList.remove("open")));
 const heroArt=$(".hero-art");if(heroArt&&window.matchMedia("(pointer:fine)").matches){heroArt.addEventListener("pointermove",e=>{const r=heroArt.getBoundingClientRect();heroArt.style.setProperty("--mouse-x",((e.clientX-r.left)/r.width*100)+"%");heroArt.style.setProperty("--mouse-y",((e.clientY-r.top)/r.height*100)+"%")});heroArt.addEventListener("pointerleave",()=>{heroArt.style.setProperty("--mouse-x","50%");heroArt.style.setProperty("--mouse-y","50%")})}

 // Encyclopedia accounts and administrator-only homepage editor.
 const FWW_URL="https://jbxisyyarxdbchxpgkgk.supabase.co";
 const FWW_KEY="sb_publishable_FZILnG92iL8xGRxgC91dng_8wl59I0E";
 const fwwDb=window.supabase?.createClient?window.supabase.createClient(FWW_URL,FWW_KEY):null;
 async function recordArticleRead(articleId,categoryId){
  if(!fwwDb||!articleId)return;
  try{
   const {data:{user},error:authError}=await fwwDb.auth.getUser();
   if(authError||!user)return;
   const {error}=await fwwDb.from("fw_article_reads").upsert({user_id:user.id,article_id:articleId,category_id:categoryId||"basics"},{onConflict:"user_id,article_id",ignoreDuplicates:true});
   if(error)console.warn("Article progress was not saved",error.message);
  }catch(err){console.warn("Article progress unavailable",err)}
 }

 let fwwAdmin=false, fwwOverrides={}, fwwUser=null;
 function fwwEditorUi(){
  if(!fwwDb||document.getElementById("fww-account-open"))return;
  const headerActions=document.querySelector(".header-actions");
  const account=document.createElement("button");account.id="fww-account-open";account.type="button";account.className="fww-account-open";account.textContent="Войти / Регистрация";headerActions?.append(account);
  const launch=document.createElement("button");launch.id="fww-edit-launch";launch.type="button";launch.textContent="✎ Редактировать фото";
  const modal=document.createElement("div");modal.id="fww-edit-modal";modal.className="fww-edit-modal";modal.innerHTML='<div class="fww-edit-dialog" role="dialog" aria-modal="true" aria-labelledby="fww-edit-title"><button class="fww-edit-close" type="button" aria-label="Закрыть">×</button><div class="eyebrow">FURWIKWORLD / IMAGE EDITOR</div><h2 id="fww-edit-title">Изменить изображение</h2><p class="fww-edit-help">Выбери новое фото. Оно заменит изображение в выбранном блоке главной страницы.</p><label>Новое изображение<input id="fww-edit-file" type="file" accept="image/jpeg,image/png,image/webp,image/avif"></label><label>Описание изображения<input id="fww-edit-alt" type="text" maxlength="240" placeholder="Например: фурсьютеры на конвенте"></label><p id="fww-edit-status" role="status"></p><button id="fww-edit-save" class="primary" type="button">Загрузить и заменить</button></div></div>';
  document.body.appendChild(modal);
  const authModal=document.createElement("div");authModal.id="fww-account-modal";authModal.className="fww-edit-modal";authModal.innerHTML='<div class="fww-edit-dialog" role="dialog" aria-modal="true" aria-labelledby="fww-account-title"><button class="fww-edit-close" type="button" aria-label="Закрыть">×</button><div class="eyebrow">FURWIKWORLD / ACCOUNT</div><h2 id="fww-account-title">Твой аккаунт энциклопедии</h2><p class="fww-edit-help">Создай аккаунт или войди. Редактирование фотографий доступно только подтверждённым администраторам.</p><div class="fww-auth-tabs"><button type="button" data-auth-mode="signup" class="active">Регистрация</button><button type="button" data-auth-mode="signin">Вход</button></div><label>Электронная почта<input id="fww-auth-email" type="email" autocomplete="email" placeholder="you@example.com" maxlength="254" required></label><label>Пароль<input id="fww-auth-password" type="password" autocomplete="new-password" minlength="8" placeholder="Не менее 8 символов" required></label><p id="fww-auth-status" role="status" aria-live="polite"></p><button id="fww-auth-submit" class="primary" type="button">Создать аккаунт</button><button id="fww-auth-magic" class="fww-auth-secondary" type="button">Получить ссылку для входа на почту</button><button id="fww-auth-signout" class="fww-auth-secondary" type="button" hidden>Выйти из аккаунта</button></div></div>';
  document.body.appendChild(authModal);
  const authStatus=authModal.querySelector("#fww-auth-status"),authEmail=authModal.querySelector("#fww-auth-email"),authPassword=authModal.querySelector("#fww-auth-password"),authSubmit=authModal.querySelector("#fww-auth-submit"),magic=authModal.querySelector("#fww-auth-magic"),signout=authModal.querySelector("#fww-auth-signout");
  let authMode="signup",checking=false;
  const setAuthMode=mode=>{authMode=mode;authModal.querySelectorAll("[data-auth-mode]").forEach(b=>b.classList.toggle("active",b.dataset.authMode===mode));authSubmit.textContent=mode==="signup"?"Создать аккаунт":"Войти";authPassword.autocomplete=mode==="signup"?"new-password":"current-password";authStatus.textContent="";};
  authModal.querySelectorAll("[data-auth-mode]").forEach(b=>b.onclick=()=>setAuthMode(b.dataset.authMode));
  authModal.querySelector(".fww-edit-close").onclick=()=>authModal.classList.remove("open");
  authModal.addEventListener("click",e=>{if(e.target===authModal)authModal.classList.remove("open")});
  modal.querySelector(".fww-edit-close").onclick=()=>modal.classList.remove("open");
  function updateAccountUi(){
   account.textContent=fwwUser?(fwwUser.email||"Мой аккаунт"):"Войти / Регистрация";
   signout.hidden=!fwwUser;
   authEmail.value=fwwUser?.email||"";
   authEmail.disabled=!!fwwUser;authPassword.hidden=!!fwwUser;
   authModal.querySelector('label:has(#fww-auth-password)').hidden=!!fwwUser;
   authSubmit.hidden=!!fwwUser;magic.hidden=!!fwwUser;
   if(fwwUser)authStatus.textContent=fwwAdmin?"Вход выполнен. Права администратора подтверждены. 🐾":"Ты вошёл. Аккаунт не имеет прав редактирования.";
  }
  async function verifyAdmin(){
   if(checking)return;checking=true;
   try{
    const {data,error}=await fwwDb.auth.getUser();
    const user=data?.user||null;fwwUser=user;
    if(!user){fwwAdmin=false;launch.remove();document.body.classList.remove("fww-editing");updateAccountUi();return false;}
    let allowed=false;
    if(user.email_confirmed_at){
     const {data:role,error:roleError}=await fwwDb.from("fw_admins").select("user_id").eq("user_id",user.id).maybeSingle();
     allowed=!roleError&&!!role;
    }
    fwwAdmin=allowed;
    if(allowed){
     if(!launch.isConnected)document.body.appendChild(launch);
     decorateHomeImages();
    }else{
     launch.remove();document.body.classList.remove("fww-editing");
    }
    updateAccountUi();return allowed;
   }catch(err){console.warn("FurWikWorld account check failed",err);fwwAdmin=false;launch.remove();document.body.classList.remove("fww-editing");updateAccountUi();return false}
   finally{checking=false}
  }
  authSubmit.onclick=async()=>{
   const email=authEmail.value.trim().toLowerCase(),password=authPassword.value;
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){authStatus.textContent="Введи корректный адрес электронной почты.";return}
   if(password.length<8){authStatus.textContent="Пароль должен содержать не менее 8 символов.";return}
   authSubmit.disabled=true;authStatus.textContent=authMode==="signup"?"Создаём аккаунт…":"Выполняем вход…";
   try{
    if(authMode==="signup"){
     const {data,error}=await fwwDb.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});
     if(error)throw error;
     if(data.session){await verifyAdmin();authModal.classList.remove("open");authStatus.textContent="Аккаунт создан. Добро пожаловать!";}
     else{authStatus.textContent="Почти готово! Проверь почту и перейди по ссылке подтверждения, затем вернись сюда и войди.";}
    }else{
     const {error}=await fwwDb.auth.signInWithPassword({email,password});if(error)throw error;
     await verifyAdmin();authModal.classList.remove("open");
    }
   }catch(err){authStatus.textContent=err.message||"Не удалось выполнить действие."}
   finally{authSubmit.disabled=false}
  };
  magic.onclick=async()=>{
   const email=authEmail.value.trim().toLowerCase();
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){authStatus.textContent="Введи корректный адрес электронной почты.";return}
   magic.disabled=true;authStatus.textContent="Отправляем ссылку…";
   try{const {error}=await fwwDb.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:location.origin+location.pathname}});if(error)throw error;authStatus.textContent="Если аккаунт существует, ссылка для входа отправлена. Открой письмо в этом браузере."}
   catch(err){authStatus.textContent=err.message||"Не удалось отправить письмо."}
   finally{magic.disabled=false}
  };
  signout.onclick=async()=>{const {error}=await fwwDb.auth.signOut();if(error){authStatus.textContent=error.message;return}fwwUser=null;fwwAdmin=false;launch.remove();document.body.classList.remove("fww-editing");updateAccountUi();authModal.classList.remove("open")};
  account.onclick=()=>{authModal.classList.add("open");if(fwwUser)updateAccountUi();else{setAuthMode("signup");authEmail.disabled=false;authPassword.hidden=false;authModal.querySelector('label:has(#fww-auth-password)').hidden=false;authSubmit.hidden=false;magic.hidden=false;}};
  fwwDb.auth.onAuthStateChange((event)=>{if(event==="SIGNED_IN"||event==="TOKEN_REFRESHED")setTimeout(verifyAdmin,0);if(event==="SIGNED_OUT"){fwwUser=null;fwwAdmin=false;launch.remove();document.body.classList.remove("fww-editing");updateAccountUi()}});
  launch.onclick=()=>{if(!fwwAdmin)return;document.body.classList.toggle("fww-editing");launch.textContent=document.body.classList.contains("fww-editing")?"✓ Режим редактирования включён":"✎ Редактировать фото"};
  modal.addEventListener("click",e=>{if(e.target===modal)modal.classList.remove("open")});
  document.addEventListener("click",e=>{
   const edit=e.target.closest("[data-home-edit]");if(!edit||!fwwAdmin)return;
   const img=document.querySelector('[data-home-image="'+edit.dataset.homeEdit+'"]');if(!img)return;
   modal.dataset.slot=edit.dataset.homeEdit;$("#fww-edit-alt").value=img.alt||"";$("#fww-edit-file").value="";$("#fww-edit-status").textContent="";modal.classList.add("open");
  });
  $("#fww-edit-save").onclick=async()=>{
   if(!fwwAdmin){$("#fww-edit-status").textContent="Нет прав администратора.";return}
   const slot=modal.dataset.slot,file=$("#fww-edit-file").files[0],alt=$("#fww-edit-alt").value.trim();
   if(!file||!slot){$("#fww-edit-status").textContent="Сначала выбери изображение.";return}
   if(!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type)||file.size>15*1024*1024){$("#fww-edit-status").textContent="Нужен JPG, PNG, WebP или AVIF до 15 МБ.";return}
   const save=$("#fww-edit-save");save.disabled=true;$("#fww-edit-status").textContent="Загружаю…";
   try{
    const ext=({"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/avif":"avif"})[file.type];
    const path="homepage/"+slot+"/"+crypto.randomUUID()+"."+ext;
    const {error:upErr}=await fwwDb.storage.from("furwikworld-images").upload(path,file,{contentType:file.type,upsert:false});if(upErr)throw upErr;
    const imageUrl=fwwDb.storage.from("furwikworld-images").getPublicUrl(path).data.publicUrl;
    const {data:userData}=await fwwDb.auth.getUser();
    const {error:dbErr}=await fwwDb.from("fw_homepage_media").upsert({slot_key:slot,image_url:imageUrl,alt_text:alt,updated_by:userData.user.id},{onConflict:"slot_key"});
    if(dbErr){await fwwDb.storage.from("furwikworld-images").remove([path]);throw dbErr}
    const img=document.querySelector('[data-home-image="'+slot+'"]');if(img){img.src=imageUrl;img.alt=alt;if(slot==="hero-main")img.closest(".hero-art")?.classList.add("has-hero-image")}
    $("#fww-edit-status").textContent="Готово! Изображение на главной странице заменено.";setTimeout(()=>modal.classList.remove("open"),900);
   }catch(err){$("#fww-edit-status").textContent="Ошибка: "+(err.message||"не удалось сохранить")}
   finally{save.disabled=false}
  };
  verifyAdmin();
 }
 function decorateHomeImages(){
  if(!fwwAdmin||!document.getElementById("home"))return;
  document.querySelectorAll("[data-home-image]").forEach(img=>{
   const slot=img.dataset.homeImage,container=img.closest("figure")||img.closest(".hero-art");if(!container||container.querySelector("[data-home-edit]"))return;
   const b=document.createElement("button");b.type="button";b.className="fww-image-edit";b.dataset.homeEdit=slot;b.textContent=slot==="hero-main"?"✎ Изменить главную картинку":"✎ Изменить это фото";container.appendChild(b);
  });
 }
 async function loadHomepageImages(){
  if(!fwwDb)return;
  const {data,error}=await fwwDb.from("fw_homepage_media").select("slot_key,image_url,alt_text");
  if(error){console.warn("Homepage image overrides unavailable",error.message);return}
  fwwOverrides=Object.fromEntries((data||[]).map(x=>[x.slot_key,x]));
  Object.entries(fwwOverrides).forEach(([slot,row])=>{const img=document.querySelector('[data-home-image="'+slot+'"]');if(img){img.src=row.image_url;if(row.alt_text)img.alt=row.alt_text;if(slot==="hero-main")img.closest(".hero-art")?.classList.add("has-hero-image")}});
 }
 initMascot();
 fwwEditorUi();
 loadHomepageImages().then(decorateHomeImages);

 window.addEventListener("hashchange",route);document.documentElement.lang=lang;$("#langToggle").textContent=({ru:"EN",en:"ES",es:"DE",de:"RU"})[lang];renderHome();route();loadApprovedArticles().then(()=>{const current=location.hash.slice(1);if(!current||current==="home")renderHome();else if(current.startsWith("category/"))route()});
})();