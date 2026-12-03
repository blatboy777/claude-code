// Общий движок для теста и тренажёра: учебная база SQLite (sql.js) в браузере и проверка ответов.
(function () {
'use strict';
var SQL = null, BASE = null;
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function init(schema) {
  if (typeof initSqlJs !== 'function' || typeof WebAssembly !== 'object') return Promise.reject(new Error('нет поддержки WebAssembly'));
  return initSqlJs({ locateFile: function (f) { return 'vendor/' + f; } }).then(function (S) {
    SQL = S; var db = new S.Database(); db.exec(schema); BASE = db.export(); db.close();
  });
}
function freshDb() { return new SQL.Database(BASE); }
function lastResult(res) { return res && res.length ? res[res.length - 1] : null; }
function norm(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return String(Math.round(v * 100) / 100);
  return String(v).trim();
}
function compare(user, ref, ordered) {
  // sql.js returns no result object for a SELECT that matched zero rows
  if (!user) return ref.values.length ? { ok: false, msg: 'Запрос выполнился, но вернул 0 строк, а ожидалось ' + ref.values.length + '.' } : { ok: true, msg: 'Результат совпал с эталоном.' };
  if (user.columns.length !== ref.columns.length)
    return { ok: false, msg: 'Ожидалось колонок: ' + ref.columns.length + ', у вас: ' + user.columns.length + '.' };
  var r = sameRows(user.values, ref.values, ordered, false);
  if (r.ok) return { ok: true, msg: 'Результат совпал с эталоном.' };
  // the task never fixes column order, so the same values in another column order count as correct
  if (sameRows(user.values, ref.values, ordered, true).ok) return { ok: true, msg: 'Верно (колонки в другом порядке — это допустимо).' };
  return r;
}
function sameRows(uv, rv, ordered, anyColOrder) {
  var row = function (r) { var x = r.map(norm); if (anyColOrder) x.sort(); return JSON.stringify(x); };
  var a = uv.map(row), b = rv.map(row);
  if (a.length !== b.length) return { ok: false, msg: 'Ожидалось строк: ' + b.length + ', у вас: ' + a.length + '.' };
  if (!ordered) { a.sort(); b.sort(); }
  for (var i = 0; i < a.length; i++) if (a[i] !== b[i])
    return { ok: false, msg: ordered && a.slice().sort().join() === b.slice().sort().join() ? 'Строки верные, но порядок другой.' : 'Строки отличаются от ожидаемых.' };
  return { ok: true };
}
function runWrite(q, sql) {
  if (!sql || !sql.trim()) return { ok: false, msg: 'Нет ответа.' };
  var db, ref;
  try {
    if (q.mode === 'select') {
      db = freshDb(); ref = freshDb();
      var u; try { u = lastResult(db.exec(sql)); } catch (e) { return { ok: false, msg: 'Ошибка базы: ' + e.message, error: true }; }
      return compare(u, lastResult(ref.exec(q.ref)), q.ordered);
    }
    if (q.mode === 'state') {
      db = freshDb(); ref = freshDb();
      try { db.exec(sql); } catch (e) { return { ok: false, msg: 'Ошибка базы: ' + e.message, error: true }; }
      ref.exec(q.ref);
      var uc; try { uc = lastResult(db.exec(q.check)); } catch (e) { return { ok: false, msg: 'После вашего запроса проверка не выполнилась: ' + e.message }; }
      // an empty check result (e.g. after DROP VIEW) comes back as null
      var rc = lastResult(ref.exec(q.check)) || { columns: uc ? uc.columns : [], values: [] };
      var r = rc.values.length || uc ? compare(uc || { columns: rc.columns, values: [] }, rc, false) : { ok: true };
      if (!r.ok) r.msg = 'Данные после выполнения отличаются от ожидаемых. ' + r.msg;
      else r.msg = 'Данные после выполнения совпали с эталоном.';
      return r;
    }
    if (q.mode === 'tests') {
      db = freshDb(); db.exec('PRAGMA foreign_keys = ON;');
      try { db.exec(sql); } catch (e) { return { ok: false, msg: 'Ошибка базы при создании: ' + e.message, error: true }; }
      var failed = [];
      q.tests.forEach(function (t) {
        var passed;
        if (t.rows !== undefined) {
          try { var rr = lastResult(db.exec(t.sql)); passed = (rr ? rr.values.length : 0) === t.rows; } catch (e) { passed = false; }
        } else {
          var okRun = true; try { db.exec(t.sql); } catch (e) { okRun = false; }
          passed = okRun === t.ok;
        }
        if (!passed) failed.push(t.d);
      });
      return failed.length ? { ok: false, msg: 'Не выполнено: ' + failed.join('; ') + '.', failed: failed }
        : { ok: true, msg: 'Все проверки ограничений пройдены.' };
    }
  } finally { if (db) db.close(); if (ref) ref.close(); }
}
function tableHtml(res, cap) {
  if (!res) return '<div class="okmsg">Выполнено без ошибок.</div>';
  var h = (cap ? '<div class="small muted">' + cap + '</div>' : '') + '<table class="res"><tr>' +
    res.columns.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>';
  res.values.slice(0, 50).forEach(function (r) {
    h += '<tr>' + r.map(function (v) { return v === null ? '<td class="null">NULL</td>' : '<td>' + esc(v) + '</td>'; }).join('') + '</tr>';
  });
  return h + '</table><div class="small muted">Строк: ' + res.values.length + '</div>';
}
function tryRun(q, sql) {
  var db = freshDb();
  try {
    if (q.mode === 'tests') db.exec('PRAGMA foreign_keys = ON;');
    var res = lastResult(db.exec(sql));
    if (q.mode === 'state') return tableHtml(lastResult(db.exec(q.check)), 'Так выглядят данные после вашего запроса:');
    if (q.mode === 'tests') return '<div class="okmsg">Выполнено без ошибок. Ограничения проверятся при завершении теста.</div>';
    return tableHtml(res);
  } catch (e) { return '<div class="err">Ошибка: ' + esc(e.message) + '</div>'; }
  finally { db.close(); }
}


window.SqlEngine = { init: init, fresh: freshDb, lastResult: lastResult, runWrite: runWrite, tryRun: tryRun, tableHtml: tableHtml, esc: esc };
})();
