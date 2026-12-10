/**
 * MakmarGDZ content moderation — мат, 18+, опасный/нелегальный контент
 */
(function () {
  'use strict';

  // Нормализация: ё→е, латиница-похожая, повторы букв
  function normalize(s) {
    s = String(s || '').toLowerCase();
    s = s.replace(/ё/g, 'е');
    var map = {
      a: 'а', b: 'б', c: 'с', e: 'е', k: 'к', m: 'м',
      h: 'н', o: 'о', p: 'р', t: 'т', x: 'х', y: 'у',
      '@': 'а', '0': 'о', '3': 'з', '4': 'ч', '6': 'б', '$': 'с'
    };
    s = s.replace(/[a-z@0346$]/g, function (ch) { return map[ch] || ch; });
    s = s.replace(/[^a-zа-я0-9\s]/gi, ' ');
    s = s.replace(/(.)\1{2,}/g, '$1$1');
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }

  // Список корней/масок (не исчерпывающий, но практичный для школьного чата)
  var PROFANITY = [
    'бля', 'бляд', 'блять', 'блят', 'сука', 'суки', 'сучк', 'сучар',
    'хуй', 'хуя', 'хуе', 'хуи', 'хуё', 'хер', 'хрен', 'пизд', 'пезд',
    'ебан', 'ебал', 'ебат', 'ебл', 'ебу', 'ебё', 'ёб', 'заеб', 'заёб',
    'мудак', 'мудил', 'гандон', 'гондон', 'шлюх', 'шлюш',
    'дебил', 'даун', 'урод', 'мраз', 'тварь', 'скотин',
    'пидор', 'пидар', 'педик', 'гомик', 'fuck', 'shit', 'bitch', 'asshole', 'cunt', 'dick'
  ];

  // Темы, которые блокируем полностью (нелегалка / опасное)
  var ILLEGAL = [
    // наркотики (общее)
    'закладк', 'закладка', 'наркот', 'кокаин', 'героин', 'мефедрон', 'амфетамин',
    'спайс', 'соль для ванн', 'синтетика заклад',
    // взрывчатка / оружие инструкции
    'как сделать бомб', 'самодельное взрыв', 'взорвать школу', 'взорвать дом',
    'рецепт взрывчат', 'тротил', 'аммонал',
    // эксплуатация несовершеннолетних (явные формулировки)
    'детское порно', 'cp photo', 'child porn', 'порно с дет',
    // мошенничество/слив
    'купить ответы егэ слив', 'слив персональных данных',
    // суицид инструкции (блокируем «как», не обсуждение чувств)
    'как покончить с собой', 'способ суицида', 'как совершить самоубийство'
  ];

  // Предупреждение (жёсткий язык, но не бан)
  var WARN = [
    'убею', 'убить тебя', 'сожгу школу', 'принесу нож', 'стрельба в школе'
  ];

  function findMatch(text, list) {
    var n = normalize(text);
    var compact = n.replace(/\s+/g, '');
    for (var i = 0; i < list.length; i++) {
      var w = normalize(list[i]);
      if (!w) continue;
      if (n.indexOf(w) >= 0 || compact.indexOf(w.replace(/\s+/g, '')) >= 0) return list[i];
    }
    return null;
  }

  function check(text) {
    text = String(text || '');
    if (!text.trim()) return { ok: true, level: 'ok' };

    var ill = findMatch(text, ILLEGAL);
    if (ill) {
      return {
        ok: false,
        level: 'block',
        reason: 'illegal',
        match: ill,
        message: 'Сообщение заблокировано: запрещённая тема (безопасность).'
      };
    }

    var thr = findMatch(text, WARN);
    if (thr) {
      return {
        ok: false,
        level: 'block',
        reason: 'threat',
        match: thr,
        message: 'Сообщение заблокировано: угрозы насилия недопустимы.'
      };
    }

    var bad = findMatch(text, PROFANITY);
    if (bad) {
      return {
        ok: false,
        level: 'filter',
        reason: 'profanity',
        match: bad,
        message: 'Убери оскорбления и мат — это школьный сервис.'
      };
    }

    return { ok: true, level: 'ok' };
  }

  /** Замена мата на *** (если решим смягчать, а не блокировать) */
  function mask(text) {
    var out = String(text || '');
    var n = normalize(out);
    PROFANITY.forEach(function (w) {
      var re;
      try {
        re = new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
        out = out.replace(re, '***');
      } catch (e) {}
    });
    return out;
  }

  function logViolation(entry) {
    try {
      var list = JSON.parse(localStorage.getItem('mgdz_mod_violations') || '[]');
      list.unshift(Object.assign({ ts: Date.now() }, entry));
      localStorage.setItem('mgdz_mod_violations', JSON.stringify(list.slice(0, 300)));
    } catch (e) {}
  }

  function getViolations() {
    try {
      return JSON.parse(localStorage.getItem('mgdz_mod_violations') || '[]');
    } catch (e) {
      return [];
    }
  }

  function clearViolations() {
    try {
      localStorage.removeItem('mgdz_mod_violations');
    } catch (e) {}
  }

  window.Moderation = {
    check: check,
    mask: mask,
    normalize: normalize,
    logViolation: logViolation,
    getViolations: getViolations,
    clearViolations: clearViolations
  };
})();
