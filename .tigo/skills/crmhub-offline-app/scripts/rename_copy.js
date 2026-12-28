// Gives its own names to an application imported from the CrmHub template: database, groups, lock, browser
// keys, and every name or text that says "CRM" (sequences, design documents, marker, styles). Run once on
// the fresh copy, by a temporary private sequence: see references/start.md.
// It changes the objects of the project in memory; project-save then writes them.
//
//   renameCopy('SiteCheck', 'sitecheck', true)    counts, changes nothing
//   renameCopy('SiteCheck', 'sitecheck', false)   changes
//   findCrm('SiteCheck', 'sitecheck')             what still says "CRM", at any time; changes nothing
//   writeReadme('SiteCheck')                      readme.md and project.md, made again from the comments
//   moveMarker('SiteCheck', 'sitecheck', false)   a database already prepared under the old names: see start.md
//
// Before it, the connector itself is renamed with databaseobject-rename.

// Names of the template that say "CRM", and their names in a copy.
var NAMES = {
  crm_core: 'app_views', crm_server: 'server_views',
  init_crm: 'init_database', setup_crm: 'setup_database', crm_status: 'database_status', InitCrm: 'InitDatabase',
  crmInitialized: 'databaseInitialized', crmGroup: 'appGroup', crmGroups: 'appGroups', CrmGroup: 'AppGroup',
  leavingCrm: 'leavingApp', LeavingCrm: 'LeavingApp', leaveCrmErrors: 'leaveAppErrors',
  RemoveFromCrm: 'RemoveFromApp', CheckRemoveFromCrm: 'CheckRemoveFromApp', SyncCrm: 'SyncDocuments',
  CrmMasterDetailGrid: 'MasterDetailGrid', CrmLayoutClass: 'LayoutClass', CrmSectionActions: 'SectionActions',
  DemoCrmAccentStyle: 'DemoAccentStyle', DemoCrmMenuContrastStyle: 'DemoMenuContrastStyle'
};
var NAMES_PATTERN = new RegExp('\\b(?:' + Object.keys(NAMES).join('|') + ')\\b', 'g');

// Texts shown to the user, in the four dictionaries. The first launch shows them: they cannot wait.
function renameShownTexts(text, project) {
  return text
    .replace(/Bienvenue dans votre CRM/g, 'Bienvenue dans ' + project)
    .replace(/Welcome to your CRM/g, 'Welcome to ' + project)
    .replace(/Bienvenido a su CRM/g, 'Bienvenido a ' + project)
    .replace(/Benvenuto nel tuo CRM/g, 'Benvenuto in ' + project)
    .replace(/Ouvrir le CRM/g, 'Ouvrir l\u2019application').replace(/Open the CRM/g, 'Open the application')
    .replace(/Abrir el CRM/g, 'Abrir la aplicaci\u00f3n').replace(/Apri il CRM/g, 'Apri l\u2019applicazione')
    .replace(/administrateur du CRM/g, 'administrateur de l\u2019application')
    .replace(/the CRM administrator/g, 'the administrator of the application')
    .replace(/administrador del CRM/g, 'administrador de la aplicaci\u00f3n')
    .replace(/amministratore del CRM/g, 'amministratore dell\u2019applicazione');
}

// Comments written for the developer.
function renameProse(text) {
  return text
    .replace(/\bDemoCRM (?:\u2014 )?/g, '')
    .replace(/\bCRM (?=administrator|data|document|FullSync|grid|identity|menu|navigation|quick|search|section|theme|welcome|workspace)/g, '')
    .replace(/\bCRM\b/g, 'application');
}

// The rules, on one text. project: name of the copy. base: name of its connector, so of its database.
function renameText(text, project, base) {
  return renameProse(renameShownTexts(renameDatabase(String(text), project, base), project));
}

function renameDatabase(text, project, base) {
  return text
    // the names of the table above, the marker document, then the classes and the colors of the styles
    .replace(NAMES_PATTERN, function (name) { return NAMES[name]; })
    .replace(/\bcrm:setup\b/g, 'app:setup')
    .replace(/--crm-/g, '--ui-')
    .replace(/\bcrm-(?=(?:activity|border|canvas|card|col|company|empty|kpi|metric|muted|navy|orange|pipeline|search|section|stage|text)\b)/g, 'ui-')
    // a class named after an entity that is already renamed (crm-building-name)
    .replace(/plain:crm-(?!last-user|groups-|withdrawn-|refused|team-notice|texts-)(?=[a-z])/g, 'plain:ui-')
    .replace(/crm_device\b/g, base + '_device')
    // the connector, by its full name
    .replace(new RegExp('\\b(?:CrmHub|' + project + ')\\.crm\\b', 'g'), project + '.' + base)
    // the database, in the reads of the pages, then alone
    .replace(/fs:(\\?\/\\?\/)crm\./g, 'fs:$1' + base + '.')
    .replace(/plain:crm(?![\w:.\-])/g, 'plain:' + base)
    .replace(/(\\?['"])crm\1/g, '$1' + base + '$1')
    // the keys of the browser
    .replace(/\bcrm-(last-user|groups-|withdrawn-|refused|team-notice|texts-)/g, base + '-$1')
    // the groups of the teams (js/teams.js) and the lock (js/server_lock.js)
    .replace(/'crm-'/g, "'" + base + "-'")
    .replace(/'crm-sales-fr'/g, "'" + base + "-sales-fr'")
    .replace(/\/\^crm-\//g, '/^' + base + '-/')
    .replace(/\bCrmHub\.(?=[a-z])/g, project + '.')
    // the title of the pages, in the dictionaries
    .replace(/("Title_for_Page"\s*:\s*")CrmHub"/g, '$1' + project + '"')
    // the title of the menu, in the page
    .replace(/^CrmHub$/, project)
    // what remains is the name of the database or of its group
    .replace(/\bcrm\b/g, base);
}

// A text that still says "CRM". The name of the template (CrmHub) and the one of the skill are allowed.
function saysCrm(text, project, base) {
  return /crm/i.test(String(text).replace(/crmhub-offline-app|\bCrmHub\b/g, '').split(project).join('').split(base).join(''));
}

// The temporary sequences that run these functions: rename_copy and tmp_*.
function isTemporary(dbo) { return /^(rename_copy|tmp_.*)$/.test(String(dbo.getName())); }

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
      if (getter == null || setter == null || name === 'name' || name === 'beanData' || name === 'databaseName') { continue; }
      // The documentation of the project is written again by hand.
      if (name === 'comment' && dbo === project) { continue; }
      var value = getter.invoke(dbo, []);
      if (value == null) { continue; }
      var kind = String(value.getClass ? value.getClass().getSimpleName() : 'String');
      var before = kind === 'MobileSmartSourceType' ? String(value.getSmartValue())
        : kind === 'FormatedContent' ? String(value.getString()) : String(value);
      var after = renameText(before, projectName, base);
      // a name of the template that no rule knows: to change by hand
      if (projectName !== 'CrmHub' && name !== 'comment' && /\bCrmHub\b/.test(after)) { result.left.push(String(dbo.getQName()) + ' ' + name); }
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

  // The project and its connector already have their name. For a design document, setName also changes its _id.
  function rename(dbo) {
    if (dbo === project || dbo instanceof Packages.com.twinsoft.convertigo.beans.core.Connector) { return; }
    var before = String(dbo.getName());
    var after = renameText(before, projectName, base);
    if (after === before) { return; }
    note(dbo, 'name');
    if (!result.dryRun) { dbo.setName(after); dbo.hasChanged = true; }
  }

  function walk(dbo) {
    if (isTemporary(dbo)) { return; }
    try { change(dbo); rename(dbo); } catch (e) { result.errors.push(String(dbo.getQName()) + ': ' + e); }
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
  rewrite('docs', '.md');
  if (!result.dryRun) { project.hasChanged = true; }
  return JSON.stringify(result);
}

// Everything that still says "CRM": objects, scripts, dictionaries, documentation. One line per place.
function findCrm(projectName, base) {
  var FileUtils = Packages.org.apache.commons.io.FileUtils;
  var Introspector = Packages.com.twinsoft.convertigo.engine.util.CachedIntrospector;
  var project = Packages.com.twinsoft.convertigo.engine.Engine.theApp.databaseObjectsManager.getOriginalProjectByName(projectName, false);
  if (project == null) { return 'unknown project'; }
  var found = [];

  function look(dbo) {
    var qname = String(dbo.getQName());
    if (isTemporary(dbo)) { return; }
    if (saysCrm(dbo.getName(), projectName, base)) { found.push(qname + ' [name]'); }
    var properties = Introspector.getBeanInfo(dbo.getClass()).getPropertyDescriptors();
    for (var i = 0; i < properties.length; i++) {
      var getter = properties[i].getReadMethod();
      if (getter == null || String(properties[i].getName()) === 'name') { continue; }
      var value = null;
      try { value = getter.invoke(dbo, []); } catch (e) { continue; }
      if (value == null) { continue; }
      var kind = String(value.getClass ? value.getClass().getSimpleName() : 'String');
      var text = kind === 'MobileSmartSourceType' ? value.getSmartValue() : kind === 'FormatedContent' ? value.getString() : value;
      if (saysCrm(text, projectName, base)) { found.push(qname + ' [' + properties[i].getName() + ']'); }
    }
    if (dbo instanceof Packages.com.twinsoft.convertigo.beans.couchdb.DesignDocument && saysCrm(dbo.getJSONObject(), projectName, base)) {
      found.push(qname + ' [views]');
    }
    var children = dbo.getDatabaseObjectChildren();
    for (var j = 0; j < children.size(); j++) { look(children.get(j)); }
  }

  function readFiles(folder, pattern) {
    var list = new java.io.File(project.getDirPath(), folder).listFiles();
    for (var i = 0; list != null && i < list.length; i++) {
      if (!list[i].isFile() || !pattern.test(String(list[i].getName()))) { continue; }
      var lines = String(FileUtils.readFileToString(list[i], 'UTF-8')).split('\n');
      for (var j = 0; j < lines.length; j++) {
        if (saysCrm(lines[j], projectName, base)) { found.push(folder + '/' + list[i].getName() + ':' + (j + 1) + ' ' + lines[j].trim().substring(0, 90)); }
      }
    }
  }

  look(project);
  readFiles('js', /\.js$/);
  readFiles('DisplayObjects/mobile/assets/i18n', /\.json$/);
  readFiles('docs', /\.md$/);
  readFiles('.', /^(readme|project)\.md$/);
  return found.length + ' places\n' + found.join('\n');
}

// Only for a copy whose database was prepared before the renaming. removeOld false: writes the marker under its
// new name, to do before renameCopy. removeOld true: removes the old marker and the old views, at the very end.
function moveMarker(projectName, base, removeOld) {
  var Engine = Packages.com.twinsoft.convertigo.engine.Engine;
  var project = Engine.theApp.databaseObjectsManager.getOriginalProjectByName(projectName, false);
  if (project == null || projectName === 'CrmHub' || base === 'crm' || project.getConnectorByName(base) == null) { return 'refused: not a copy with its own database'; }
  var client = Engine.theApp.couchDbManager.getFullSyncClient();
  var name = String(project.getConnectorByName(base).getDatabaseName());
  function read(id) { return JSON.parse(String(client.getDocument(name, id))); }

  if (!removeOld) {
    if (read('app:setup')._id) { return 'app:setup is already there'; }
    var marker = read('crm:setup');
    if (!marker._id || !marker.ownerId) { return 'no marker crm:setup: this database was not prepared'; }
    marker._id = 'app:setup';
    delete marker._rev;
    delete marker._c8oMeta;
    // copyDocument answers "Invalid rev format": the document is written again.
    var policy = Packages.com.twinsoft.convertigo.engine.enums.CouchPostDocumentPolicy.none;
    client.postDocument(name, new Packages.org.codehaus.jettison.json.JSONObject(JSON.stringify(marker)), null, policy, false);
    return read('app:setup').ownerId === marker.ownerId ? 'app:setup written' : 'app:setup was NOT written';
  }

  var needed = ['app:setup', '_design/app_views', '_design/server_views'];
  for (var i = 0; i < needed.length; i++) { if (!read(needed[i])._id) { return 'nothing removed: ' + needed[i] + ' is missing'; } }
  var removed = [];
  ['crm:setup', '_design/crm_core', '_design/crm_server'].forEach(function (id) {
    var old = read(id);
    if (old._id) { client.deleteDocument(name, id, new java.lang.String(old._rev)); removed.push(id); }
  });
  return 'removed: ' + (removed.join(', ') || 'nothing');
}

// The import keeps the readme of the template. The Studio makes both files from the comments of the project.
function writeReadme(projectName) {
  var Engine = Packages.com.twinsoft.convertigo.engine.Engine;
  var project = Engine.theApp.databaseObjectsManager.getOriginalProjectByName(projectName, false);
  if (project == null) { return 'unknown project'; }
  var types = java.lang.Class.forName('com.twinsoft.convertigo.engine.ReadmeBuilder$MarkdownType').getEnumConstants();
  for (var i = 0; i < types.length; i++) { Packages.com.twinsoft.convertigo.engine.ReadmeBuilder.process(project, types[i]); }
  return 'readme.md and project.md written';
}
