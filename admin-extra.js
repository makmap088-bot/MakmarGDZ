// Админ-панель: онлайн (Netlify) ИЛИ локально (localStorage) — без «только онлайн».
(function () {
  var X = window.MGX;
  if (!X) return;
  var $ = X.$;

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem('mgdz_users') || '{}') || {};
    } catch (e) {
      return {};
    }
  }
  function saveUsers(u) {
    try {
      localStorage.setItem('mgdz_users', JSON.stringify(u));
    } catch (e) {}
  }
  function hashLocal(s, salt) {
    salt = salt || 'mgdz-local-v2';
    var str = salt + '|' + String(s) + '|mgdz-local-v2';
    var h = 2166136261;
    for (var r = 0; r < 5000; r++) {
      for (var i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      str = 'h' + (h >>> 0).toString(16) + str.length;
    }
    return 'l2$' + salt + '$' + (h >>> 0).toString(16);
  }

  function onlineUrl() {
    var b = X.base && X.base();
    return b || '';
  }

  function callOnline(extra) {
    var u = onlineUrl();
    if (!u) return Promise.reject(new Error('offline'));
    var p = X.profile();
    if (!p || !p.admin) return Promise.reject(new Error('Нет прав'));
    var tok = (X.token && X.token()) || '';
    return fetch(u, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        Object.assign({ action: 'admin', adminName: p.name, token: tok }, extra)
      ),
    }).then(function (r) {
      return r.json().catch(function () {
        return { error: 'HTTP ' + r.status };
      }).then(function (j) {
        if (!r.ok) throw new Error(j.error || 'Ошибка ' + r.status);
        return j;
      });
    });
  }

  function localCmd(cmd, nick, val) {
    var users = getUsers();
    var key = String(nick || '').trim().toLowerCase();
    if (cmd === 'list') {
      return {
        ok: true,
        users: Object.keys(users).map(function (k) {
          var u = users[k];
          return {
            name: u.name,
            cls: u.cls || '',
            points: u.points || 0,
            admin: !!u.admin,
            banned: !!u.banned,
            rainbow: !!u.rainbow,
            ai: 0,
          };
        }),
      };
    }
    if (!key || !users[key]) throw new Error('Пользователь не найден (локально)');
    var me = X.profile();
    if (cmd === 'rainbow') {
      users[key].rainbow = true;
      users[key].points = (users[key].points || 0) + 50;
    } else if (cmd === 'unrainbow') {
      users[key].rainbow = false;
    } else if (cmd === 'points') {
      users[key].points = (users[key].points || 0) + (Number(val) || 100);
    } else if (cmd === 'setpoints') {
      var n = Math.floor(Number(val));
      if (!(n >= 0)) throw new Error('Укажи число очков');
      users[key].points = n;
    } else if (cmd === 'ban') {
      if (users[key].admin) throw new Error('Админа нельзя банить');
      users[key].banned = true;
    } else if (cmd === 'unban') {
      users[key].banned = false;
    } else if (cmd === 'resetpass') {
      if (String(val).length < 8) throw new Error('Пароль минимум 8 символов');
      users[key].pass = hashLocal(val, key);
    } else if (cmd === 'resetai') {
      delete users[key].ai;
    } else if (cmd === 'makeadmin') {
      users[key].admin = true;
    } else if (cmd === 'unadmin') {
      if (me && me.name && me.name.toLowerCase() === key) throw new Error('Себя разжаловать нельзя');
      users[key].admin = false;
    } else if (cmd === 'delete') {
      if (me && me.name && me.name.toLowerCase() === key) throw new Error('Себя удалить нельзя');
      if (users[key].admin) throw new Error('Сначала сними права админа');
      delete users[key];
    } else {
      throw new Error('Неизвестная команда');
    }
    saveUsers(users);
    // sync current profile if affected
    if (me && me.name && me.name.toLowerCase() === key && users[key]) {
      me.points = users[key].points;
      me.rainbow = !!users[key].rainbow;
      me.admin = !!users[key].admin;
      try {
        localStorage.setItem('mgdz_profile', JSON.stringify(me));
      } catch (e) {}
    }
    return { ok: true, user: users[key] ? { name: users[key].name, points: users[key].points } : null };
  }

  function run(cmd, extra) {
    extra = extra || {};
    var nick = extra.target || ($('adm-nick') && $('adm-nick').value) || '';
    var val = extra.newPass || extra.points || ($('adm-val') && $('adm-val').value) || '';
    // try online first if configured
    if (onlineUrl()) {
      return callOnline(Object.assign({ cmd: cmd }, extra)).catch(function (e) {
        // fallback local
        return localCmd(cmd, nick, val);
      });
    }
    return Promise.resolve(localCmd(cmd, nick, val));
  }

  window.admList = function () {
    var o = $('adm-out');
    if (!o) return;
    o.innerHTML = '<p class="tiny">⏳ Загружаю…</p>';
    run('list', { cmd: 'list' })
      .then(function (j) {
        var L = j.users || j.list || [];
        var pts = 0,
          ai = 0,
          bn = 0;
        L.forEach(function (u) {
          pts += u.points || 0;
          ai += u.ai || 0;
          if (u.banned) bn++;
        });
        var mode = onlineUrl() ? 'онлайн/локальный fallback' : 'локально (это устройство)';
        o.innerHTML =
          '<p class="tiny">Режим: <b>' +
          mode +
          '</b><br>Всего: ' +
          L.length +
          ' · очков: ' +
          pts +
          ' · заблокировано: ' +
          bn +
          '<br>Нажми на строку, чтобы подставить ник.</p>';
        L.forEach(function (u) {
          var d = document.createElement('div');
          d.style.cssText =
            'padding:8px 0;border-bottom:1px solid var(--border);cursor:pointer;font-size:.9rem';
          d.textContent =
            (u.banned ? '🚫 ' : '') +
            (u.admin ? '👑 ' : '') +
            (u.rainbow ? '🌈 ' : '') +
            u.name;
          var s = document.createElement('span');
          s.className = 'tiny';
          s.style.display = 'block';
          s.textContent =
            'класс ' + (u.cls || '—') + ' · ' + (u.points || 0) + ' очков';
          d.appendChild(s);
          d.onclick = function () {
            if ($('adm-nick')) $('adm-nick').value = u.name;
            X.toast('Ник подставлен');
          };
          o.appendChild(d);
        });
      })
      .catch(function (e) {
        o.innerHTML =
          '<div class="ans-box warn">⚠️ ' +
          X.esc(typeof e === 'string' ? e : e.message || 'Ошибка') +
          '</div>';
      });
  };

  window.admCmd = function (cmd) {
    var nick = ($('adm-nick') && $('adm-nick').value.trim()) || '';
    var val = ($('adm-val') && $('adm-val').value.trim()) || '';
    if (!nick) {
      X.toast('Укажи ник');
      return;
    }
    if (cmd === 'setpoints' && !/^\d+$/.test(val)) {
      X.toast('В поле «значение» впиши число очков');
      return;
    }
    if (cmd === 'resetpass' && val.length < 8) {
      X.toast('Новый пароль — минимум 8 символов');
      return;
    }
    if (cmd === 'delete' && !confirm('Удалить пользователя «' + nick + '»?')) return;
    var msg = {
      setpoints: 'Очки установлены',
      ban: '🚫 Заблокирован',
      unban: '✅ Разблокирован',
      resetpass: '🔑 Пароль заменён',
      resetai: '🧹 Лимит ИИ сброшен',
      makeadmin: '👑 Теперь админ',
      unadmin: 'Права админа сняты',
      delete: '🗑 Удалён',
      points: '+очки',
      rainbow: '🌈 Радуга',
      unrainbow: 'Радуга снята',
    }[cmd] || 'Готово';
    run(cmd, { cmd: cmd, target: nick, points: +val || 100, newPass: val })
      .then(function () {
        X.toast(msg + ': ' + nick);
        if ($('adm-out') && $('adm-out').children.length) admList();
      })
      .catch(function (e) {
        X.toast(typeof e === 'string' ? e : e.message || 'Ошибка');
      });
  };

  // Override profile admin buttons to always use run() (local works offline)
  window.adminGiveRainbow = function () {
    var nick = ($('adm-nick') && $('adm-nick').value.trim()) || '';
    if (!nick) {
      X.toast('Укажи ник');
      return;
    }
    run('rainbow', { cmd: 'rainbow', target: nick })
      .then(function () {
        X.toast('🌈 Радужный ник: ' + nick);
      })
      .catch(function (e) {
        X.toast(e.message || 'Ошибка');
      });
  };
  window.adminRevokeRainbow = function () {
    var nick = ($('adm-nick') && $('adm-nick').value.trim()) || '';
    if (!nick) return;
    run('unrainbow', { cmd: 'unrainbow', target: nick })
      .then(function () {
        X.toast('Радуга снята');
      })
      .catch(function (e) {
        X.toast(e.message || 'Ошибка');
      });
  };
  window.adminAddPoints = function () {
    var nick = ($('adm-nick') && $('adm-nick').value.trim()) || '';
    if (!nick) {
      X.toast('Укажи ник');
      return;
    }
    run('points', { cmd: 'points', target: nick, points: 100 })
      .then(function () {
        X.toast('+100 очков: ' + nick);
      })
      .catch(function (e) {
        X.toast(e.message || 'Ошибка');
      });
  };
})();
