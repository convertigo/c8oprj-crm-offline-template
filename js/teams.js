// Sharing by team. The app writes one field only: teamId, on a root record (company or lead).
// The server gives the same FullSync group (c8oGrp) to this record and to every record below it.

// Group of the server for a team: 'team:sales-fr' gives 'crm-sales-fr'. No team, no group: the
// record stays private to its owner.
function teamGroup(teamId) {
  return teamId ? 'crm-' + String(teamId).replace(/^team:/, '') : '';
}

// The walk reads the view access_links until it knows everything about the received records:
// first up, from parent to parent, to find the root record; then down, to every record below.
//   while (walk.keys.length) { read the view with walk.keys; walkRows(walk, rows); }
function accessWalk(ids) {
  var walk = { start: ids, links: {}, targets: {}, asked: {}, goingDown: false, keys: [] };
  walkAsk(walk, ids);
  return walk;
}

function walkAsk(walk, ids) {
  var side = walk.goingDown ? 1 : 0;
  walk.keys = [];
  for (var i = 0; i < ids.length; i++) {
    var mark = side + ' ' + ids[i];
    if (ids[i] && !walk.asked[mark]) {
      walk.asked[mark] = true;
      walk.keys.push([ids[i], side]);
    }
  }
}

// rows: NodeList, one element per row of the view.
function walkRows(walk, rows) {
  function text(row, name) {
    var node = row.getElementsByTagName(name).item(0);
    return node ? String(node.getTextContent()) : '';
  }
  var next = [];
  for (var i = 0; i < rows.getLength(); i++) {
    var row = rows.item(i);
    var id = text(row, 'id');
    var link = { root: text(row, 'root') === 'true', parent: text(row, 'parent'), team: text(row, 'team'), group: text(row, 'group'),
      owner: text(row, 'owner'), editor: text(row, 'editor') };
    walk.links[id] = link;
    if (walk.goingDown) { walk.targets[id] = true; }
    next.push(walk.goingDown ? id : link.parent);
  }
  walkAsk(walk, next);
  if (!walk.keys.length && !walk.goingDown) {
    walk.goingDown = true;
    for (var j = 0; j < walk.start.length; j++) {
      if (walk.links[walk.start[j]]) { walk.targets[walk.start[j]] = true; }
    }
    walkAsk(walk, walk.start);
  }
}

// Group a record must have: the one of the team of its root record.
function walkGroup(walk, id) {
  for (var level = 0; walk.links[id] && level < 10; level++) {
    if (walk.links[id].root) { return teamGroup(walk.links[id].team); }
    id = walk.links[id].parent;
  }
  return '';
}

// Documents to write: only the records whose group is wrong, with their _id and:
// - c8oGrp: the group of the team;
// - ~c8oAcl: the server gives a record to the last user who changed it. A member of the team that
//   the record leaves could still read it: it goes back to its owner (ownerId).
// A team that loses records gets their ids and the date in a document of its group only,
// 'withdrawals:<team>': the devices of its members still have a copy of these records, and those
// that lost the access rebuild their local database (StartSync). A record that leaves with its
// parent is not listed: the parent is enough.
function walkChanges(walk, now) {
  var docs = [], lost = {}, lists = {};
  for (var id in walk.targets) {
    var link = walk.links[id], group = walkGroup(walk, id);
    if (link.group === group) { continue; }
    var doc = { _id: id, c8oGrp: group };
    if (link.owner && link.editor && link.owner !== link.editor) { doc['~c8oAcl'] = link.owner; }
    docs.push(doc);
    if (link.group) { lost[id] = link; }
  }
  for (var lostId in lost) {
    var left = lost[lostId], parent = lost[left.parent];
    if (parent && parent.group === left.group) { continue; }
    var list = lists[left.group];
    if (!list) {
      list = lists[left.group] = { _id: 'withdrawals:' + String(left.group).replace(/^crm-/, ''),
        type: 'withdrawals', c8oGrp: left.group, '~c8oAcl': left.owner || left.editor, records: {} };
    }
    list.records[lostId] = now;
  }
  for (var name in lists) { docs.push(lists[name]); }
  return docs;
}

// Request received by save_team. Answers the reason of a refusal, or '' when it is accepted.
var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function checkTeam(name, members, admin) {
  if (!name) { return 'name_missing'; }
  for (var i = 0; i < members.length; i++) { if (!EMAIL.test(members[i])) { return 'member_invalid'; } }
  return members.indexOf(admin) < 0 ? 'admin_missing' : '';
}

function uniqueNames(list) {
  return list.map(function (name) { return String(name).trim(); })
    .filter(function (name, i, all) { return name && all.indexOf(name) === i; });
}

// Who joins the team, who leaves it, and which of those who leave are in no other team any more.
// before: users of the group on the server. It is the reference: a member of the CRM could change
// the team document, but never the groups. The document (known) counts too: it is written only when
// every right was written, so after a failure the next call does the missing part again.
// The administrator always stays in the group crm.
function teamMembers(teams, id, before, wanted, admin) {
  var elsewhere = {}, known = [];
  elsewhere[admin] = true;
  teams.forEach(function (team) {
    if (team.id === id) { known = team.members; }
    else if (!team.deleted) { team.members.forEach(function (name) { elsewhere[name] = true; }); }
  });
  var leaving = uniqueNames(before.concat(known)).filter(function (name) { return wanted.indexOf(name) < 0; });
  return {
    joining: wanted.filter(function (name) { return before.indexOf(name) < 0 || known.indexOf(name) < 0; }),
    leaving: leaving,
    leavingCrm: leaving.filter(function (name) { return !elsewhere[name]; })
  };
}

// Texts of a NodeList as an array; the items of a JSON array may be one level below.
function nodeTexts(nodes) {
  var texts = [];
  for (var i = 0; i < nodes.getLength(); i++) {
    var items = nodes.item(i).getElementsByTagName('*');
    for (var j = 0; j < items.getLength(); j++) { texts.push(String(items.item(j).getTextContent())); }
    if (!items.getLength()) { texts.push(String(nodes.item(i).getTextContent())); }
  }
  return uniqueNames(texts);
}

// Every team, from the rows of the view crm_server.teams (NodeList).
function readTeams(rows) {
  var teams = [];
  for (var i = 0; i < rows.getLength(); i++) {
    var row = rows.item(i);
    teams.push({
      id: String(row.getElementsByTagName('id').item(0).getTextContent()),
      members: nodeTexts(row.getElementsByTagName('members')),
      deleted: String(row.getElementsByTagName('deleted').item(0).getTextContent()) === 'true'
    });
  }
  return teams;
}

// Documents to give back to their owner, from the rows of the view crm_server.changed_by_member.
function ownersBack(rows) {
  var docs = [];
  for (var i = 0; i < rows.getLength(); i++) {
    docs.push({
      _id: String(rows.item(i).getElementsByTagName('id').item(0).getTextContent()),
      '~c8oAcl': String(rows.item(i).getElementsByTagName('value').item(0).getTextContent())
    });
  }
  return docs;
}
