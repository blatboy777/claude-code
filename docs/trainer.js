// Вкладка «Тренажёр» в плане: бесконечные задачи по одной теме, лесенка подсказок, справочник синтаксиса.
// Подключается в index.html: Trainer.mount(элемент, { getState, save, today }).
(function () {
'use strict';
var TR = window.TRAINER, E = window.SqlEngine, esc = E.esc;
var NEXT_DELAY = 1300;

// ---------- UI state (lives across re-renders of the planner) ----------
var ui = { screen: 'list', topic: null, task: null, code: '', hint: 0, tries: 0, solved: false, verdict: '', out: '', refTopic: null, sandbox: {}, timer: null };
var api = null, root = null, ready = null, dbError = null;

function initDb() {
  if (!ready) ready = E.init(TR.schema).catch(function (e) { dbError = e; throw e; });
  return ready;
}
// Mix: tasks from every topic, the topic is hidden until a hint or a solve
var MIX = { id: 'mix', title: '🎲 Микс: все темы', group: 'Микс', gens: [] };
function topicById(id) { if (id === 'mix') return MIX; for (var i = 0; i < TR.topics.length; i++) if (TR.topics[i].id === id) return TR.topics[i]; return null; }

// ---------- Stats ----------
function store() { var s = api.getState(); s.trainer = s.trainer || {}; s.trainer.t = s.trainer.t || {}; s.trainer.days = s.trainer.days || {}; return s.trainer; }
var ZERO = { done: 0, first: 0, fin: 0, streak: 0, best: 0 };
function tpeek(id) { return store().t[id] || ZERO; } // read-only, does not create an entry
function tstat(id) { var t = store().t; return t[id] = t[id] || { done: 0, first: 0, fin: 0, streak: 0, best: 0 }; }
// ---------- Weak topics ----------
// Gaps found by the SQL test (report of 2026-12-02); the mark goes away once the topic is practised well
var TEST_GAPS = {
  where: 'путались порядок частей запроса и кавычки у текста', orderby: 'не вспомнился синтаксис сортировки', distinct: 'не вспомнился DISTINCT',
  limit: 'не вспомнился LIMIT', between: 'не вспомнился BETWEEN', andornot: 'приоритет AND и OR', update: 'синтаксис SET колонка = выражение',
  count: 'COUNT(колонка) пропускает NULL', minmax: 'агрегатные функции', sumavg: 'агрегатные функции', groupby: 'самый большой пробел теста',
  having: 'HAVING против WHERE', join: 'JOIN не получилось написать', leftjoin: 'JOIN не получилось написать', selfjoin: 'JOIN не получилось написать',
  subquery: 'подзапросы остались пустыми', exists: 'подзапросы остались пустыми', case: 'CASE остался пустым',
  create: 'CREATE TABLE остался пустым', constraints: 'ограничения, DECIMAL для денег, DEFAULT', index: 'CREATE INDEX остался пустым', view: 'VIEW остался пустым'
};
var WINDOW = 10, CLOSE_AT = 8, OPEN_MIN = 5, OPEN_BELOW = 0.5;
function weakInfo(id) {
  var s = tpeek(id);
  if (s.weak === undefined) return TEST_GAPS[id] ? { on: true, why: 'test' } : { on: false };
  return { on: !!s.weak, why: s.why, closed: s.closed };
}
function recSum(s) { return (s.rec || []).reduce(function (a, x) { return a + x; }, 0); }
// Record one finished task (1 = first try without hints, 0.5 = without hints after mistakes, 0 = hints or skipped) and flip the mark if needed
function scoreTask(s, score, id) {
  var was = weakInfo(id);
  s.rec = (s.rec || []).concat(score).slice(-WINDOW);
  if (id === 'mix') return ''; // the mix itself is never marked; its tasks mark their own topics
  var n = s.rec.length, sum = recSum(s);
  if (was.on && sum >= CLOSE_AT) { s.weak = false; s.why = was.why; s.closed = api.today(); return 'closed'; }
  if (!was.on && n >= OPEN_MIN && sum / n < OPEN_BELOW) { s.weak = true; s.why = 'auto'; s.since = api.today(); delete s.closed; return 'opened'; }
  if (s.weak === undefined) { s.weak = was.on; if (was.on) s.why = was.why; }
  return '';
}
function dots(s) {
  return '<span class="tdots">' + (s.rec || []).map(function (x) { return '<i class="' + (x === 1 ? 'g' : x ? 'y' : 'r') + '"></i>'; }).join('') + '</span>';
}
function mixNote() {
  var n = TR.topics.filter(function (t) { return weakInfo(t.id).on; }).length;
  return n ? '<div class="tweak on small">Тем с меткой 🔴 ещё ' + n + '. Микс можно решать, но сначала полезнее закрыть метки.</div>' : '';
}
function weakBanner(id) {
  var w = weakInfo(id), s = tpeek(id), sum = recSum(s), n = (s.rec || []).length;
  var pts = String(sum).replace('.', ',');
  if (w.on) return '<div class="tweak on"><b>🔴 Тему нужно подтянуть</b> — ' +
    (w.why === 'test' ? 'пробел по итогам теста: ' + esc(TEST_GAPS[id] || '') + '.' : 'в последних задачах много ошибок и подсказок.') +
    '<div class="small">Отметка снимется, когда за последние ' + WINDOW + ' задач наберёте ' + CLOSE_AT + ' баллов. Сейчас: <b>' + pts + '</b> из ' + WINDOW + (n < WINDOW ? ' (решено ' + n + ')' : '') + ' ' + dots(s) + '</div>' +
    '<div class="small muted">Балл за задачу: 1 — с первой попытки без подсказок, 0,5 — без подсказок, но после ошибок, 0 — с подсказкой или пропущена.</div></div>';
  if (w.closed) return '<div class="tweak ok">✅ Пробел закрыт ' + esc(w.closed.split('-').reverse().join('.')) + '. Последние задачи: ' + dots(s) + '</div>';
  return n ? '<div class="small muted" style="margin-bottom:8px">Последние задачи: ' + dots(s) + '</div>' : '';
}

function acc(s) { return s.fin ? Math.round(s.first / s.fin * 100) + '%' : '—'; }
// Called once when a task ends: solved, or skipped after an attempt
// Update one topic's counters; returns 'closed' / 'opened' when its red mark flips
function account(id, solved, clean) {
  var s = tstat(id);
  s.fin++;
  var flip = scoreTask(s, solved && clean ? (ui.tries === 1 ? 1 : 0.5) : 0, id);
  if (solved) {
    s.done++;
    if (clean && ui.tries === 1) s.first++;
    if (clean) { s.streak++; if (s.streak > s.best) s.best = s.streak; } else s.streak = 0;
  } else s.streak = 0;
  return flip;
}
function finishTask(solved) {
  var st = store(), clean = ui.hint === 0;
  if (!solved && ui.tries === 0 && ui.hint === 0) return ''; // skipped without trying: not counted
  var flip = account(ui.topic, solved, clean);
  if (ui.task.src) { flip = account(ui.task.src, solved, clean); if (flip) flip += ':' + ui.task.src; } // a mix task also counts for its own topic
  if (solved) {
    var d = api.today(); st.days[d] = (st.days[d] || 0) + 1;
    if (api.onSolved) api.onSolved(st.days[d]);
  }
  st.last = ui.topic;
  api.save();
  return flip;
}
// Mix picks weaker topics more often: weight grows with recent mistakes and a red mark
var COMBO_SHARE = 0.25; // about every fourth mix task combines several commands
function pickMixTopic() {
  var combo = topicById('combo');
  if (combo && Math.random() < COMBO_SHARE) return combo;
  var pool = TR.topics.filter(function (t) { return t.id !== 'combo'; });
  var ws = pool.map(function (t) {
    var s = tpeek(t.id), n = (s.rec || []).length, avg = n ? recSum(s) / n : 0.5;
    return 1 + 2 * (1 - avg) + (weakInfo(t.id).on ? 2 : 0);
  });
  var total = ws.reduce(function (a, x) { return a + x; }, 0), r = Math.random() * total;
  for (var i = 0; i < ws.length; i++) { r -= ws[i]; if (r < 0) return pool[i]; }
  return pool[pool.length - 1];
}

// ---------- Task generation ----------
var rnd = {
  int: function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
  pick: function (a) { return a[Math.floor(Math.random() * a.length)]; },
  sample: function (a, n) { var c = a.slice(), o = []; while (o.length < n && c.length) o.push(c.splice(Math.floor(Math.random() * c.length), 1)[0]); return o; }
};
function rows(sql, db) { var r = E.lastResult(db.exec(sql)); return r ? r.values : []; }
// A generated task is accepted only if it is meaningful on the data: SELECT returns rows, a change really changes something
function valid(t) {
  var db = E.fresh();
  try {
    if (t.mode === 'tests') { var g = E.runWrite(t, t.sql); return g.ok; }
    if (t.mode === 'state') {
      var before; try { before = JSON.stringify(rows(t.check, db)); } catch (e) { before = 'missing'; } // e.g. a view that does not exist yet
      db.exec(t.sql);
      return JSON.stringify(rows(t.check, db)) !== before;
    }
    var v = rows(t.sql, db);
    return v.length > 0 && !(v.length === 1 && v[0].length === 1 && v[0][0] === null);
  } catch (e) { return false; } finally { db.close(); }
}
// keep the "gap closed" message visible on the next task
function flipOnly(v) { var i = v.indexOf('<div class="tv ok">🎉'); return i >= 0 ? v.slice(i) : ''; }
function newTask(topicId) {
  var tp = topicById(topicId), prev = ui.task && ui.task.q, t = null, src = null;
  for (var i = 0; i < 40; i++) {
    if (topicId === 'mix' && i % 8 === 0) { src = pickMixTopic(); tp = src; }
    var g = rnd.pick(tp.gens), c = g(rnd);
    if (src) c.src = src.id;
    c.mode = c.mode || 'select';
    if (c.q === prev && i < 39) continue;
    if (valid(c)) { t = c; break; }
  }
  var keep = ui.verdict && ui.verdict.indexOf('🎉') >= 0 ? flipOnly(ui.verdict) : '';
  if (!t) t = { q: 'Не удалось подобрать задачу — нажмите «Другая задача».', sql: 'SELECT 1', hint: '', mode: 'select' };
  t.ref = t.sql; // engine expects .ref
  ui.task = t; ui.code = ''; ui.hint = 0; ui.tries = 0; ui.solved = false; ui.verdict = keep; ui.out = '';
}

// ---------- Hints ----------
var KEEP = ('SELECT FROM WHERE AND OR NOT IN IS NULL LIKE BETWEEN ORDER BY GROUP HAVING LIMIT OFFSET ASC DESC DISTINCT AS JOIN LEFT RIGHT INNER FULL OUTER ON ' +
  'UNION ALL ANY EXISTS CASE WHEN THEN ELSE END INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE VIEW INDEX UNIQUE ALTER ADD COLUMN RENAME TO DROP PRIMARY KEY ' +
  'CHECK DEFAULT REFERENCES COUNT SUM AVG MIN MAX IFNULL COALESCE INTEGER TEXT REAL DECIMAL').split(' ');
var TABLES = TR.tables.map(function (t) { return t[0]; });
// Skeleton: keep keywords, functions, tables and short aliases; blank column names and values
function skeleton(sql) {
  return sql.replace(/'(?:[^']|'')*'|[A-Za-zА-Яа-яЁё_][\wА-Яа-яЁё]*|\d+(?:\.\d+)?/g, function (tok) {
    if (tok[0] === "'") return "'___'";
    if (/^\d/.test(tok)) return '___';
    if (KEEP.indexOf(tok.toUpperCase()) >= 0 || TABLES.indexOf(tok) >= 0 || tok.length <= 2) return tok;
    return '___';
  });
}
function expectedInfo(t) {
  if (t.mode !== 'select') return '';
  var db = E.fresh();
  try { var r = E.lastResult(db.exec(t.sql)); return r ? ' Должно получиться строк: ' + r.values.length + ', колонок: ' + r.columns.length + '.' : ''; }
  catch (e) { return ''; } finally { db.close(); }
}

// ---------- Checking ----------
function check() {
  if (ui.solved) return;
  var t = ui.task, sql = ui.code;
  if (!sql.trim()) { ui.verdict = bad('Сначала напишите запрос.'); return paint(); }
  ui.tries++;
  var r = E.runWrite(t, sql);
  if (r.ok && t.names) {
    var db = E.fresh();
    try {
      var res = E.lastResult(db.exec(sql)), got = res ? res.columns.map(function (c) { return c.toLowerCase(); }) : [];
      var miss = t.names.filter(function (n) { return got.indexOf(n.toLowerCase()) < 0; });
      if (miss.length) r = { ok: false, msg: 'Данные верные, но не хватает колонок с именами: ' + miss.join(', ') + '. Используйте AS.' };
    } catch (e) {} finally { db.close(); }
  }
  ui.out = t.mode === 'tests' ? '' : (r.error ? '' : E.tryRun(t, sql));
  if (r.ok) {
    ui.solved = true;
    var flip = finishTask(true);
    ui.verdict = '<div class="tv ok">✅ Верно!' + (ui.task.src ? ' Тема: ' + esc(topicById(ui.task.src).title) + '.' : '') + (ui.hint ? ' (с подсказкой — серия начнётся заново)' : '') + ' Следующая задача…</div>' + flipHtml(flip);
    paint();
    clearTimeout(ui.timer);
    ui.timer = setTimeout(function () { if (ui.screen === 'topic' && ui.solved) { newTask(ui.topic); render(); focusEditor(); } }, NEXT_DELAY);
  } else {
    ui.verdict = bad(r.msg);
    paint();
  }
}
function flipHtml(f) {
  var parts = String(f).split(':');
  if (parts[1]) {
    var name = esc(topicById(parts[1]).title);
    if (parts[0] === 'closed') return '<div class="tv ok">🎉 Пробел по теме «' + name + '» закрыт — отметка снята!</div>';
    if (parts[0] === 'opened') return '<div class="tv bad">⚠️ Тема «' + name + '» подзабылась — помечена 🔴. Повторите её отдельно.</div>';
  }
  if (f === 'closed') return '<div class="tv ok">🎉 Пробел по теме закрыт — отметка «подтянуть» снята!</div>';
  if (f === 'opened') return '<div class="tv bad">⚠️ Много ошибок и подсказок подряд — тема помечена «подтянуть». Перечитайте синтаксис выше.</div>';
  return '';
}
function bad(m) { return '<div class="tv bad">❌ ' + esc(m) + '</div>'; }
function run() {
  var t = ui.task;
  if (!ui.code.trim()) { ui.out = '<div class="err">Сначала напишите запрос.</div>'; return paint(); }
  if (t.mode === 'tests') {
    var db = E.fresh();
    try { db.exec('PRAGMA foreign_keys = ON;'); db.exec(ui.code); ui.out = '<div class="okmsg">Выполнено без ошибок. Нажмите «Проверить».</div>'; }
    catch (e) { ui.out = '<div class="err">Ошибка: ' + esc(e.message) + '</div>'; }
    finally { db.close(); }
  } else ui.out = E.tryRun(t, ui.code);
  paint();
}

// ---------- Rendering ----------
var KEYS = [['SELECT ', 'SELECT'], ['FROM ', 'FROM'], ['WHERE ', 'WHERE'], ['AND ', 'AND'], ['OR ', 'OR'], ['= ', '='], ['> ', '>'], ['< ', '<'],
  ["''", "' '"], ['()', '( )'], [', ', ','], ['* ', '*'], ['ORDER BY ', 'ORDER BY'], ['GROUP BY ', 'GROUP BY'], ['HAVING ', 'HAVING'], ['JOIN ', 'JOIN'], ['ON ', 'ON'],
  ['LIMIT ', 'LIMIT'], ['COUNT(*)', 'COUNT(*)'], ['IS NULL', 'IS NULL'], ['LIKE ', 'LIKE'], ['IN ()', 'IN'], ['DESC', 'DESC'], [';', ';']];
function keysHtml() { return '<div class="tkeys">' + KEYS.map(function (k, i) { return '<button type="button" data-trkey="' + i + '">' + esc(k[1]) + '</button>'; }).join('') + '</div>'; }

function plural(n, a, b, c) { var m = n % 10, k = n % 100; return m === 1 && k !== 11 ? a : m >= 2 && m <= 4 && (k < 12 || k > 14) ? b : c; }
function tile(t) {
  var s = tpeek(t.id), w = weakInfo(t.id), last = store().last === t.id;
  return '<button class="ttile' + (last ? ' last' : '') + (w.on ? ' weak' : '') + '" data-tr="topic" data-id="' + t.id + '"><b>' + (w.on ? '🔴 ' : w.closed ? '✅ ' : '') + esc(t.title) + '</b>' +
    '<span>' + (w.on ? 'подтянуть · ' + String(recSum(s)).replace('.', ',') + ' из ' + CLOSE_AT + ' баллов · ' : '') +
    (s.done ? 'решено ' + s.done + ' · точность ' + acc(s) : 'ещё не начинали') + '</span></button>';
}
function listHtml() {
  var st = store(), today = st.days[api.today()] || 0, groups = {}, order = [];
  TR.topics.forEach(function (t) { if (!groups[t.group]) { groups[t.group] = []; order.push(t.group); } groups[t.group].push(t); });
  var h = '<div class="card"><h2>🏋️ Тренажёр SQL</h2><p class="small">Выберите тему и решайте задачи подряд: верно — сразу следующая. Задачи генерируются случайно, поэтому не заканчиваются. ' +
    'Застряли — нажмите «Подсказка»: сначала намёк, потом скелет запроса, потом решение.</p>' +
    '<div class="trow"><span>Сегодня решено: <b>' + today + '</b></span><button class="btn" data-tr="ref">📖 Справочник синтаксиса</button></div></div>';
  var weak = TR.topics.filter(function (t) { return weakInfo(t.id).on; });
  var ms = tpeek('mix');
  h += '<div class="card tmix"><h2>🎲 Микс: все темы</h2><p class="small">Задачи из всех тем вперемешку, тема не подсказывается — тренирует память и умение выбрать нужную команду. ' +
    'Примерно каждая четвёртая задача — комбинированная (несколько команд сразу). Чаще попадаются темы, где недавно были ошибки. Ошибки в миксе снова помечают тему 🔴.' +
    (weak.length ? ' <b>Лучше начинать, когда закроете все метки (осталось: ' + weak.length + ').</b>' : ' <b>Все метки закрыты — самое время!</b>') + '</p>' +
    '<div class="trow"><span class="small muted">' + (ms.done ? 'решено ' + ms.done + ' · точность ' + acc(ms) + ' · рекорд серии ' + ms.best : 'ещё не начинали') + '</span>' +
    '<button class="btn primary" data-tr="topic" data-id="mix">Решать микс →</button></div></div>';
  var closed = TR.topics.filter(function (t) { var w = weakInfo(t.id); return !w.on && w.closed; });
  if (weak.length) h += '<div class="card tweakcard"><h2>🔴 Подтянуть: ' + weak.length + ' ' + plural(weak.length, 'тема', 'темы', 'тем') + '</h2>' +
    '<p class="small">Здесь темы с пробелами по итогам теста и темы, где в последних задачах много ошибок и подсказок. Отметка снимается сама, когда за последние ' + WINDOW + ' задач по теме наберёте ' + CLOSE_AT + ' баллов.</p>' +
    '<div class="tgrid">' + weak.map(tile).join('') + '</div>' +
    (closed.length ? '<p class="small">✅ Уже закрыто: ' + closed.map(function (t) { return esc(t.title); }).join(', ') + '</p>' : '') + '</div>';
  else if (closed.length) h += '<div class="card tweak ok">✅ Все пробелы закрыты: ' + closed.map(function (t) { return esc(t.title); }).join(', ') + '. Отличная работа!</div>';
  order.forEach(function (g) {
    h += '<h3>' + esc(g) + '</h3><div class="tgrid">' + groups[g].map(tile).join('') + '</div>';
  });
  return h;
}

function topicHtml() {
  var tp = topicById(ui.topic), s = tpeek(ui.topic), t = ui.task, today = store().days[api.today()] || 0;
  var h = '<p class="small"><a href="#" data-tr="list">← все темы</a></p>' +
    '<div class="card"><h2 style="margin-bottom:8px">' + esc(tp.title) + '</h2>' +
    '<div class="tstats"><div><b>' + s.streak + '</b><span>серия без подсказок</span></div><div><b>' + s.best + '</b><span>рекорд серии</span></div>' +
    '<div><b>' + acc(s) + '</b><span>с первой попытки</span></div><div><b>' + today + '</b><span>решено сегодня</span></div></div>' +
    weakBanner(ui.topic) + (ui.topic === 'mix' ? mixNote() : '') + syntaxHtml(tp, false) + tablesHtml() + '</div>';
  h += '<div class="card tcard' + (ui.solved ? ' solved' : '') + '">' +
    '<div class="small muted">' + modeNote(t) + '</div>' +
    '<div class="tq">' + esc(t.q) + '</div>' + keysHtml() +
    '<textarea id="trCode" class="tcode" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" placeholder="Пишите SQL здесь. Проверить — Cmd/Ctrl + Enter">' + esc(ui.code) + '</textarea>' +
    '<div class="btns"><button class="btn primary" data-tr="check">Проверить</button><button class="btn" data-tr="run">▶ Выполнить</button>' +
    '<button class="btn" data-tr="hint"' + (ui.hint >= 3 ? ' disabled' : '') + '>💡 Подсказка ' + Math.min(ui.hint + 1, 3) + '/3</button>' +
    '<button class="btn" data-tr="next">Другая задача →</button></div>' +
    '<div id="trHints">' + hintsHtml() + '</div><div id="trVerdict">' + ui.verdict + '</div><div class="out" id="trOut">' + ui.out + '</div></div>';
  return h;
}
function modeNote(t) {
  if (t.src) return '🎲 Тема скрыта — сами решите, какая команда нужна. ' + baseNote(t);
  return baseNote(t);
}
function baseNote(t) {
  if (t.mode === 'state') return 'Изменение данных — проверяется, как выглядит таблица после вашего запроса.';
  if (t.mode === 'tests') return 'Создание таблицы — проверка попробует вставить правильные и неправильные строки.';
  return t.ordered ? 'Порядок строк важен.' : 'Порядок строк и колонок не важен.';
}
function hintsHtml() {
  var t = ui.task, h = '';
  if (ui.hint >= 1) h += '<div class="th"><b>Подсказка 1.</b> ' + (t.src ? 'Тема: «' + esc(topicById(t.src).title) + '». ' : '') + esc(t.hint) + esc(expectedInfo(t)) + '</div>';
  if (ui.hint >= 2) h += '<div class="th"><b>Подсказка 2. Скелет запроса:</b><pre>' + esc(skeleton(t.sql)) + '</pre></div>';
  if (ui.hint >= 3) h += '<div class="th"><b>Решение</b> (бывают и другие верные варианты). Наберите его сами, не копируя:<pre>' + esc(t.sql) + ';</pre></div>';
  return h;
}
// Each table of the practice DB is shown with its real rows, so it can be read like a spreadsheet
var tableCache = {};
function tableData(name) {
  if (!tableCache[name]) { try { tableCache[name] = E.tryRun({ mode: 'select' }, 'SELECT * FROM ' + name); } catch (e) { return '<div class="small muted">База ещё загружается…</div>'; } }
  return tableCache[name];
}
function tablesHtml() {
  return '<details class="tsyn"><summary>🗂 Таблицы учебной базы</summary>' +
    '<p class="small muted">Нажмите на таблицу, чтобы увидеть все её строки. <span class="tnull">NULL</span> — значение не заполнено.</p>' +
    TR.tables.map(function (t) {
      return '<details class="ttab"><summary><code>' + t[0] + '</code> — ' + esc(t[1]) + '</summary>' +
        '<div class="small muted">' + esc(t[2]) + '</div><div class="tscroll">' + tableData(t[0]) + '</div></details>';
    }).join('') +
    '<p class="small">Эта же база для PostgreSQL и DBeaver: <a href="shop-postgres.sql" download>скачать shop-postgres.sql</a>.</p></details>';
}
function syntaxHtml(tp, open) {
  var s = tp.syntax; if (!s) return '';
  var h = '<details class="tsyn"' + (open ? ' open' : '') + '><summary>📖 Синтаксис: ' + esc(tp.title) + '</summary>' +
    '<pre>' + esc(s.syntax) + '</pre><table class="tparts">' + s.parts.map(function (p) { return '<tr><td><code>' + esc(p[0]) + '</code></td><td>' + esc(p[1]) + '</td></tr>'; }).join('') + '</table>';
  s.ex.forEach(function (x, i) {
    var key = tp.id + '_' + i, sb = ui.sandbox[key];
    h += '<div class="tex"><pre>' + esc(x) + '</pre><button class="btn small" data-tr="try" data-id="' + key + '">▶ Попробовать</button>' +
      (sb ? '<div class="tsand"><textarea class="tcode small" data-sb="' + key + '" spellcheck="false" autocapitalize="off" autocorrect="off">' + esc(sb.code) + '</textarea>' +
        '<div class="btns"><button class="btn small" data-tr="sbrun" data-id="' + key + '">▶ Выполнить</button><span class="small muted">Меняйте пример как хотите — база сбрасывается при каждом запуске.</span></div><div class="out">' + sb.out + '</div></div>' : '') + '</div>';
  });
  return h + (s.note ? '<p class="small tnote">⚠️ ' + esc(s.note) + '</p>' : '') + '</details>';
}
function refHtml() {
  var h = '<p class="small"><a href="#" data-tr="list">← все темы</a></p><div class="card"><h2>📖 Справочник синтаксиса SQL</h2><p class="small">Шаблон команды, что значит каждая часть, и примеры, которые можно запустить и поменять.</p>' +
    '<div class="tjump">' + TR.topics.map(function (t) { return '<a href="#" data-tr="jump" data-id="' + t.id + '">' + esc(t.title) + '</a>'; }).join('') + '</div></div>';
  TR.topics.forEach(function (t) {
    h += '<div class="card" id="ref_' + t.id + '">' + syntaxHtml(t, true) + '<div class="btns"><button class="btn small" data-tr="topic" data-id="' + t.id + '">Тренировать «' + esc(t.title) + '» →</button></div></div>';
  });
  return h;
}

function runSandbox(key) {
  var sb = ui.sandbox[key], db = E.fresh();
  try {
    var res = db.exec(sb.code), last = E.lastResult(res);
    sb.out = last ? E.tableHtml(last) : '<div class="okmsg">Выполнено без ошибок.</div>';
  } catch (e) { sb.out = '<div class="err">Ошибка: ' + esc(e.message) + '</div>'; }
  finally { db.close(); }
}

// Partial repaint of the task card so the textarea keeps focus and cursor
function paint() {
  if (!root) return;
  var v = root.querySelector('#trVerdict'), o = root.querySelector('#trOut'), hn = root.querySelector('#trHints');
  if (v) v.innerHTML = ui.verdict; if (o) o.innerHTML = ui.out; if (hn) hn.innerHTML = hintsHtml();
  var card = root.querySelector('.tcard'); if (card) card.classList.toggle('solved', ui.solved);
  var hb = root.querySelector('[data-tr="hint"]'); if (hb) { hb.disabled = ui.hint >= 3; hb.textContent = '💡 Подсказка ' + Math.min(ui.hint + 1, 3) + '/3'; }
}
function focusEditor() { var ta = root && root.querySelector('#trCode'); if (ta && window.innerWidth > 700) ta.focus(); }

function render() {
  if (!root) return;
  if (dbError) { root.innerHTML = '<div class="note warn">Не удалось запустить учебную базу (' + esc(dbError.message) + '). Откройте план в свежем Safari или Chrome.</div>'; return; }
  if (ui.screen === 'topic' && !ui.task) newTask(ui.topic);
  root.innerHTML = ui.screen === 'topic' ? topicHtml() : ui.screen === 'ref' ? refHtml() : listHtml();
}

function insertAtCursor(ta, text) {
  var s = ta.selectionStart, e = ta.selectionEnd, v = ta.value;
  ta.value = v.slice(0, s) + text + v.slice(e);
  // put the cursor inside quotes/brackets
  var back = (text === "''" || text === '()' || text === 'IN ()') ? 1 : 0;
  ta.selectionStart = ta.selectionEnd = s + text.length - back;
  ta.focus();
  ui.code = ta.value;
}

function onClick(e) {
  var k = e.target.closest ? e.target.closest('[data-trkey]') : null;
  if (k) { var ta = root.querySelector('#trCode'); if (ta) insertAtCursor(ta, KEYS[+k.getAttribute('data-trkey')][0]); return; }
  var b = e.target.closest ? e.target.closest('[data-tr]') : null; if (!b) return;
  var a = b.getAttribute('data-tr'), id = b.getAttribute('data-id');
  e.preventDefault();
  if (a === 'list') { clearTimeout(ui.timer); ui.screen = 'list'; render(); window.scrollTo(0, 0); }
  else if (a === 'ref') { ui.screen = 'ref'; render(); window.scrollTo(0, 0); }
  else if (a === 'topic') {
    clearTimeout(ui.timer);
    if (ui.topic !== id || !ui.task) { ui.topic = id; ui.task = null; }
    ui.screen = 'topic'; store().last = id; render(); window.scrollTo(0, 0); focusEditor();
  }
  else if (a === 'jump') { var el = document.getElementById('ref_' + id); if (el) el.scrollIntoView(); }
  else if (a === 'check') check();
  else if (a === 'run') run();
  else if (a === 'hint') { if (ui.hint < 3) { ui.hint++; if (tpeek(ui.topic).streak) { tstat(ui.topic).streak = 0; api.save(true); } paint(); } }
  else if (a === 'next') { clearTimeout(ui.timer); var f = ui.solved ? '' : finishTask(false); newTask(ui.topic); ui.verdict = flipHtml(f); render(); focusEditor(); }
  else if (a === 'try') {
    var p = id.split('_'), tp = topicById(p[0]);
    if (!ui.sandbox[id]) ui.sandbox[id] = { code: tp.syntax.ex[+p[1]], out: '' };
    runSandbox(id); var y = window.scrollY; render(); window.scrollTo(0, y);
  }
  else if (a === 'sbrun') { runSandbox(id); var y2 = window.scrollY; render(); window.scrollTo(0, y2); }
}
function onInput(e) {
  if (e.target.id === 'trCode') ui.code = e.target.value;
  var sb = e.target.getAttribute && e.target.getAttribute('data-sb');
  if (sb && ui.sandbox[sb]) ui.sandbox[sb].code = e.target.value;
}
function onKey(e) {
  if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey)) return;
  if (e.target.id === 'trCode') { e.preventDefault(); check(); }
  var sb = e.target.getAttribute && e.target.getAttribute('data-sb');
  if (sb) { e.preventDefault(); runSandbox(sb); var y = window.scrollY; render(); window.scrollTo(0, y); }
}

var css = '.trow{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}' +
  '.tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin-bottom:8px}' +
  '.ttile{text-align:left;font:inherit;color:var(--text);background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 12px;cursor:pointer}' +
  '.ttile:hover,.ttile.last{border-color:var(--accent)}.ttile b{display:block}.ttile span{font-size:12px;color:var(--muted)}' +
  '.tstats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px}.tstats div{background:var(--bg);border-radius:8px;padding:6px 8px}' +
  '.tstats b{display:block;font-size:20px;font-variant-numeric:tabular-nums}.tstats span{font-size:11px;color:var(--muted)}' +
  '@media(max-width:600px){.tstats{grid-template-columns:repeat(2,1fr)}}' +
  '.tq{font-weight:600;font-size:16px;margin:6px 0 10px}' +
  '.tcode{width:100%;min-height:120px;font:16px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:10px;resize:vertical}' +
  '.tcode.small{min-height:80px;font-size:14px}' +
  '.tkeys{display:flex;gap:5px;overflow-x:auto;padding-bottom:6px;margin-bottom:4px}' +
  '.tkeys button{flex:none;font:12px ui-monospace,Menlo,Consolas,monospace;padding:6px 9px;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--text);cursor:pointer}' +
  '.tcard.solved{border-color:var(--ok)}' +
  '.tmix{border-color:var(--accent)}.ttile.weak{border-left:4px solid #cf222e}.tweakcard{border-color:#cf222e}' +
  '.tweak{padding:8px 10px;border-radius:8px;margin-bottom:10px;font-size:14px}.tweak.on{background:var(--warn-soft);border-left:4px solid #cf222e}.tweak.ok{background:var(--ok-soft);border-left:4px solid var(--ok)}' +
  '.tweak .small{margin-top:4px}.tdots{display:inline-flex;gap:3px;vertical-align:middle;margin-left:4px}.tdots i{width:9px;height:9px;border-radius:50%;display:inline-block}' +
  '.tdots i.g{background:#2da44e}.tdots i.y{background:#d4a72c}.tdots i.r{background:#cf222e}' +
  '.tv{margin-top:10px;padding:8px 10px;border-radius:6px;font-size:14px}.tv.ok{color:var(--ok);background:var(--ok-soft)}.tv.bad{color:#cf222e;background:var(--warn-soft)}' +
  '.th{margin-top:10px;padding:8px 10px;border-radius:6px;background:var(--accent-soft);font-size:14px}' +
  '.th pre,.tsyn pre,.tex pre{background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:8px 10px;margin:6px 0;white-space:pre-wrap;font:13px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}' +
  '.tsyn{margin-top:8px}.tsyn summary{cursor:pointer;font-weight:600}' +
  '.tparts{border-collapse:collapse;font-size:13px;margin:6px 0}.tparts td{border-top:1px solid var(--line);padding:4px 8px 4px 0;vertical-align:top}.tparts td:first-child{white-space:nowrap}' +
  '.tex{margin:8px 0}.tsand{margin-top:6px}.tnote{color:var(--muted)}' +
  '.tjump{display:flex;flex-wrap:wrap;gap:6px}.tjump a{font-size:13px;border:1px solid var(--line);border-radius:12px;padding:2px 10px;text-decoration:none;color:var(--accent-strong)}' +
  '.out{margin-top:8px;font-size:13px;overflow-x:auto}.out .err{color:#cf222e;background:var(--warn-soft);border-radius:6px;padding:8px 10px;white-space:pre-wrap}.out .okmsg{color:var(--ok)}' +
  'table.res{border-collapse:collapse;font-size:13px;margin-top:4px}table.res th,table.res td{border:1px solid var(--line);padding:3px 8px;text-align:left;white-space:nowrap}' +
  '.ttab{margin:6px 0 6px 4px}.ttab summary{cursor:pointer}.tscroll{overflow-x:auto;max-width:100%}.tnull{color:var(--muted);font-style:italic}' +
  'table.res th{background:var(--bg)}table.res td.null{color:var(--muted);font-style:italic}';

window.Trainer = {
  mount: function (el, a) {
    api = a;
    if (!document.getElementById('trainerCss')) { var s = document.createElement('style'); s.id = 'trainerCss'; s.textContent = css; document.head.appendChild(s); }
    root = document.createElement('div');
    el.innerHTML = ''; el.appendChild(root);
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    root.addEventListener('keydown', onKey);
    if (!ui.topic && store().last && topicById(store().last)) ui.topic = store().last;
    if (dbError) return render();
    root.innerHTML = '<p class="muted">Загружаю учебную базу…</p>';
    var mine = root;
    initDb().then(function () { if (root === mine) render(); }, function () { if (root === mine) render(); });
  },
  // ---- used by the planner (lessons and the Today card) ----
  DAILY: 10,
  init: function (a) { api = a; },
  open: function (id) { if (!topicById(id)) return; clearTimeout(ui.timer); if (ui.topic !== id) { ui.topic = id; ui.task = null; } ui.screen = 'topic'; },
  home: function () { clearTimeout(ui.timer); ui.screen = 'list'; },
  title: function (id) { var t = topicById(id); return t ? t.title : id; },
  // goal of a lesson item: the topic has no red mark and at least 8 tasks are solved in it
  status: function (id) {
    var w = weakInfo(id), s = tpeek(id), pts = recSum(s);
    return { weak: w.on, closed: !!w.closed, done: s.done, points: pts, need: CLOSE_AT, met: !w.on && s.done >= CLOSE_AT };
  },
  weakIds: function () { return TR.topics.filter(function (t) { return weakInfo(t.id).on; }).map(function (t) { return t.id; }); },
  today: function () { return store().days[api.today()] || 0; },
  last: function () { return store().last; },
  // for tests
  _skeleton: function (s) { return skeleton(s); }, _valid: valid, _ui: ui
};
})();
