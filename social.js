/**
 * MakmarGDZ Social — мессенджер, @username, сеть ГДЗ, фото, MGDZ-поиск, модерация
 * Локальное хранилище + структура под будущий онлайн-синк.
 */
(function () {
  'use strict';

  var X = window;
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function sget(k) {
    try { return localStorage.getItem(k); } catch (e) { return null; }
  }
  function sset(k, v) {
    try { localStorage.setItem(k, v); } catch (e) { }
  }
  function toast(t) {
    if (window.toast) window.toast(t);
    else try { alert(t); } catch (e) { }
  }
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
  function now() { return Date.now(); }
  function fmtTime(ts) {
    var d = new Date(ts);
    var t = d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    var today = new Date();
    if (d.toDateString() === today.toDateString()) return t;
    return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }) + ' ' + t;
  }

  /* ===== STORE ===== */
  function loadDB() {
    try {
      return JSON.parse(sget('mgdz_social') || '{}') || {};
    } catch (e) { return {}; }
  }
  function saveDB(db) {
    sset('mgdz_social', JSON.stringify(db));
  }
  function dbGet(key, fallback) {
    var db = loadDB();
    return db[key] != null ? db[key] : fallback;
  }
  function dbSet(key, val) {
    var db = loadDB();
    db[key] = val;
    saveDB(db);
  }

  function me() {
    try {
      return window.profile || JSON.parse(sget('mgdz_profile') || 'null');
    } catch (e) { return null; }
  }
  function isAdmin() {
    var p = me();
    return !!(p && p.admin);
  }
  function myKey() {
    var p = me();
    return p && p.name ? p.name.toLowerCase() : null;
  }
  function myUsername() {
    var p = me();
    if (!p) return null;
    if (p.username) return p.username;
    var map = dbGet('usernames', {});
    var k = myKey();
    if (k && map[k]) return map[k];
    return null;
  }

  /* ===== USERNAMES (@telegram-style) ===== */
  function normalizeUser(u) {
    u = String(u || '').trim().replace(/^@+/, '').toLowerCase();
    u = u.replace(/[^a-z0-9_]/g, '');
    return u.slice(0, 24);
  }
  function isValidUsername(u) {
    return /^[a-z][a-z0-9_]{2,23}$/.test(u);
  }
  function usernameTaken(u, exceptKey) {
    var map = dbGet('usernames', {}); // key(nameLower) -> username
    var rev = dbGet('usernameToKey', {}); // username -> key
    if (rev[u] && rev[u] !== exceptKey) return true;
    return false;
  }
  function setUsername(raw) {
    var p = me();
    if (!p) { toast('Нужен аккаунт'); return false; }
    var u = normalizeUser(raw);
    if (!isValidUsername(u)) {
      toast('Юзернейм: латиница, 3–24, начинается с буквы');
      return false;
    }
    if (window.Moderation && !Moderation.check(u).ok) {
      toast('Этот юзернейм недопустим');
      return false;
    }
    var key = p.name.toLowerCase();
    if (usernameTaken(u, key)) { toast('Этот @ уже занят'); return false; }
    var map = dbGet('usernames', {});
    var rev = dbGet('usernameToKey', {});
    // free old
    if (map[key] && rev[map[key]] === key) delete rev[map[key]];
    map[key] = u;
    rev[u] = key;
    dbSet('usernames', map);
    dbSet('usernameToKey', rev);
    p.username = u;
    try {
      if (window.profile) window.profile.username = u;
      sset('mgdz_profile', JSON.stringify(window.profile || p));
    } catch (e) { }
    // public directory
    var dir = dbGet('directory', {});
    dir[key] = {
      name: p.name,
      username: u,
      cls: p.cls || '',
      mgdz: p.mgdzCode || makeMgdzCode(p),
      rainbow: !!p.rainbow,
      admin: !!p.admin,
      about: p.about || ''
    };
    dbSet('directory', dir);
    toast('Юзернейм: @' + u);
    return true;
  }
  function makeMgdzCode(p) {
    // deterministic-ish like existing 7391 marker
    var id = 0;
    var s = String((p && p.name) || 'user') + '7391';
    for (var i = 0; i < s.length; i++) id = (id * 31 + s.charCodeAt(i)) >>> 0;
    var code = '7391' + String(id).padStart(12, '0').slice(0, 12);
    return code;
  }
  function findByUsername(u) {
    u = normalizeUser(u);
    var rev = dbGet('usernameToKey', {});
    var key = rev[u];
    if (!key) return null;
    var dir = dbGet('directory', {});
    return dir[key] || { name: key, username: u };
  }
  function findByMgdz(code) {
    code = String(code || '').replace(/\s+/g, '');
    if (!code) return null;
    var dir = dbGet('directory', {});
    var keys = Object.keys(dir);
    for (var i = 0; i < keys.length; i++) {
      var e = dir[keys[i]];
      if (e && String(e.mgdz || '').replace(/\s+/g, '') === code) return e;
    }
    // also check current profile
    var p = me();
    if (p && makeMgdzCode(p).replace(/\s+/g, '') === code) {
      return { name: p.name, username: p.username || '', cls: p.cls, mgdz: makeMgdzCode(p) };
    }
    return null;
  }
  function ensureDirectorySelf() {
    var p = me();
    if (!p) return;
    var key = p.name.toLowerCase();
    var dir = dbGet('directory', {});
    var u = p.username || (dbGet('usernames', {})[key]);
    dir[key] = {
      name: p.name,
      username: u || '',
      cls: p.cls || '',
      mgdz: makeMgdzCode(p),
      rainbow: !!p.rainbow,
      admin: !!p.admin,
      about: p.about || ''
    };
    dbSet('directory', dir);
    if (!p.mgdzCode) {
      p.mgdzCode = makeMgdzCode(p);
      try {
        if (window.profile) window.profile.mgdzCode = p.mgdzCode;
        sset('mgdz_profile', JSON.stringify(window.profile || p));
      } catch (e) { }
    }
  }

  /* ===== MESSENGER ===== */
  function chatId(a, b) {
    var x = [String(a).toLowerCase(), String(b).toLowerCase()].sort();
    return x[0] + '|' + x[1];
  }
  function getChats() {
    return dbGet('chats', {});
  }
  function getMessages(cid) {
    var all = dbGet('messages', {});
    return all[cid] || [];
  }
  function saveMessages(cid, list) {
    var all = dbGet('messages', {});
    all[cid] = list.slice(-500);
    dbSet('messages', all);
  }
  function openChatWith(peerKey, peerMeta) {
    var mk = myKey();
    if (!mk) { toast('Войди в аккаунт'); return; }
    peerKey = String(peerKey).toLowerCase();
    if (peerKey === mk) { toast('Это ты сам'); return; }
    var cid = chatId(mk, peerKey);
    var chats = getChats();
    if (!chats[cid]) {
      chats[cid] = {
        id: cid,
        a: mk,
        b: peerKey,
        title: (peerMeta && (peerMeta.username ? '@' + peerMeta.username : peerMeta.name)) || peerKey,
        updated: now(),
        last: ''
      };
      dbSet('chats', chats);
    }
    renderMessenger(cid);
  }
  function sendMessage(cid, text, imageData) {
    var mk = myKey();
    if (!mk) { toast('Войди'); return; }
    text = String(text || '').trim().slice(0, 2000);
    if (!text && !imageData) { toast('Пустое сообщение'); return; }
    if (text && window.Moderation) {
      var chk = Moderation.check(text);
      if (!chk.ok) {
        Moderation.logViolation({ type: 'chat', cid: cid, from: mk, text: text.slice(0, 200), reason: chk.reason, match: chk.match });
        toast(chk.message || 'Сообщение заблокировано фильтром');
        return;
      }
    }
    var list = getMessages(cid);
    var msg = {
      id: uid(),
      from: mk,
      text: text,
      image: imageData || null,
      ts: now(),
      report: false
    };
    list.push(msg);
    saveMessages(cid, list);
    var chats = getChats();
    if (chats[cid]) {
      chats[cid].updated = now();
      chats[cid].last = text || '📷 Фото';
      dbSet('chats', chats);
    }
    // moderation log always stores copy for admin safety
    var mod = dbGet('mod_log', []);
    mod.push({ type: 'msg', cid: cid, msg: msg });
    if (mod.length > 2000) mod = mod.slice(-2000);
    dbSet('mod_log', mod);
    renderChatThread(cid);
    $('msg-input') && ($('msg-input').value = '');
    $('msg-img-preview') && ($('msg-img-preview').innerHTML = '');
    window._pendingImg = null;
  }
  function listMyChats() {
    var mk = myKey();
    if (!mk) return [];
    var chats = getChats();
    return Object.keys(chats)
      .map(function (id) { return chats[id]; })
      .filter(function (c) { return c.a === mk || c.b === mk; })
      .sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); });
  }

  /* ===== USER GDZ ===== */
  function submitUserGdz(num, subject, solution, imageData) {
    var p = me();
    if (!p) { toast('Нужен аккаунт'); return false; }
    num = String(num || '').trim();
    solution = String(solution || '').trim();
    if (!num || !solution) { toast('Номер и решение обязательны'); return false; }
    if (window.Moderation) {
      var c1 = Moderation.check(solution);
      var c2 = Moderation.check(subject || '');
      if (!c1.ok || !c2.ok) {
        var c = !c1.ok ? c1 : c2;
        Moderation.logViolation({ type: 'user_gdz', from: (p && p.name) || '', text: solution.slice(0, 200), reason: c.reason, match: c.match });
        toast(c.message || 'Публикация заблокирована фильтром');
        return false;
      }
    }
    var list = dbGet('user_gdz', []);
    var item = {
      id: uid(),
      num: num,
      subject: subject || 'Математика 6',
      solution: solution.slice(0, 5000),
      image: imageData || null,
      author: p.name,
      username: myUsername() || '',
      ts: now(),
      likes: 0,
      likedBy: []
    };
    list.unshift(item);
    dbSet('user_gdz', list.slice(0, 300));
    toast('ГДЗ отправлено в сеть');
    return true;
  }
  function listUserGdz(filter) {
    var list = dbGet('user_gdz', []);
    if (!filter) return list;
    filter = String(filter).toLowerCase();
    return list.filter(function (x) {
      return (x.num && x.num.toLowerCase().indexOf(filter) >= 0) ||
        (x.subject && x.subject.toLowerCase().indexOf(filter) >= 0) ||
        (x.author && x.author.toLowerCase().indexOf(filter) >= 0);
    });
  }
  function likeGdz(id) {
    var mk = myKey();
    if (!mk) { toast('Войди'); return; }
    var list = dbGet('user_gdz', []);
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        list[i].likedBy = list[i].likedBy || [];
        var ix = list[i].likedBy.indexOf(mk);
        if (ix >= 0) {
          list[i].likedBy.splice(ix, 1);
          list[i].likes = Math.max(0, (list[i].likes || 1) - 1);
        } else {
          list[i].likedBy.push(mk);
          list[i].likes = (list[i].likes || 0) + 1;
        }
        break;
      }
    }
    dbSet('user_gdz', list);
    renderUserGdz();
  }

  /* ===== ADMIN MODERATION ===== */
  function reportMessage(cid, msgId) {
    var msgs = getMessages(cid);
    for (var i = 0; i < msgs.length; i++) {
      if (msgs[i].id === msgId) {
        msgs[i].report = true;
        break;
      }
    }
    saveMessages(cid, msgs);
    var reports = dbGet('reports', []);
    reports.unshift({ cid: cid, msgId: msgId, by: myKey(), ts: now() });
    dbSet('reports', reports.slice(0, 500));
    toast('Жалоба отправлена модераторам');
  }
  function adminAllChats() {
    if (!isAdmin()) return [];
    var chats = getChats();
    return Object.keys(chats).map(function (id) { return chats[id]; })
      .sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); });
  }
  function adminReadChat(cid) {
    if (!isAdmin()) { toast('Только для админа'); return []; }
    return getMessages(cid);
  }
  function adminDeleteMsg(cid, msgId) {
    if (!isAdmin()) return;
    var list = getMessages(cid).filter(function (m) { return m.id !== msgId; });
    saveMessages(cid, list);
    toast('Сообщение удалено');
    renderAdminMod();
  }

  /* ===== IMAGE HELPERS ===== */
  function readImageFile(file, cb) {
    if (!file || !file.type || file.type.indexOf('image/') !== 0) {
      toast('Нужно изображение');
      return;
    }
    if (file.size > 1.2 * 1024 * 1024) {
      toast('Макс. 1.2 МБ');
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      // compress via canvas if possible
      var img = new Image();
      img.onload = function () {
        try {
          var max = 960;
          var w = img.width, h = img.height;
          if (w > max || h > max) {
            var r = Math.min(max / w, max / h);
            w = Math.round(w * r); h = Math.round(h * r);
          }
          var c = document.createElement('canvas');
          c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          cb(c.toDataURL('image/jpeg', 0.72));
        } catch (e) {
          cb(reader.result);
        }
      };
      img.onerror = function () { cb(reader.result); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* ===== UI RENDER ===== */
  function shell(title, bodyHtml, back) {
    return '<div class="card">' +
      '<h2>' + title + '</h2>' +
      bodyHtml +
      '<button class="btn ghost" onclick="' + (back || "go('menu')") + '">← Назад</button></div>';
  }

  function renderNetwork() {
    ensureDirectorySelf();
    var p = me();
    var un = myUsername();
    var html = '';
    html += '<p class="muted" style="margin-bottom:12px">Соц. сеть ГДЗ: чаты, решения от учеников, поиск по @ и коду MGDZ.</p>';
    html += '<div class="ans-box warn">⚠️ Пока <b>локально на этом устройстве</b>. Между телефонами не синхронизируется. Онлайн-синк — в планах.</div>';
    if (!p) {
      html += '<div class="ans-box warn">Войди в аккаунт, чтобы писать и публиковать.</div>';
    } else {
      html += '<div class="ans-box">Ты: <b>' + esc(p.name) + '</b>' +
        (un ? ' · <span class="ok">@' + esc(un) + '</span>' : ' · <span class="err">нет @username</span>') +
        '<br>MGDZ: <code>' + esc((p.mgdzCode || makeMgdzCode(p)).match(/.{1,4}/g).join(' ')) + '</code></div>';
    }
    html += '<button class="btn primary" onclick="Social.openMessenger()"><span class="num">💬</span>Мессенджер</button>';
    html += '<button class="btn" onclick="Social.openUserGdz()"><span class="num">📘</span>ГДЗ от пользователей</button>';
    html += '<button class="btn" onclick="Social.openFind()"><span class="num">🔎</span>Найти по @ или MGDZ</button>';
    html += '<button class="btn" onclick="Social.openUsername()"><span class="num">@</span>Юзернейм</button>';
    html += '<button class="btn" onclick="Social.openSharePhoto()"><span class="num">🖼</span>Поделиться фото</button>';
    if (isAdmin()) {
      html += '<button class="btn danger" onclick="Social.openAdminMod()"><span class="num">🛡</span>Модерация чатов (админ)</button>';
    }
    html += '<div class="ans-box tiny" style="margin-top:10px"><b>Ещё идеи:</b> друзья/подписки, статусы «онлайн», реакции 👍 на ГДЗ, репосты решений в чат, жалобы на контент, комнаты по классам, олимпиадный чат, закреплённые ДЗ.</div>';
    var root = $('s-social');
    if (root) {
      root.innerHTML = shell('🌐 Сеть ГДЗ', html);
      if (window.go) go('social');
    }
  }

  function openUsername() {
    var cur = myUsername() || '';
    var html = '<p class="muted">Как в Telegram: уникальный @username (латиница).</p>' +
      '<div class="field"><label>@username</label><input id="su-name" placeholder="makmar_student" value="' + esc(cur) + '"></div>' +
      '<button class="btn primary" onclick="Social.saveUsername()">Сохранить</button>';
    $('s-social').innerHTML = shell('@ Юзернейм', html, "Social.openNetwork()");
    go('social');
  }
  function saveUsername() {
    var v = $('su-name') && $('su-name').value;
    if (setUsername(v)) openUsername();
  }

  function openFind() {
    var html = '<p class="muted">Поиск друга по @username или коду MGDZ.</p>' +
      '<div class="field"><label>Запрос</label><input id="sf-q" placeholder="@nick или 7391…"></div>' +
      '<button class="btn primary" onclick="Social.doFind()">Найти</button>' +
      '<div id="sf-out"></div>';
    $('s-social').innerHTML = shell('🔎 Поиск', html, "Social.openNetwork()");
    go('social');
  }
  function doFind() {
    var q = ($('sf-q') && $('sf-q').value || '').trim();
    var out = $('sf-out');
    if (!out) return;
    var hit = null;
    if (q.indexOf('@') === 0 || /^[a-zA-Z]/.test(q)) hit = findByUsername(q);
    if (!hit) hit = findByMgdz(q);
    if (!hit) {
      out.innerHTML = '<div class="ans-box warn">Никого не найдено. Человек должен хотя раз открыть «Сеть ГДЗ» на этом устройстве/базе.</div>';
      return;
    }
    var key = (hit.name || '').toLowerCase();
    out.innerHTML = '<div class="result"><b>' + esc(hit.name) + '</b> ' +
      (hit.username ? '<span class="ok">@' + esc(hit.username) + '</span>' : '') +
      '<br><span class="tiny">Класс: ' + esc(hit.cls || '—') + '</span>' +
      '<br><span class="tiny">MGDZ: ' + esc(hit.mgdz || '') + '</span>' +
      '<div class="row" style="margin-top:10px">' +
      '<button class="btn sm primary" onclick="Social.startChat(\'' + esc(key) + '\')">💬 Написать</button>' +
      '</div></div>';
  }
  function startChat(key) {
    var dir = dbGet('directory', {});
    openChatWith(key, dir[key]);
  }

  function openMessenger(forceCid) {
    if (!me()) { toast('Войди в аккаунт'); return; }
    ensureDirectorySelf();
    if (forceCid) {
      renderChatThread(forceCid);
      return;
    }
    var list = listMyChats();
    var html = '<p class="muted">Личные сообщения. Новый чат — через поиск @ / MGDZ.</p>';
    html += '<button class="btn sm" onclick="Social.openFind()">➕ Новый чат</button>';
    if (!list.length) html += '<div class="ans-box">Пока нет переписок.</div>';
    list.forEach(function (c) {
      html += '<button class="btn" onclick="Social.renderMessenger(\'' + esc(c.id) + '\')">' +
        '<span class="num">💬</span><span style="flex:1;text-align:left"><b>' + esc(c.title || c.id) + '</b><br><span class="tiny">' +
        esc(c.last || '') + ' · ' + fmtTime(c.updated || 0) + '</span></span></button>';
    });
    $('s-social').innerHTML = shell('💬 Мессенджер', html, "Social.openNetwork()");
    go('social');
  }
  function renderMessenger(cid) {
    renderChatThread(cid);
  }
  function renderChatThread(cid) {
    var mk = myKey();
    var chats = getChats();
    var meta = chats[cid] || { title: cid };
    var msgs = getMessages(cid);
    var html = '<p class="muted">' + esc(meta.title || cid) + '</p>';
    html += '<div id="chat-thread" style="max-height:42vh;overflow:auto;margin-bottom:10px;padding:8px;background:var(--field);border-radius:12px;border:1px solid var(--border)">';
    if (!msgs.length) html += '<p class="tiny">Нет сообщений — напиши первым.</p>';
    msgs.forEach(function (m) {
      var mine = m.from === mk;
      html += '<div style="margin:8px 0;text-align:' + (mine ? 'right' : 'left') + '">' +
        '<div style="display:inline-block;max-width:85%;text-align:left;padding:8px 12px;border-radius:12px;background:' +
        (mine ? 'var(--glow)' : 'var(--card2)') + ';border:1px solid var(--border)">' +
        (m.image ? '<img src="' + m.image + '" alt="фото" style="max-width:100%;border-radius:8px;margin-bottom:6px;display:block">' : '') +
        (m.text ? esc(m.text) : '') +
        '<div class="tiny" style="margin-top:4px;opacity:.7">' + fmtTime(m.ts) +
        (m.report ? ' · 🚩' : '') +
        (!mine ? ' · <a href="#" onclick="Social.reportMsg(\'' + esc(cid) + '\',\'' + esc(m.id) + '\');return false">жалоба</a>' : '') +
        '</div></div></div>';
    });
    html += '</div>';
    html += '<div id="msg-img-preview"></div>';
    html += '<div class="ia"><input id="msg-input" placeholder="Сообщение…" onkeydown="if(event.key===\'Enter\')Social.send()">' +
      '<button onclick="Social.send()">➤</button></div>';
    html += '<div class="row" style="margin-top:8px">' +
      '<label class="btn sm" style="margin:0;cursor:pointer">📷 Фото<input type="file" accept="image/*" style="display:none" onchange="Social.pickMsgImg(event)"></label>' +
      '<button class="btn sm ghost" onclick="Social.openMessenger()">← Чаты</button></div>';
    window._currentChat = cid;
    $('s-social').innerHTML = shell('💬 Чат', html, "Social.openMessenger()");
    go('social');
    var th = $('chat-thread');
    if (th) th.scrollTop = th.scrollHeight;
  }
  function pickMsgImg(ev) {
    var f = ev.target && ev.target.files && ev.target.files[0];
    if (!f) return;
    readImageFile(f, function (data) {
      window._pendingImg = data;
      var box = $('msg-img-preview');
      if (box) box.innerHTML = '<img src="' + data + '" style="max-height:120px;border-radius:10px;margin:6px 0">';
    });
  }
  function send() {
    if (!window._currentChat) return;
    var text = $('msg-input') ? $('msg-input').value : '';
    sendMessage(window._currentChat, text, window._pendingImg || null);
  }
  function reportMsg(cid, mid) {
    reportMessage(cid, mid);
  }

  function openSharePhoto() {
    if (!me()) { toast('Войди'); return; }
    var html = '<p class="muted">Загрузи фото решения или конспекта — можно отправить в чат или прикрепить к «ГДЗ от пользователей».</p>' +
      '<input type="file" accept="image/*" id="sp-file" onchange="Social.pickShare(event)">' +
      '<div id="sp-prev" style="margin:10px 0"></div>' +
      '<button class="btn" onclick="Social.openFind()">Отправить в чат (сначала найди друга)</button>' +
      '<button class="btn primary" onclick="Social.openUserGdz(true)">Прикрепить к ГДЗ</button>';
    $('s-social').innerHTML = shell('🖼 Фото', html, "Social.openNetwork()");
    go('social');
  }
  function pickShare(ev) {
    var f = ev.target.files && ev.target.files[0];
    if (!f) return;
    readImageFile(f, function (data) {
      window._shareImg = data;
      var b = $('sp-prev');
      if (b) b.innerHTML = '<img src="' + data + '" style="max-width:100%;border-radius:12px">';
      toast('Фото готово');
    });
  }

  function openUserGdz(prefillImg) {
    var html = '<p class="muted">Решения от учеников. Проверяй сам — это не официальный ответ издателя.</p>';
    html += '<div class="field"><label>Номер</label><input id="ug-num" placeholder="2.43"></div>';
    html += '<div class="field"><label>Предмет</label><input id="ug-subj" value="Математика 6"></div>';
    html += '<div class="field"><label>Решение</label><textarea id="ug-sol" rows="4" placeholder="Пошагово…"></textarea></div>';
    html += '<input type="file" accept="image/*" onchange="Social.pickUgImg(event)">';
    html += '<div id="ug-prev"></div>';
    html += '<button class="btn primary" onclick="Social.doSubmitGdz()">Опубликовать</button>';
    html += '<div class="field" style="margin-top:12px"><label>Поиск</label><input id="ug-filter" oninput="Social.renderUserGdz()" placeholder="номер / автор"></div>';
    html += '<div id="ug-list"></div>';
    $('s-social').innerHTML = shell('📘 ГДЗ от пользователей', html, "Social.openNetwork()");
    go('social');
    if (prefillImg && window._shareImg) {
      window._ugImg = window._shareImg;
      var pv = $('ug-prev');
      if (pv) pv.innerHTML = '<img src="' + window._ugImg + '" style="max-width:100%;border-radius:10px;margin:8px 0">';
    }
    renderUserGdz();
  }
  function pickUgImg(ev) {
    var f = ev.target.files && ev.target.files[0];
    if (!f) return;
    readImageFile(f, function (data) {
      window._ugImg = data;
      var pv = $('ug-prev');
      if (pv) pv.innerHTML = '<img src="' + data + '" style="max-width:100%;border-radius:10px;margin:8px 0">';
    });
  }
  function doSubmitGdz() {
    var num = $('ug-num') && $('ug-num').value;
    var subj = $('ug-subj') && $('ug-subj').value;
    var sol = $('ug-sol') && $('ug-sol').value;
    if (submitUserGdz(num, subj, sol, window._ugImg || null)) {
      window._ugImg = null;
      if ($('ug-num')) $('ug-num').value = '';
      if ($('ug-sol')) $('ug-sol').value = '';
      if ($('ug-prev')) $('ug-prev').innerHTML = '';
      renderUserGdz();
    }
  }
  function renderUserGdz() {
    var box = $('ug-list');
    if (!box) return;
    var f = $('ug-filter') && $('ug-filter').value;
    var list = listUserGdz(f);
    if (!list.length) {
      box.innerHTML = '<div class="ans-box">Пока пусто — опубликуй первое решение.</div>';
      return;
    }
    var h = '';
    list.forEach(function (it) {
      h += '<div class="result" style="margin-top:10px"><b>№ ' + esc(it.num) + '</b> · ' + esc(it.subject) +
        '<br><span class="tiny">' + esc(it.author) + (it.username ? ' @' + esc(it.username) : '') + ' · ' + fmtTime(it.ts) + '</span>';
      if (it.image) h += '<img src="' + it.image + '" style="max-width:100%;border-radius:10px;margin:8px 0;display:block">';
      h += '<div class="ans-box" style="white-space:pre-wrap">' + esc(it.solution) + '</div>';
      h += '<button class="btn sm" onclick="Social.likeGdz(\'' + esc(it.id) + '\')">👍 ' + (it.likes || 0) + '</button></div>';
    });
    box.innerHTML = h;
  }

  function openAdminMod() {
    if (!isAdmin()) { toast('Нет прав'); return; }
    var chats = adminAllChats();
    var reports = dbGet('reports', []);
    var html = '<p class="muted">Просмотр переписок для безопасности (жалобы, токсичность, сливы ДЗ без решения).</p>';
    html += '<div class="ans-box">Жалоб: <b>' + reports.length + '</b> · Чатов: <b>' + chats.length + '</b></div>';
    if (reports.length) {
      html += '<h3>🚩 Жалобы</h3>';
      reports.slice(0, 20).forEach(function (r) {
        html += '<button class="btn sm" onclick="Social.adminOpen(\'' + esc(r.cid) + '\')">Чат ' + esc(r.cid) + ' · msg ' + esc(r.msgId) + '</button>';
      });
    }
    html += '<h3>Все чаты</h3>';
    chats.forEach(function (c) {
      html += '<button class="btn" onclick="Social.adminOpen(\'' + esc(c.id) + '\')">' +
        esc(c.title || c.id) + '<br><span class="tiny">' + esc(c.last || '') + ' · ' + fmtTime(c.updated || 0) + '</span></button>';
    });
    html += '<div id="adm-thread"></div>';
    $('s-social').innerHTML = shell('🛡 Модерация', html, "Social.openNetwork()");
    go('social');
  }
  function adminOpen(cid) {
    if (!isAdmin()) return;
    var msgs = adminReadChat(cid);
    var box = $('adm-thread');
    if (!box) return;
    var h = '<h3>Чат ' + esc(cid) + '</h3><div class="ans-box" style="max-height:40vh;overflow:auto">';
    msgs.forEach(function (m) {
      h += '<div style="margin:8px 0;padding:8px;border:1px solid var(--border);border-radius:8px">' +
        '<b>' + esc(m.from) + '</b> <span class="tiny">' + fmtTime(m.ts) + (m.report ? ' 🚩' : '') + '</span><br>' +
        (m.image ? '<img src="' + m.image + '" style="max-width:100%;border-radius:8px">' : '') +
        esc(m.text || '') +
        '<br><button class="btn sm danger" onclick="Social.adminDel(\'' + esc(cid) + '\',\'' + esc(m.id) + '\')">Удалить</button></div>';
    });
    h += '</div>';
    box.innerHTML = h;
  }
  function adminDel(cid, mid) {
    adminDeleteMsg(cid, mid);
    adminOpen(cid);
  }

  // public API
  window.Social = {
    openNetwork: renderNetwork,
    openUsername: openUsername,
    saveUsername: saveUsername,
    openFind: openFind,
    doFind: doFind,
    startChat: startChat,
    openMessenger: openMessenger,
    renderMessenger: renderMessenger,
    pickMsgImg: pickMsgImg,
    send: send,
    reportMsg: reportMsg,
    openSharePhoto: openSharePhoto,
    pickShare: pickShare,
    openUserGdz: openUserGdz,
    pickUgImg: pickUgImg,
    doSubmitGdz: doSubmitGdz,
    renderUserGdz: renderUserGdz,
    likeGdz: likeGdz,
    openAdminMod: openAdminMod,
    adminOpen: adminOpen,
    adminDel: adminDel,
    ensureDirectorySelf: ensureDirectorySelf,
    makeMgdzCode: makeMgdzCode
  };

  // auto-register self in directory when profile exists
  try {
    if (me()) ensureDirectorySelf();
  } catch (e) { }
})();
