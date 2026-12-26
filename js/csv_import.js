// Shared by the import_* sequences: turns the lines read by a Read CSV step into CRM documents.

include("js/teams.js");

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

// Adds the fields common to every CRM document. The rights (~c8oAcl) are not written here:
// the server sets them from the user signed in to the session (transaction PostBulkDocuments).
function csvDocs(rows, type, account) {
  if (!account) { throw new Error('owner is required: it owns the imported documents'); }
  for (var i = 0; i < rows.length; i++) {
    var doc = rows[i];
    doc._id = doc.id;
    delete doc.id;
    // The column teamId is the team of the company. In the app the server gives the group itself
    // (sequence share_documents); here it is written at once with the document. The team stays
    // written on the records where the user chooses it: the company and the lead.
    if (doc.teamId) {
      doc.c8oGrp = teamGroup(doc.teamId);
      if (type !== 'company' && type !== 'lead') { delete doc.teamId; }
    }
    doc.type = type;
    doc.ownerId = String(account);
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

// Gives its lines and its amounts to a quote, an order, an invoice or a subscription,
// with the same rounding as the forms of the app (quoteTotals).
function csvPrice(doc, lines) {
  function cents(value) { return Math.round(value * 100) / 100; }
  doc.contactId = doc.contactId || '';
  doc.dealId = doc.dealId || '';
  doc.currency = 'EUR';
  doc.lines = lines || [];
  doc.subtotal = cents(doc.lines.reduce(function (sum, line) { return sum + line.amount; }, 0));
  var net = cents(doc.subtotal * (1 - doc.discountPercent / 100) + doc.fees);
  doc.taxAmount = cents(net * doc.taxPercent / 100);
  doc.total = cents(net + doc.taxAmount);
}
