// Settings of the sales pipeline (sequence save_pipeline): the names and the percentages of its stages.
// The ids and the order never change: the opportunities and the views use them.

// Stages of the document pipeline:sales (NodeList, one element per stage), in their order: the server gives
// the nodes in any order.
function readStages(nodes) {
  function text(node, name) { return String(node.getElementsByTagName(name).item(0).getTextContent()); }
  var stages = [];
  for (var i = 0; i < nodes.getLength(); i++) {
    var node = nodes.item(i);
    stages.push({ id: text(node, 'id'), name: text(node, 'name'), order: Number(text(node, 'order')), probability: Number(text(node, 'probability')) });
  }
  return stages.sort(function (a, b) { return a.order - b.order; });
}

// Won is always 100 % and lost 0 %: only their names change.
function isClosedStage(id) {
  return /:(won|lost)$/.test(id);
}

// Stages to write. wanted: [{ id, name, probability }] sent by the app; a stage that is not sent stays as it is.
// Answers { refusal, stages }; refusal is empty when everything can be saved.
function changeStages(stages, wanted) {
  if (!stages.length) { return { refusal: 'pipeline_unknown', stages: [] }; }
  var byId = {}, refusal = '', names = [];
  wanted.forEach(function (stage) {
    byId[stage.id] = stage;
    if (!stages.some(function (known) { return known.id === stage.id; })) { refusal = 'stage_unknown'; }
  });
  var changed = stages.map(function (stage) {
    var asked = byId[stage.id];
    var name = asked ? String(asked.name || '').trim() : stage.name;
    var probability = stage.probability;
    if (asked && !isClosedStage(stage.id)) {
      if (!/^\d{1,3}$/.test(String(asked.probability)) || Number(asked.probability) > 100) { refusal = refusal || 'probability_invalid'; }
      probability = Number(asked.probability);
    }
    if (!name) { refusal = refusal || 'name_missing'; }
    if (names.indexOf(name.toLowerCase()) >= 0) { refusal = refusal || 'name_twice'; }
    names.push(name.toLowerCase());
    return { id: stage.id, name: name, order: stage.order, probability: probability };
  });
  return { refusal: refusal, stages: changed };
}

// Opportunities to write, from the rows of the view crm_server.open_deals_by_stage (NodeList): those whose
// copy of the name or of the percentage is not the one of their stage.
function dealChanges(rows, stages, now) {
  function text(row, name) {
    var node = row.getElementsByTagName(name).item(0);
    return node ? String(node.getTextContent()) : '';
  }
  var byId = {}, docs = [];
  stages.forEach(function (stage) { byId[stage.id] = stage; });
  for (var i = 0; i < rows.getLength(); i++) {
    var row = rows.item(i);
    var stage = byId[text(row, 'stageId')];
    if (stage && (text(row, 'stageLabel') !== stage.name || Number(text(row, 'probability')) !== stage.probability)) {
      docs.push({ _id: text(row, 'id'), stageLabel: stage.name, probability: stage.probability, updatedAt: now });
    }
  }
  return docs;
}
