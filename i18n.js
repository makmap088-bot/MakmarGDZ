// Мультиязычность: ключ = исходная русская строка. Что не переведено, остаётся по-русски.
// Новый язык: добавь код в LANGS и колонку в D (порядок: ru|en|uk|...).
(function(){
var LANGS={ru:'Русский',en:'English',uk:'Українська'}, ORDER=['ru','en','uk'];
var D=[
'👋 Привет!|👋 Hello!|👋 Привіт!',
'Я MakmarGDZ — помощник в учёбе. ГДЗ, конспекты, шпаргалки, тесты и многое другое.|I\'m MakmarGDZ, your study helper: homework solutions, notes, cheat sheets, tests and more.|Я MakmarGDZ — помічник у навчанні. ГДЗ, конспекти, шпаргалки, тести та багато іншого.',
'Выбери режим входа|Choose how to sign in|Обери режим входу','Зарегистрироваться|Sign up|Зареєструватися',
'Войти (ник + пароль)|Sign in (nickname + password)|Увійти (нік + пароль)','Войти по коду профиля|Sign in with profile code|Увійти за кодом профілю',
'Режим гостя|Guest mode|Режим гостя','Тема|Theme|Тема','Настройки|Settings|Налаштування','Назад|Back|Назад','Далее|Next|Далі','Войти|Sign in|Увійти',
'📝 Регистрация|📝 Sign up|📝 Реєстрація','Шаг 1 из 3: аккаунт|Step 1 of 3: account|Крок 1 з 3: акаунт','Шаг 2 из 3: о тебе|Step 2 of 3: about you|Крок 2 з 3: про тебе','Шаг 3 из 3: настройка|Step 3 of 3: setup|Крок 3 з 3: налаштування',
'Ник *|Nickname *|Нік *','Пароль *|Password *|Пароль *','Повтори пароль *|Repeat password *|Повтори пароль *','минимум 4 символа|at least 4 characters|мінімум 4 символи','ещё раз|once more|ще раз',
'Ник: от 2 символов, буквы, цифры, _ -|Nickname: 2+ characters, letters, digits, _ -|Нік: від 2 символів, літери, цифри, _ -','Слабый пароль|Weak password|Слабкий пароль','Средний пароль|Fair password|Середній пароль','Надёжный пароль|Strong password|Надійний пароль',
'Пароли совпадают ✓|Passwords match ✓|Паролі збігаються ✓','Пароли не совпадают|Passwords do not match|Паролі не збігаються',
'Кто ты?|Who are you?|Хто ти?','Ученик|Student|Учень','Студент|University student|Студент','Учитель|Teacher|Вчитель','Родитель|Parent|Батьки',
'Класс|Grade|Клас','Предметы (выбери свои)|Subjects (pick yours)|Предмети (обери свої)','Математика|Math|Математика','Русский язык|Russian|Українська мова','Английский|English|Англійська','Физика|Physics|Фізика','Химия|Chemistry|Хімія','Биология|Biology|Біологія','История|History|Історія','Информатика|Computer science|Інформатика','География|Geography|Географія','Литература|Literature|Література',
'Твоя цель|Your goal|Твоя мета','Улучшить оценки|Improve grades|Покращити оцінки','Подготовиться к экзаменам|Prepare for exams|Підготуватися до іспитів','Делать ДЗ быстрее|Do homework faster|Робити ДЗ швидше','Просто интересно|Just curious|Просто цікаво',
'Капча:|Captcha:|Капча:','ответ числом|answer with a number|відповідь числом','Создать аккаунт|Create account|Створити акаунт',
'⚙️ Настройки|⚙️ Settings|⚙️ Налаштування','Язык|Language|Мова','Авто|Auto|Авто','Светлая|Light|Світла','Тёмная|Dark|Темна','Размер текста|Text size|Розмір тексту','Мелкий|Small|Дрібний','Обычный|Normal|Звичайний','Крупный|Large|Великий','Без анимаций|Reduce motion|Без анімацій',
'Выйти из аккаунта|Sign out|Вийти з акаунта','Очистить данные на устройстве|Clear data on this device|Очистити дані на пристрої','Удалить все данные на этом устройстве?|Delete all data on this device?|Видалити всі дані на цьому пристрої?','Аккаунт|Account|Акаунт','Гость|Guest|Гість','Внешний вид|Appearance|Вигляд',
'Ник слишком короткий|Nickname is too short|Нік занадто короткий','Пароль минимум 4 символа|Password must be at least 4 characters|Пароль мінімум 4 символи','Пароли не совпадают|Passwords do not match|Паролі не збігаються','Неверная капча|Wrong captcha|Хибна капча','Такой ник уже занят|This nickname is taken|Такий нік уже зайнятий','Неверный ник или пароль|Wrong nickname or password|Хибний нік або пароль','Введи ник и пароль|Enter nickname and password|Введи нік і пароль','Регистрация онлайн…|Signing up…|Реєстрація онлайн…','Вход…|Signing in…|Вхід…','Аккаунт создан!|Account created!|Акаунт створено!','Ник подставлен|Nickname filled in|Нік підставлено',
'Каталог учебников|Textbook catalog|Каталог підручників','Предмет|Subject|Предмет','Все|All|Усі','Ответы в базе|Answers in database|Відповіді в базі','решений|solutions|розв’язань','Скелет: ответов пока нет|Skeleton: no answers yet|Скелет: відповідей поки немає','ИИ-решатель|AI solver|ШІ-розв’язувач','Только поиск|Search links only|Лише пошук','Открыть|Open|Відкрити','Решить|Solve|Розв’язати','Найти решение|Find a solution|Знайти розв’язок','В ГДЗ|Back to GDZ|До ГДЗ','Каталог содержит только названия и авторов. Ответы взяты из разделов «Ответы» самих учебников; права на учебники принадлежат правообладателям.|The catalog contains titles and authors only. Answers come from the “Answers” sections of the textbooks themselves; rights to the textbooks belong to their holders.|Каталог містить лише назви й авторів. Відповіді взято з розділів «Відповіді» самих підручників; права на підручники належать правовласникам.','Политика конфиденциальности|Privacy Policy|Політика конфіденційності','Я прочитал(а) Политику конфиденциальности и согласен(на) на обработку данных|I have read the Privacy Policy and agree to the processing of my data|Я прочитав(ла) Політику конфіденційності та погоджуюся на обробку даних','Нужно согласие с Политикой конфиденциальности|You must accept the Privacy Policy|Потрібна згода з Політикою конфіденційності'
].map(function(l){return l.split('|')});
var M={};D.forEach(function(r){M[r[0]]={en:r[1],uk:r[2]}});
var PAT=[[/^С возвращением, (.+)!$/,{en:'Welcome back, $1!',uk:'З поверненням, $1!'}],[/^Аккаунт создан! Ты админ 👑 \(локально\)$/,{en:'Account created! You are admin 👑 (local)',uk:'Акаунт створено! Ти адмін 👑 (локально)'}]];
var lang='ru',applying=false,obs;
try{lang=localStorage.getItem('mgdz_lang')||''}catch(e){}
if(!LANGS[lang]){var n=(navigator.language||'ru').slice(0,2);lang=n==='uk'?'uk':n==='en'?'en':'ru'}
function tr(s){ if(lang==='ru'||typeof s!=='string')return s; var k=s.trim(),m=M[k]; if(m&&m[lang])return s.replace(k,m[lang]);
  for(var i=0;i<PAT.length;i++){if(PAT[i][0].test(k)&&PAT[i][1][lang])return k.replace(PAT[i][0],PAT[i][1][lang])} return s }
var ATT=['placeholder','title','aria-label'];
function node(n){ if(n.nodeType===3){ if(n.__ru===undefined){ if(!n.nodeValue.trim())return; n.__ru=n.nodeValue }
    var v=lang==='ru'?n.__ru:tr(n.__ru); if(n.nodeValue!==v)n.nodeValue=v }
  else if(n.nodeType===1&&!/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName)){ ATT.forEach(function(a){ if(!n.hasAttribute(a))return; n.__ra=n.__ra||{}; if(n.__ra[a]===undefined)n.__ra[a]=n.getAttribute(a);
      var v=lang==='ru'?n.__ra[a]:tr(n.__ra[a]); if(n.getAttribute(a)!==v)n.setAttribute(a,v) }) } }
function walk(root){ applying=true; node(root); var w=document.createTreeWalker(root,5,null),c; while((c=w.nextNode()))node(c); if(obs)obs.takeRecords(); applying=false }
function gate(){var has;try{has=localStorage.getItem('mgdz_lang')}catch(e){has=1}if(has)return;
 var o=document.createElement('div');o.id='lang-gate';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 o.style.cssText='position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(15,18,33,.92)';
 o.innerHTML='<div style="max-width:360px;width:100%;background:var(--card,#fff);color:var(--text,#111);border-radius:18px;padding:22px;text-align:center"><div style="font-size:2rem">🌍</div><h3 style="margin:6px 0 4px">Выберите язык</h3><p style="margin:0 0 14px;opacity:.7;font-size:.9rem">Choose your language · Оберіть мову</p></div>';
 var box=o.firstChild;ORDER.forEach(function(l){var b=document.createElement('button');b.type='button';b.textContent=LANGS[l];b.style.cssText='display:block;width:100%;margin:8px 0;padding:13px;border:0;border-radius:12px;background:var(--accent,#6c5ce7);color:#fff;font:700 1rem inherit;font-family:inherit;cursor:pointer';b.onclick=function(){set(l);o.remove()};box.appendChild(b)});
 document.body.appendChild(o);box.querySelector('button').focus()}
var raf=0; function later(){ if(raf||applying)return; raf=requestAnimationFrame(function(){raf=0;walk(document.body)}) }
function set(l){ if(!LANGS[l])return; lang=l; try{localStorage.setItem('mgdz_lang',l)}catch(e){} document.documentElement.lang=l; walk(document.body) }
window.I18N={tr:tr,set:set,get:function(){return lang},langs:LANGS,order:ORDER,refresh:later};
function init(){ document.documentElement.lang=lang; walk(document.body); obs=new MutationObserver(function(){ if(!applying)later() }); obs.observe(document.body,{childList:true,subtree:true,characterData:true}); gate() }
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
