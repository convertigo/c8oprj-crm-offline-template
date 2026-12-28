# Start from a copy of CrmHub

## 0. Import by address, when the marketplace does not have the template

`marketplace-import` only knows the projects of the marketplace. The engine can import an address. Check with `project-list` that no project has the name, then create a temporary private sequence in a project the user lets you change, or in the selected one, with one `steps.ElementStep` whose `expression` is:

```
(function () {
  var E = Packages.com.twinsoft.convertigo.engine.Engine;
  var P = Packages.com.twinsoft.convertigo.engine.util.ProjectUrlParser;
  if (new java.io.File(E.PROJECTS_PATH, '<Name>').exists()) return 'already there';
  try {
    var parser = new P('<Name>=https://github.com/convertigo/c8oprj-crm-offline-template/archive/master.zip');
    if (!parser.isValid()) return 'invalid address';
    var p = E.theApp.referencedProjectManager.importProject(parser, false);
    return p == null ? 'no project' : 'imported ' + p.getName();
  } catch (e) { return 'error ' + e; }
})()
```

Run it once, delete the sequence, and check the project with `project-brief`. Only import the address of the template or one that the user gave. If it fails, the user can do it in the Studio: import a project, then paste `<Name>=<address>` in *Project remote URL*.

## 1. Give the copy its own names

**Do this on every copy, at once, without asking.** The import renames the project and most of its references, but the copy still has the database, the groups, the lock and the browser keys of CrmHub. On the same server, both applications would share their data, and the listeners of the copy would work on the documents of CrmHub. Do not open the application and do not start the first launch before the end of this section.

**The name** of the database is the name of the project in lowercase (`SiteCheck` gives `sitecheck`): only `a-z`, `0-9` and `_`, a letter first. If another project of the Studio already has a FullSync connector with this name, add a suffix. Tell the user the name you chose.

1. **Rename the connector**: `databaseobject-rename({qname:"<Name>.cn:crm", name:"<base>", update:"update_local"})`. For FullSync, the name of the connector is the name of the database.
2. **Rename the rest with the script of this skill**, `scripts/rename_copy.js`. The tool above changes only a part of the references. Create a temporary private sequence in the copy, with `databaseobject-tree-apply`:

   ```
   {target:"<Name>", at:"inside", tree:{className:"sequences.GenericSequence", name:"rename_copy",
     properties:{accessibility:"Private", comment:"Temporary."},
     children:[{className:"steps.ElementStep", name:"Result", properties:{nodeName:"result",
       expression:"include(\".tigo/skills/crmhub-offline-app/scripts/rename_copy.js\");\nrenameCopy(\"<Name>\", \"<base>\", false);"}}]}}
   ```

   Run it with `requestable-execute({requestable:"<Name>.rename_copy"})`. It answers how many properties it changed (several hundred). `errors` and `left` must be empty: otherwise change these objects with the tools before you continue.
3. **Save, then reload**: `project-save`, then `project-reload`.
4. **Check**: in the step `Result`, replace `false` with `true`, and run the sequence again. With `true` it only counts. **`changed` must be 0**, with no file, no error and nothing in `left`. Look also at two pages: their reads start with `fs://<base>.`.
5. **Delete the sequence** `rename_copy`.
6. Open the viewer. The application must compile and show the page *Welcome*. **Stop there: do not prepare the database.** `init_crm` still writes the 9 503 documents of the CRM. They would stay in the database, even when no view reads them, and every device would copy them.

If a step fails and you cannot repair it, delete nothing by yourself: tell the user, and offer to import a new copy.

| Name | Before | After |
|---|---|---|
| Connector and database | `crm` | `<base>` |
| Groups | `crm`, `crm-<team>` | `<base>`, `<base>-<team>` |
| Lock of `js/server_lock.js` | `CrmHub.received_documents.running` | `<Name>.received_documents.running` |
| Browser keys | `crm-last-user`, `crm-groups-`, ... | `<base>-last-user`, `<base>-groups-`, ... |
| Title of the menu, four dictionaries | `CrmHub` | `<Name>` |

**These names stay**, as they are private to a project or to its database: design documents `crm_core` and `crm_server`, sequences `crm_status`, `init_crm` and `setup_crm`, marker `crm:setup`, styles `crm-*`.

Then, by hand:

- **Comment of the project**: replace the documentation of the CRM with the one of the application.
- **`docs/database-schema.md`**: keep sections 1 and 5 (general rules), rewrite the others as the entities change.

## 2. Change the identity

- Name, description and icon of the application.
- Colors: style `AppTheme`, with `ngx-theme-apply`; then `DemoStyle` and `DemoCrmAccentStyle`.
- Texts of `Welcome` and `HowItWorks`: keys `Welcome_*` and `Help_*`. Keep the explanations of the offline mode, change the examples.
- Page `Overview`: rebuild it for the new entities, once they exist.

## 3. Replace the CRM, in this order

1. **Data first, before the first launch.** Define the new entities, then write their views, their CSV files in `dataset/` and their import sequences. In `shareable_records`, `access_links` and `js/csv_import.js`, a root is `company` or `lead`: put the new root there. In `init_crm`, call these sequences instead of those of the CRM, remove the pipelines, and keep the teams, the profile of the owner and the marker `crm:setup`. Then go through the first launch, and check that the number of documents is the one of the new CSV files, plus the teams, the profile and the marker. If an entity comes later, run `init_crm` again without `reset`, as the signed-in owner: it writes the demo records again and keeps the others.
2. Make the pages of the root entity with the recipe "entity".
3. Add the other entities, the parents first. If the parent field is not `companyId`, change `access_links` and `linked_records`.
4. Put the new lists after `Overview` in the menu, before `Teams` and `Trash`: `databaseobject-move`. Forms and record pages have `inAutoMenu` = false.
5. Change `AppHeader`, `Overview` and the cards of the record pages so that nothing opens a page of the CRM.
6. Then remove, one entity at a time: links to its pages, pages, entries in `protectedPages` and `guestOnlyPages`, branches in the views, import sequence and its call in `init_crm`, CSV file, server rule, texts.
7. In the four dictionaries, remove the keys that no object uses, except the prefixes built by a script (`Welcome_`, `Help_`).
8. Search the name of each removed object. Run `project-lint` and a build.

**Keep**: `AppHeader`, `GridPager`, `LinkedCard`, `HowItWorksCards`, `StartSync`, `DeleteRecord`, `RestoreRecord`, `AppGuard`, `SignIn`, `Welcome`, `HowItWorks`, `Trash`, `Teams`, `TeamForm`, `crm_status`, `setup_crm`, `init_crm`, `share_documents`, `save_team`, `js/teams.js`, `js/server_lock.js`, `js/csv_import.js`.

**Keep if the application needs them**: `number_documents` (numbers), `Relations` and `association` (many to many), `Pipeline`, `PipelineForm` and `save_pipeline` (stages), `LeadConvert` (one record becomes several).

Look at what an object contains before deleting it, and ask first if the user did not mention it.

## 4. Before production

- Replace the demo data, or prepare an empty database: `init_crm` must still create the marker `crm:setup`, the teams and the profile of the owner.
- Decide who prepares the database: the first account that does it becomes the administrator.
- Check on the server the business rules that the pages apply alone.
- Several servers on the same database need a shared lock instead of the one of `js/server_lock.js`.
