// Gives its own names to an application imported from the CrmHub template: database, groups, lock and
// browser keys. Run once on the fresh copy, by a temporary private sequence: see references/start.md.
// It changes the objects of the project in memory; project-save then writes them.
//
//   renameCopy('SiteCheck', 'sitecheck', true)    counts, changes nothing
//   renameCopy('SiteCheck', 'sitecheck', false)   changes
//
// Before it, the connector itself is renamed with databaseobject-rename.

// The rules, on one text. project: name of the copy. base: name of its connector, so of its database.
function renameText(text, project, base) {
  return String(text)
    // the connector, by its full name; crm_core, crm_status and the like are not concerned
    .replace(new RegExp('\\b(?:CrmHub|' + project + ')\\.crm\\b', 'g'), project + '.' + base)
    // the database, in the reads of the pages, then alone; crm:setup is a document and keeps its name
    .replace(/fs:(\\?\/\\?\/)crm\./g, 'fs:$1' + base + '.')
    .replace(/plain:crm(?![\w:.\-])/g, 'plain:' + base)
    .replace(/(\\?['"])crm\1/g, '$1' + base + '$1')
    // the keys of the browser
    .replace(/\bcrm-(last-user|groups-|withdrawn-|refused|team-notice|texts-)/g, base + '-$1')
    // the groups of the teams (js/teams.js) and the lock (js/server_lock.js)
    .replace(/'crm-'/g, "'" + base + "-'")
    .replace(/'crm-sales-fr'/g, "'" + base + "-sales-fr'")
    .replace(/\/\^crm-\//g, '/^' + base + '-/')
    .replace(/\bCrmHub\.received_documents\b/g, project + '.received_documents')
    // the title of the pages, in the dictionaries
    .replace(/("Title_for_Page"\s*:\s*")CrmHub"/g, '$1' + project + '"')
    // the title of the menu, in the page
    .replace(/^CrmHub$/, project);
}

function renameCopy(projectName, base, dryRun) {
  var Engine = Packages.com.twinsoft.convertigo.engine.Engine;
  var Introspector = Packages.com.twinsoft.convertigo.engine.util.CachedIntrospector;
  var FileUtils = Packages.org.apache.commons.io.FileUtils;
  var result = { project: projectName, database: base, dryRun: dryRun !== false, changed: 0, objects: {}, files: [], left: [], errors: [] };

  var project = Engine.theApp.databaseObjectsManager.getOriginalProjectByName(projectName, false);
  if (project == null) { result.errors.push('unknown project'); return JSON.stringify(result); }
  if (!/^[a-z][a-z0-9_]*$/.test(base)) { result.errors.push('the name of a database has only a-z, 0-9 and _'); return JSON.stringify(result); }
  if (!result.dryRun) {
    if (projectName === 'CrmHub' || base === 'crm') { result.errors.push('refused: this is the template, not a copy'); return JSON.stringify(result); }
    if (project.getConnectorByName(base) == null) { result.errors.push('rename the connector first'); return JSON.stringify(result); }
  }

  function note(dbo, property) {
    var key = String(dbo.getClass().getSimpleName()) + '.' + property;
    result.objects[key] = (result.objects[key] || 0) + 1;
    result.changed++;
  }

  function change(dbo) {
    // An action or an element of a page: this method also drops its copy in memory.
    if (dbo instanceof Packages.com.twinsoft.convertigo.beans.ngx.components.UIDynamicElement) {
      var data = String(dbo.getBeanData());
      var next = renameText(data, projectName, base);
      if (next !== data) {
        note(dbo, 'beanData');
        if (!result.dryRun) {
          dbo.updateSmartSource(java.util.regex.Pattern.quote(data), java.util.regex.Matcher.quoteReplacement(next));
        }
      }
    }
    var properties = Introspector.getBeanInfo(dbo.getClass()).getPropertyDescriptors();
    for (var i = 0; i < properties.length; i++) {
      var name = String(properties[i].getName());
      var getter = properties[i].getReadMethod();
      var setter = properties[i].getWriteMethod();
      if (getter == null || setter == null || name === 'name' || name === 'comment' || name === 'beanData' || name === 'databaseName') { continue; }
      var value = getter.invoke(dbo, []);
      if (value == null) { continue; }
      var kind = String(value.getClass ? value.getClass().getSimpleName() : 'String');
      var before = kind === 'MobileSmartSourceType' ? String(value.getSmartValue())
        : kind === 'FormatedContent' ? String(value.getString()) : String(value);
      var after = renameText(before, projectName, base);
      // a name of the template that no rule knows: to change by hand
      if (projectName !== 'CrmHub' && /\bCrmHub\b/.test(after)) { result.left.push(String(dbo.getQName()) + ' ' + name); }
      if (after === before) { continue; }
      if (kind !== 'String' && kind !== 'MobileSmartSourceType' && kind !== 'FormatedContent') {
        result.left.push(String(dbo.getQName()) + ' ' + name + ' (' + kind + ')');
        continue;
      }
      note(dbo, name);
      if (result.dryRun) { continue; }
      var text = new java.lang.String(after);
      if (kind === 'MobileSmartSourceType') {
        var source = value.clone();
        source.setSmartValue(text);
        setter.invoke(dbo, [source]);
      } else if (kind === 'FormatedContent') {
        setter.invoke(dbo, [new Packages.com.twinsoft.convertigo.beans.common.FormatedContent(text)]);
      } else {
        setter.invoke(dbo, [text]);
      }
      dbo.hasChanged = true;
    }
  }

  function walk(dbo) {
    try { change(dbo); } catch (e) { result.errors.push(String(dbo.getQName()) + ': ' + e); }
    var children = dbo.getDatabaseObjectChildren();
    for (var i = 0; i < children.size(); i++) { walk(children.get(i)); }
  }

  function rewrite(folder, extension) {
    var list = new java.io.File(project.getDirPath(), folder).listFiles();
    for (var i = 0; list != null && i < list.length; i++) {
      if (!list[i].isFile() || !String(list[i].getName()).endsWith(extension)) { continue; }
      var before = String(FileUtils.readFileToString(list[i], 'UTF-8'));
      var after = renameText(before, projectName, base);
      if (after === before) { continue; }
      result.files.push(folder + '/' + String(list[i].getName()));
      if (!result.dryRun) { FileUtils.writeStringToFile(list[i], new java.lang.String(after), 'UTF-8'); }
    }
  }

  walk(project);
  rewrite('js', '.js');
  rewrite('DisplayObjects/mobile/assets/i18n', '.json');
  if (!result.dryRun) { project.hasChanged = true; }
  return JSON.stringify(result);
}
