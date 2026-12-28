// Turns a copied object (page, sequence, shared component) into the one of another entity: replaces words
// in the names, the texts and the expressions of the object and of everything below it.
// Called by a temporary private sequence: see references/recipes.md. The objects change in memory;
// project-save then writes them.
//
//   copyWords('App.Application.NgxApp.pg:Sites', { Companies: 'Sites', company: 'site' }, true)   counts
//   copyWords('App.Application.NgxApp.pg:Sites', { Companies: 'Sites', company: 'site' }, false)  changes
//   showWords('App.Application.NgxApp.pg:Sites', 'contact|deal')   the values that hold a word, one per line

function readProperty(dbo, descriptor) {
  var getter = descriptor.getReadMethod();
  var setter = descriptor.getWriteMethod();
  var name = String(descriptor.getName());
  if (getter == null || setter == null || name === 'name' || name === 'beanData') { return null; }
  var value = getter.invoke(dbo, []);
  if (value == null) { return null; }
  var kind = String(value.getClass ? value.getClass().getSimpleName() : 'String');
  if (kind !== 'String' && kind !== 'MobileSmartSourceType' && kind !== 'FormatedContent') { return null; }
  var text = kind === 'MobileSmartSourceType' ? value.getSmartValue() : kind === 'FormatedContent' ? value.getString() : value;
  return { name: name, kind: kind, value: value, setter: setter, text: String(text == null ? '' : text) };
}

function eachObject(root, action) {
  action(root);
  var children = root.getDatabaseObjectChildren();
  for (var i = 0; i < children.size(); i++) { eachObject(children.get(i), action); }
}

function findObject(qname) {
  return Packages.com.twinsoft.convertigo.engine.Engine.theApp.databaseObjectsManager.getDatabaseObjectByQName(qname);
}

function descriptorsOf(dbo) {
  return Packages.com.twinsoft.convertigo.engine.util.CachedIntrospector.getBeanInfo(dbo.getClass()).getPropertyDescriptors();
}

function copyWords(qname, words, dryRun) {
  var result = { qname: qname, dryRun: dryRun !== false, renamed: 0, changed: 0, errors: [] };
  var root = findObject(qname);
  if (root == null) { result.errors.push('unknown object'); return JSON.stringify(result); }
  // One pass, the longest words first: a text already replaced is not replaced again.
  var keys = Object.keys(words).sort(function (a, b) { return b.length - a.length; });
  var pattern = new RegExp(keys.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }).join('|'), 'g');
  function replace(text) { return String(text).replace(pattern, function (m) { return words[m]; }); }

  eachObject(root, function (dbo) {
    try {
      if (dbo instanceof Packages.com.twinsoft.convertigo.beans.ngx.components.UIDynamicElement) {
        var data = String(dbo.getBeanData());
        var next = replace(data);
        if (next !== data) {
          result.changed++;
          if (!result.dryRun) {
            dbo.updateSmartSource(java.util.regex.Pattern.quote(data), java.util.regex.Matcher.quoteReplacement(next));
          }
        }
      }
      var list = descriptorsOf(dbo);
      for (var i = 0; i < list.length; i++) {
        var p = readProperty(dbo, list[i]);
        if (p == null) { continue; }
        var after = replace(p.text);
        if (after === p.text) { continue; }
        result.changed++;
        if (result.dryRun) { continue; }
        var text = new java.lang.String(after);
        if (p.kind === 'MobileSmartSourceType') {
          var source = p.value.clone();
          source.setSmartValue(text);
          p.setter.invoke(dbo, [source]);
        } else if (p.kind === 'FormatedContent') {
          p.setter.invoke(dbo, [new Packages.com.twinsoft.convertigo.beans.common.FormatedContent(text)]);
        } else {
          p.setter.invoke(dbo, [text]);
        }
        dbo.hasChanged = true;
      }
      var name = String(dbo.getName());
      var newName = replace(name);
      if (dbo !== root && newName !== name) {
        result.renamed++;
        if (!result.dryRun) { dbo.setName(newName); dbo.hasChanged = true; }
      }
    } catch (e) { result.errors.push(String(dbo.getQName()) + ': ' + e); }
  });
  return JSON.stringify(result);
}

function showWords(qname, search) {
  var root = findObject(qname);
  if (root == null) { return 'unknown object'; }
  var pattern = new RegExp(search);
  var start = String(root.getQName()).length + 1;
  var lines = [];
  eachObject(root, function (dbo) {
    var path = String(dbo.getQName()).substring(start);
    if (dbo instanceof Packages.com.twinsoft.convertigo.beans.ngx.components.UIDynamicElement) {
      var data = JSON.parse(String(dbo.getBeanData())).properties || {};
      for (var key in data) {
        var v = data[key] && data[key].value;
        if (typeof v === 'string' && v && pattern.test(v)) { lines.push(path + ' [' + key + '] ' + v); }
      }
    }
    var list = descriptorsOf(dbo);
    for (var i = 0; i < list.length; i++) {
      var p = readProperty(dbo, list[i]);
      if (p != null && pattern.test(p.text)) { lines.push(path + ' [' + p.name + '] ' + p.text); }
    }
  });
  return lines.join('\n');
}
