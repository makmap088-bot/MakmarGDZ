// Регистрация в 3 шага + экран настроек. Основная функция register() остаётся прежней: используются те же поля r-*.
(function(){
var $=function(i){return document.getElementById(i)},I=window.I18N,R={role:'Ученик',subj:[],goal:'Улучшить оценки'},step=1;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}
var st=document.createElement('style');st.textContent='.ob-c{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 12px}.ob-c button{padding:7px 12px;border-radius:99px;border:1px solid var(--border,#ddd);background:var(--card2,#f3f3f8);color:var(--text,#111);font:600 .82rem inherit;font-family:inherit;cursor:pointer}.ob-c button.on{background:var(--accent,#6c5ce7);color:#fff;border-color:var(--accent,#6c5ce7)}.ob-h{font-size:.8rem;margin:4px 0 8px;opacity:.75}.ob-m{font-size:.78rem;min-height:1.1em;margin-top:4px}.ob-bar{height:5px;border-radius:9px;background:var(--border,#ddd);overflow:hidden;margin-top:6px}.ob-bar i{display:block;height:100%;width:0;transition:width .2s}.ob-eye{position:absolute;right:8px;top:30px;background:none;border:0;font-size:1.1rem;cursor:pointer}.no-motion *{animation:none!important;transition:none!important}';document.head.appendChild(st);
function chips(id,list,get,tap){var el=$(id);el.innerHTML='';list.forEach(function(x){var b=document.createElement('button');b.type='button';b.textContent=x;b.className=get(x)?'on':'';b.onclick=function(){tap(x);chips(id,list,get,tap)};el.appendChild(b)});I.refresh()}
var ROLES=['Ученик','Студент','Учитель','Родитель'],SUBJ=['Математика','Русский язык','Английский','Физика','Химия','Биология','История','Информатика','География','Литература'],GOALS=['Улучшить оценки','Подготовиться к экзаменам','Делать ДЗ быстрее','Просто интересно'];
function langSel(id,fn){return'<select id="'+id+'">'+I.order.map(function(l){return'<option value="'+l+'">'+I.langs[l]+'</option>'}).join('')+'</select>'}
function build(){var card=document.querySelector('#s-reg .card');
 card.innerHTML='<h2>📝 Регистрация</h2><p class="ob-h" id="ob-st"></p>'+
 '<div id="ob-1"><div class="field"><label>Ник *</label><input id="r-name" placeholder="CoolStudent" maxlength="20" autocomplete="username"><div class="ob-m" id="ob-nm"></div></div>'+
 '<div class="field" style="position:relative"><label>Пароль *</label><input id="r-pass" type="password" placeholder="минимум 4 символа" autocomplete="new-password"><button type="button" class="ob-eye" id="ob-eye" aria-label="👁">👁</button><div class="ob-bar"><i id="ob-bar"></i></div><div class="ob-m" id="ob-pm"></div></div>'+
 '<div class="field"><label>Повтори пароль *</label><input id="r-pass2" type="password" placeholder="ещё раз" autocomplete="new-password"><div class="ob-m" id="ob-p2"></div></div></div>'+
 '<div id="ob-2" hidden><label class="ob-h">Кто ты?</label><div class="ob-c" id="ob-role"></div><div class="field"><label>Класс</label><select id="r-class"><option value=""></option>'+[1,2,3,4,5,6,7,8,9,10,11].map(function(n){return'<option>'+n+'</option>'}).join('')+'</select></div><label class="ob-h">Предметы (выбери свои)</label><div class="ob-c" id="ob-subj"></div><label class="ob-h">Твоя цель</label><div class="ob-c" id="ob-goal"></div></div>'+
 '<div id="ob-3" hidden><div class="field"><label>Язык</label>'+langSel('ob-lang')+'</div><div class="field"><label>Тема</label><select id="ob-theme"><option value="">Авто</option><option value="light">Светлая</option><option value="dark">Тёмная</option></select></div><div class="field"><label>Размер текста</label><select id="ob-size"><option value="90">Мелкий</option><option value="100">Обычный</option><option value="115">Крупный</option></select></div><div class="field"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="ob-cons" style="width:auto;margin-top:3px"><span>Я прочитал(а) Политику конфиденциальности и согласен(на) на обработку данных</span></label> <a href="privacy.html" target="_blank" rel="noopener">Политика конфиденциальности</a><div class="ob-m" id="ob-cm"></div></div><div class="field"><label>Капча: <b id="captcha-q">?</b></label><input id="r-captcha" placeholder="ответ числом" inputmode="numeric" autocomplete="off"></div></div>'+
 '<button class="btn primary" id="ob-next">Далее</button><button class="btn ghost" id="ob-back">Назад</button>';
 $('ob-eye').onclick=function(){var p=$('r-pass'),t=p.type==='password';p.type=t?'text':'password';$('r-pass2').type=p.type};
 $('r-name').oninput=nick;$('r-pass').oninput=function(){pw();same()};$('r-pass2').oninput=same;
 $('ob-lang').value=I.get();$('ob-lang').onchange=function(){I.set(this.value);show()};
 $('ob-theme').value=ls('mgdz_theme')||'';$('ob-theme').onchange=function(){Prefs.theme(this.value)};
 $('ob-size').value=ls('mgdz_size')||'100';$('ob-size').onchange=function(){Prefs.size(this.value)};
 $('ob-next').onclick=next;$('ob-back').onclick=back;
 chips('ob-role',ROLES,function(x){return R.role===x},function(x){R.role=x});
 chips('ob-subj',SUBJ,function(x){return R.subj.indexOf(x)>-1},function(x){var i=R.subj.indexOf(x);i>-1?R.subj.splice(i,1):R.subj.push(x)});
 chips('ob-goal',GOALS,function(x){return R.goal===x},function(x){R.goal=x})}
function T(s){return I.tr(s)}
function nick(){var v=$('r-name').value.trim(),ok=/^[a-zA-Zа-яА-ЯёЁіїєґІЇЄҐ0-9_\-]{2,}$/.test(v);$('ob-nm').textContent=v?(ok?'✓':'Ник: от 2 символов, буквы, цифры, _ -'):'';$('ob-nm').style.color=ok?'var(--green,#0a7)':'var(--red,#d33)';I.refresh();return ok}
function pw(){var p=$('r-pass').value,s=(p.length>=8)+(/[a-zа-я]/.test(p)&&/[A-ZА-Я]/.test(p))+(/\d/.test(p))+(/[^\w]/.test(p));var lv=p.length<4?0:s>=3?3:s>=1?2:1,c=['','#e17055','#f39c12','#00b894'][lv];
 $('ob-bar').style.width=(lv*33.4)+'%';$('ob-bar').style.background=c;$('ob-pm').textContent=lv?['','Слабый пароль','Средний пароль','Надёжный пароль'][lv]:'';I.refresh()}
function same(){var a=$('r-pass').value,b=$('r-pass2').value;$('ob-p2').textContent=b?(a===b?'Пароли совпадают ✓':'Пароли не совпадают'):'';$('ob-p2').style.color=a===b?'var(--green,#0a7)':'var(--red,#d33)';I.refresh();return a===b}
function show(){[1,2,3].forEach(function(i){$('ob-'+i).hidden=i!==step});$('ob-st').textContent='Шаг '+step+' из 3: '+['аккаунт','о тебе','настройка'][step-1];
 $('ob-st').textContent=T('Шаг '+step+' из 3: '+['аккаунт','о тебе','настройка'][step-1]);$('ob-next').textContent=T(step===3?'Создать аккаунт':'Далее');I.refresh();$('ob-st').textContent=T('Шаг '+step+' из 3: '+['аккаунт','о тебе','настройка'][step-1])}
function next(){ if(step===1){ if(!nick()){window.toast&&0;return} if($('r-pass').value.length<8){$('ob-pm').textContent=T('Пароль минимум 8 символов');return} if(!same()||!$('r-pass2').value)return }
 if(step<3){step++;show();return}
 if(!$('ob-cons').checked){$('ob-cm').textContent=T('Нужно согласие с Политикой конфиденциальности');$('ob-cm').style.color='var(--red,#d33)';I.refresh();return}
 window.REGX={pending:$('r-name').value.trim().toLowerCase(),role:R.role,subj:R.subj.join(', ')||'—',goal:R.goal};window.register()}
function back(){if(step>1){step--;show()}else window.go('start')}
/* onboarding openReg override disabled — using Telegram sheet */

// ---- настройки ----
var Prefs={theme:function(v){var h=document.documentElement;v?(h.setAttribute('data-theme',v),ls('mgdz_theme',v)):(h.removeAttribute('data-theme'),ls('mgdz_theme',null))},
 size:function(v){document.documentElement.style.fontSize=v+'%';ls('mgdz_size',v)},motion:function(on){document.documentElement.classList.toggle('no-motion',on);ls('mgdz_motion',on?'1':null)}};
window.Prefs=Prefs;Prefs.size(ls('mgdz_size')||'100');Prefs.motion(ls('mgdz_motion')==='1');
function settings(){var s=$('s-settings');if(!s){s=document.createElement('div');s.id='s-settings';s.className='screen';document.querySelector('.app').appendChild(s)}
 var who=''; try{var p=JSON.parse(ls('mgdz_profile')||'null');who=p?p.name:'Гость'}catch(e){who='Гость'}
 s.innerHTML='<div class="card"><h2>⚙️ Настройки</h2><p class="ob-h">Аккаунт: <b>'+who.replace(/[<>&]/g,'')+'</b></p><div class="field"><label>Язык</label>'+langSel('st-lang')+'</div><div class="field"><label>Тема</label><select id="st-theme"><option value="">Авто</option><option value="light">Светлая</option><option value="dark">Тёмная</option></select></div><div class="field"><label>Размер текста</label><select id="st-size"><option value="90">Мелкий</option><option value="100">Обычный</option><option value="115">Крупный</option></select></div>'+
 '<div class="field"><label><input type="checkbox" id="st-mo" style="width:auto"> Без анимаций</label></div><button class="btn" id="st-out">Выйти из аккаунта</button><p class="ob-h"><a href="privacy.html" target="_blank" rel="noopener">Политика конфиденциальности</a></p><button class="btn danger" id="st-clr">Очистить данные на устройстве</button><button class="btn ghost" onclick="go(\'menu\')">Назад</button></div>';
 $('st-lang').value=I.get();$('st-lang').onchange=function(){I.set(this.value)};$('st-theme').value=ls('mgdz_theme')||'';$('st-theme').onchange=function(){Prefs.theme(this.value)};
 $('st-size').value=ls('mgdz_size')||'100';$('st-size').onchange=function(){Prefs.size(this.value)};$('st-mo').checked=ls('mgdz_motion')==='1';$('st-mo').onchange=function(){Prefs.motion(this.checked)};
 $('st-out').onclick=function(){window.logout()};$('st-clr').onclick=function(){if(confirm(T('Удалить все данные на этом устройстве?'))){try{Object.keys(localStorage).filter(function(k){return k.indexOf('mgdz_')===0&&k!=='mgdz_lang'}).forEach(function(k){localStorage.removeItem(k)})}catch(e){}location.reload()}}}
var g=window.go;window.go=function(id){if(id==='settings')settings();return g.apply(this,arguments)};
})();
