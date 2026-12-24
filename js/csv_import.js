// Shared by the import_* sequences: turns the lines read by a Read CSV step into CRM documents.

// Day on which the dates of dataset/*.csv were written. The import moves every date
// by the number of days elapsed since, so that the demo data always look recent.
var CSV_REFERENCE_DATE = '2026-12-24';

function csvShiftDays() {
  var today = new Date().toISOString().slice(0, 10);
  var from = new Date(CSV_REFERENCE_DATE + 'T00:00:00Z').getTime();
  return Math.round((new Date(today + 'T00:00:00Z').getTime() - from) / 86400000);
}

function csvDate(value, days) {
  var short = value.length === 10;
  var d = new Date(short ? value + 'T00:00:00Z' : value);
  d.setUTCDate(d.getUTCDate() + days);
  return short ? d.toISOString().slice(0, 10) : d.toISOString();
}

// lines: NodeList of the <line> elements. Empty cells are left out.
// spec: names of the columns to convert, { numbers: [], booleans: [], dates: [] }.
function csvRows(lines, spec) {
  var kinds = {};
  var kind, i;
  for (kind in spec) {
    for (i = 0; i < spec[kind].length; i++) { kinds[spec[kind][i]] = kind; }
  }
  var days = csvShiftDays();
  var rows = [];
  for (i = 0; i < lines.getLength(); i++) {
    var row = {};
    for (var cell = lines.item(i).getFirstChild(); cell !== null; cell = cell.getNextSibling()) {
      if (cell.getNodeType() !== 1) { continue; }
      var name = String(cell.getNodeName());
      var text = String(cell.getTextContent()).trim();
      if (text === '') { continue; }
      kind = kinds[name];
      if (kind === 'numbers') { row[name] = Number(text); }
      else if (kind === 'booleans') { row[name] = text === 'true'; }
      else if (kind === 'dates') { row[name] = csvDate(text, days); }
      else { row[name] = text; }
    }
    rows.push(row);
  }
  return rows;
}

// Adds the fields common to every CRM document. The account owns the documents: without
// ownerId and ~c8oAcl the FullSync replication would not send them to the application.
function csvDocs(rows, type, account) {
  if (!account) { throw new Error('owner is required: it owns the imported documents'); }
  for (var i = 0; i < rows.length; i++) {
    var doc = rows[i];
    doc._id = doc.id;
    delete doc.id;
    if (doc.teamId) {
      doc.teamIds = [doc.teamId];
      delete doc.teamId;
    }
    doc.type = type;
    doc.ownerId = String(account);
    doc['~c8oAcl'] = String(account);
    doc.deleted = false;
    doc.schemaVersion = 1;
  }
  return rows;
}

function csvGroupBy(rows, key) {
  var groups = {};
  for (var i = 0; i < rows.length; i++) {
    var value = rows[i][key];
    delete rows[i][key];
    if (!groups[value]) { groups[value] = []; }
    groups[value].push(rows[i]);
  }
  return groups;
}
