// Каталог учебников (BETA). Только названия и авторы; ответы лежат в data-*.js (только если есть).
// Строка: классы|предмет (как в поиске)|название|авторы|тип|ключ данных
//   тип: data = ответы в базе, ai = через ИИ-решатель, link = только ссылки поиска
(function(){
var X=window.MGX; if(!X) return; var $=X.$, esc=X.esc, g='6', sub='';
var L=['5|Математика|Математика 5|Виленкин, Жохов и др.|link','6|Математика|Математика 6|Виленкин, Жохов и др.|data|MATH6',
'5,6,7,8,9|Русский язык|Русский язык|Ладыженская, Баранов, Тростенцова и др. (8–9: Бархударов и др.)|ai','6|Русский язык|Русский язык 6 (скелет данных)|Баранов, Ладыженская, Тростенцова|data|RUS6',
'5,6,7,8,9|Английский язык|Spotlight|Ваулина, Дули, Подоляко, Эванс|link','5,6|География|География 5–6 «Полярная звезда»|Алексеев, Николина и др.|data|GEO56','5,6|Биология|Биология 5–6|Пасечник и др.|data|BIO56',
'5|История|История Древнего мира|Вигасин, Годер, Свенцицкая|link','6|История|История России|Арсентьев, Данилов и др.|link',
'7,8,9|Алгебра|Алгебра|Макарычев, Миндюк и др.|link','7,8,9|Геометрия|Геометрия 7–9|Атанасян, Бутузов и др.|link','7,8,9|Физика|Физика|Перышкин (Дрофа / Просвещение)|link','8,9|Химия|Химия|Габриелян (Дрофа / Просвещение)|link']
.map(function(r){var p=r.split('|');return{g:p[0].split(','),s:p[1],t:p[2],a:p[3],k:p[4],d:p[5]}});
function open(b){ if(b.k==='data'&&window[b.d]){ if(b.d==='MATH6'&&window.openM6)window.openM6(); else window.openLocalBook(b.d); return }
  $('g-subj').value=b.s; $('g-cls').value=g; $('g-auth').value=b.a.split(',')[0].split('(')[0].trim(); window.go('gdz-search'); }
function chip(p,txt,on,fn){var c=document.createElement('button');c.type='button';c.className='chip'+(on?' on':'');c.textContent=txt;c.style.cssText='margin:3px';c.onclick=fn;p.appendChild(c)}
function draw(){
  var gs=$('lib-g'),ss=$('lib-s'),o=$('lib-o'); gs.innerHTML='';ss.innerHTML='';o.innerHTML='';
  ['5','6','7','8','9'].forEach(function(x){chip(gs,x,x===g,function(){g=x;sub='';draw()})});
  var subs=[];L.forEach(function(b){if(b.g.indexOf(g)>-1&&subs.indexOf(b.s)<0)subs.push(b.s)});
  chip(ss,'Все',!sub,function(){sub='';draw()}); subs.forEach(function(s){chip(ss,s,s===sub,function(){sub=s;draw()})});
  L.filter(function(b){return b.g.indexOf(g)>-1&&(!sub||b.s===sub)}).forEach(function(b){
    var D=b.k==='data'&&window[b.d], n=D?Object.keys(D.a||{}).length:0, st=D&&D.s?Object.keys(D.s).length:0;
    var info=D?(n?'<span>📗 Ответы в базе</span>: '+n+(st?' · <span>решений</span>: '+st:''):'<span>🧩 Скелет: ответов пока нет</span>'):b.k==='ai'?'<span>🤖 ИИ-решатель</span>':'<span>🔎 Только поиск</span>';
    var d=document.createElement('div');d.className='card';d.style.cssText='margin:8px 0;padding:12px';
    d.innerHTML='<b>'+esc(b.t)+'</b><div class="muted" style="font-size:.85rem">'+esc(b.a)+'</div><div style="font-size:.82rem;margin:6px 0">'+info+'</div>';
    var bt=document.createElement('button');bt.className='btn sm primary';bt.innerHTML=D?'<span>Открыть</span>':b.k==='ai'?'<span>Решить</span>':'<span>Найти решение</span>';bt.onclick=function(){open(b)};d.appendChild(bt);o.appendChild(d)});
  if(!o.children.length)o.innerHTML='<p class="muted">—</p>';
  window.I18N&&I18N.refresh();
}
window.openLib=function(){
  var s=$('s-lib'); if(!s){s=document.createElement('div');s.id='s-lib';s.className='screen';document.querySelector('.app').appendChild(s);
    s.innerHTML='<div style="text-align:center;margin-bottom:8px"><span class="soon">BETA</span></div><div class="card"><h2>📚 Каталог учебников</h2><p class="muted" style="margin-bottom:8px">Класс</p><div id="lib-g"></div><p class="muted" style="margin:8px 0 0">Предмет</p><div id="lib-s"></div></div><div id="lib-o"></div><p class="tiny" style="margin:10px 0">Каталог содержит только названия и авторов. Ответы взяты из разделов «Ответы» самих учебников; права на учебники принадлежат правообладателям.</p><button class="btn ghost" onclick="go(\'gdz\')">← В ГДЗ</button>'}
  draw(); window.go('lib'); };
})();
