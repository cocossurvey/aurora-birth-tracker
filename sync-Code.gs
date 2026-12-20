/**
 * @OnlyCurrentDoc
 * Aurora Birth Tracker sync.
 * Bound to a Google Sheet. Deploy as a web app: Execute as "Me", access "Anyone".
 * Each row is one record: family code, record id, last-updated time, JSON.
 * A phone posts its changes and gets back every record for its family code.
 */
function doPost(e) {
  var out;
  try {
    var body = JSON.parse(e.postData.contents);
    out = handle_(String(body.code || ''), body.changes || []);
  } catch (err) {
    out = {ok: false, error: String(err)};
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ok: true, app: 'Aurora Birth Tracker sync'}))
    .setMimeType(ContentService.MimeType.JSON);
}

function handle_(code, changes) {
  if (!/^[a-z0-9-]{6,40}$/.test(code)) return {ok: false, error: 'bad code'};
  if (changes.length > 500) return {ok: false, error: 'too many changes'};
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(['code', 'id', 'updated', 'json']);
    var last = sheet.getLastRow();
    var rows = last > 1 ? sheet.getRange(2, 1, last - 1, 4).getValues() : [];
    var index = {}, records = {};
    rows.forEach(function (r, i) {
      if (r[0] !== code) return;
      index[r[1]] = i + 2;
      try { records[r[1]] = JSON.parse(r[3]); } catch (err) {}
    });
    changes.forEach(function (c) {
      if (!c || typeof c.id !== 'string' || !/^[a-z0-9]{1,24}$/.test(c.id)) return;
      var json = JSON.stringify(c);
      if (json.length > 2000) return;
      var updated = Number(c.updated) || 0;
      var have = records[c.id];
      if (have && Number(have.updated) >= updated) return;
      if (index[c.id]) {
        sheet.getRange(index[c.id], 3, 1, 2).setValues([[updated, json]]);
      } else {
        sheet.appendRow([code, c.id, updated, json]);
        index[c.id] = sheet.getLastRow();
      }
      records[c.id] = c;
    });
    return {ok: true, now: Date.now(), records: Object.keys(records).map(function (k) { return records[k]; })};
  } finally {
    lock.releaseLock();
  }
}
