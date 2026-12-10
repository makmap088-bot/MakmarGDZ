// Клиент ИИ-решателя. Работает только онлайн (Netlify) и только после входа в аккаунт.
(function(){
var X=window.MGX; if(!X) return; var $=X.$, img=null, last=null, hinted=false;
function url(){var b=X.base();return b?b.replace(/auth$/,'ai'):''}
function post(body){
  if(!url()) return Promise.reject('ИИ работает только на онлайн-версии сайта (Netlify).');
  var p=X.profile(); if(!p) return Promise.reject('Войди в аккаунт, чтобы пользоваться ИИ.');
  var tok=(X.token&&X.token())||'';
  if(!tok) return Promise.reject('Войди снова (нужна онлайн-сессия).');
  body.name=p.name; body.token=tok;
  return fetch(url(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){
    return r.json().catch(function(){return{error:'Сервер ответил не так (HTTP '+r.status+')'}}).then(function(j){ if(!r.ok||!j.text) throw (j.error||('Ошибка '+r.status)); return j });
  });
}
function html(t){return X.esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}
function show(el,j,extra){el.innerHTML='<div class="result"><div class="ans-box">'+html(j.text)+'</div><p class="tiny">🤖 Ответ ИИ, перепроверь важное. Осталось запросов сегодня: '+j.left+'</p>'+(extra||'')+'</div>'}
function fail(el,e){if(/не настроен/i.test(String(e)))e='ИИ пока недоступен.';el.innerHTML='<div class="result"><div class="ans-box warn">⚠️ '+X.esc(typeof e==='string'?e:'Не удалось связаться с сервером')+'</div></div>'}
function plain(a){return String(a).replace(/(\d)\{(\d+)\|(\d+)\}/g,'$1 $2/$3').replace(/\{(\d+)\|(\d+)\}/g,'$1/$2')}

// фото задания: уменьшаем до 1280 px, чтобы запрос был лёгким
window.aiPhoto=function(inp){
  var f=inp.files&&inp.files[0]; img=null; $('g-imgst').textContent=''; if(!f) return;
  var im=new Image(); im.onload=function(){
    var k=Math.min(1,1280/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*k); c.height=Math.round(im.height*k);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    img={type:'image/jpeg',data:c.toDataURL('image/jpeg',0.8).split(',')[1]}; $('g-imgst').textContent='📷 Фото добавлено';
  }; im.onerror=function(){X.toast('Не удалось открыть фото')}; im.src=URL.createObjectURL(f);
};
window.aiSolve=function(){
  var o=$('ai-out'), s=$('g-subj').value, cls=$('g-cls').value, num=$('g-num').value.trim(), task=$('g-task').value.trim();
  if(!task&&!img&&!num){X.toast('Впиши условие или добавь фото');return}
  var M=X.m6(), ref=(M&&M.a&&/матем/i.test(s)&&cls==='6'&&M.a[num])?plain(M.a[num]):'';
  last={subject:s,cls:cls,author:$('g-auth').value.trim(),num:num,task:task,ref:ref};
  o.innerHTML='<div class="result">⏳ ИИ решает…</div>';
  var b=Object.assign({mode:'gdz',image:img},last);
  post(b).then(function(j){show(o,j,'<button class="btn" onclick="aiSimilar()">🔁 Похожее задание для закрепления</button>')}).catch(function(e){fail(o,e)});
};
window.aiSimilar=function(){
  var o=$('ai-out'); if(!last) return; o.innerHTML='<div class="result">⏳ Придумываю похожие…</div>';
  post(Object.assign({mode:'similar',image:img},last)).then(function(j){show(o,j)}).catch(function(e){fail(o,e)});
};

// остальные функции меню: берём введённые поля и отдаём ИИ
window.MGAI={tool:function(fn){
  if(fn==='iso') return false;
  var b=$('tool-body'), lines=[]; if(!b||!b.querySelector('.field')) return false;
  if(!url()||!X.profile()||!X.pass()){ if(!hinted){hinted=true;X.toast('Войди в онлайн-аккаунт, и здесь ответит ИИ')} return false }
  b.querySelectorAll('.field').forEach(function(f){var l=f.querySelector('label'),i=f.querySelector('input,select,textarea'); if(i&&i.value.trim()) lines.push((l?l.textContent:'Поле')+': '+i.value.trim())});
  if(!lines.length){X.toast('Заполни поля');return true}
  var o=$('tool-out'); o.innerHTML='<div class="result">⏳ ИИ работает…</div>';
  post({mode:'tool',title:$('tool-title').textContent,input:lines.join('\n')}).then(function(j){show(o,j)}).catch(function(e){fail(o,e)});
  return true;
}};
})();
