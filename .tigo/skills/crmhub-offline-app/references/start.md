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

Run it once, delete the sequence, and check the project with `project-brief`. Saving the temporary sequence can raise the version of the project that holds it: read the version before, and give it back after. Only import the address of the template or one that the user gave. If it fails, the user can do it in the Studio: import a project, then paste `<Name>=<address>` in *Project remote URL*.

## 1. Give the copy its own names

**Do this on every copy, at once, without asking.** The import renames the project and most of its references, but the copy still has the database, the groups, the lock and the browser keys of CrmHub, and many names and texts that say "CRM", even on the first screen. On the same server, both applications would share their data, and the listeners of the copy would work on the documents of CrmHub. Do not open the application and do not start the first launch before the end of this section.

**The name** of the database is the name of the project in lowercase (`SiteCheck` gives `sitecheck`): only `a-z`, `0-9` and `_`, a letter first. If another project of the Studio already has a FullSync connector with this name, add a suffix. Tell the user the name you chose.

1. **Rename the connector**: `databaseobject-rename({qname:"<Name>.cn:crm", name:"<base>", update:"update_local"})`. For FullSync, the name of the connector is the name of the database.
2. **Rename the rest with the script of this skill**, `scripts/rename_copy.js`. The tool above changes only a part of the references. Create a temporary private sequence in the copy, with `databaseobject-tree-apply`:

   ```
   {target:"<Name>", at:"inside", tree:{className:"sequences.GenericSequence", name:"rename_copy",
     properties:{accessibility:"Private", comment:"Temporary."},
     children:[{className:"steps.ElementStep", name:"Result", properties:{nodeName:"result",
       expression:"include(\".tigo/skills/crmhub-offline-app/scripts/rename_copy.js\");\nrenameCopy(\"<Name>\", \"<base>\", false);"}}]}}
   ```

   Run it with `requestable-execute({requestable:"<Name>.rename_copy"})`. It answers how many properties it changed (about 850 on a new copy), and the files: `js`, dictionaries, `docs`. `errors` and `left` must be empty: otherwise change these objects with the tools before you continue.
3. **Save, then reload**: `project-save`, then `project-reload`.
4. **Check**: in the step `Result`, replace `false` with `true`, and run the sequence again. With `true` it only counts. **`changed` must be 0**, with no file, no error and nothing in `left`. Look also at two pages: their reads start with `fs://<base>.`.
5. **Keep the sequence** `rename_copy` until the end of the work, for `findCrm` and `writeReadme` (section 4), then delete it. The script never changes it.
6. Open the viewer. The application must compile and show the page *Welcome*. Read it: no text says "CRM". **Stop there: do not prepare the database.** `init_database` still writes the 9 503 documents of the CRM. They would stay in the database, even when no view reads them, and every device would copy them.

If a step fails and you cannot repair it, delete nothing by yourself: tell the user, and offer to import a new copy.

| Name | Before | After |
|---|---|---|
| Connector and database | `crm` | `<base>` |
| Groups | `crm`, `crm-<team>` | `<base>`, `<base>-<team>` |
| Lock of `js/server_lock.js` | `CrmHub.received_documents.running` | `<Name>.received_documents.running` |
| Browser keys | `crm-last-user`, `crm-groups-`, ... | `<base>-last-user`, `<base>-groups-`, ... |
| Title of the menu, four dictionaries | `CrmHub` | `<Name>` |
| Design documents | `crm_core`, `crm_server` | `app_views`, `server_views` |
| Sequences | `crm_status`, `init_crm`, `setup_crm` | `database_status`, `init_database`, `setup_database` |
| Marker of a prepared database | `crm:setup` | `app:setup` |
| Variables and fields | `crmInitialized`, `crmGroup`, `leavingCrm` | `databaseInitialized`, `appGroup`, `leavingApp` |
| Actions | `RemoveFromCrm`, `SyncCrm`, `InitCrm` | `RemoveFromApp`, `SyncDocuments`, `InitDatabase` |
| Styles | `DemoCrmAccentStyle`, `DemoCrmMenuContrastStyle` | `DemoAccentStyle`, `DemoMenuContrastStyle` |
| Classes and colors | `crm-card`, `--crm-navy` | `ui-card`, `--ui-navy` |
| Texts of *Welcome*, four languages | "Welcome to your CRM", "Open the CRM" | "Welcome to `<Name>`", "Open the application" |
| Comments | "CRM" | nothing, or "application" |

The rest of this file uses the names of the third column. **Never create an object, a class or a text with "CRM" in a copy**, even when you copy code from CrmHub or from this skill.

Then, by hand:

- **Comment of the project**: replace the documentation of the CRM with the one of the application. One mention of the template it comes from is enough.
- **`readme.md` and `project.md`** are still those of the template. Once the comment is written, run `writeReadme("<Name>")` in the step `Result`.
- **`docs/database-schema.md`**: the script changed its names. Keep sections 1 and 5 (general rules), rewrite the others as the entities change.

## 2. Change the identity

- Name, description and icon of the application.
- Colors: style `AppTheme`, with `ngx-theme-apply`; then `DemoStyle` and `DemoAccentStyle`.
- Texts of `Welcome` and `HowItWorks`: keys `Welcome_*` and `Help_*`. The script removed the word "CRM", not the examples: company, prospect, deal, quote, and the names counted at the end of the import (`Welcome_Count_*`). Keep the explanations of the offline mode, change these examples in the four languages.
- Page `Overview`: rebuild it for the new entities, once they exist.

## 3. Replace the CRM, in this order

1. **Data first, before the first launch.** Define the new entities, then write their views, their CSV files in `dataset/` and their import sequences. In `shareable_records`, `access_links` and `js/csv_import.js`, a root is `company` or `lead`: put the new root there. In `init_database`, call these sequences instead of those of the CRM, remove the pipelines, and keep the teams, the profile of the owner and the marker `app:setup`. Then go through the first launch, and check that the number of documents is the one of the new CSV files, plus the teams, the profile and the marker. If an entity comes later, run `init_database` again without `reset`, as the signed-in owner: it writes the demo records again and keeps the others.
2. Make the pages of the root entity with the recipe "entity". When an entity changes its name, change its style classes in the page **and** in `DemoStyle` (`ui-company-name` gives `ui-site-name`): a class changed on one side only loses its style without any message.
3. Add the other entities, the parents first. If the parent field is not `companyId`, change `access_links` and `linked_records`.
4. Put the new lists after `Overview` in the menu, before `Teams` and `Trash`: `databaseobject-move`. Forms and record pages have `inAutoMenu` = false.
5. Change `AppHeader`, `Overview` and the cards of the record pages so that nothing opens a page of the CRM.
6. Then remove, one entity at a time: links to its pages, pages, entries in `protectedPages` and `guestOnlyPages`, branches in the views, import sequence and its call in `init_database`, CSV file, server rule, texts.
7. In the four dictionaries, remove the keys that no object uses, except the prefixes built by a script (`Welcome_`, `Help_`).
8. Search the name of each removed object. Remove the styles that nothing uses (`ui-pipeline-*`, `ui-activity-*`, `ui-stage-*`, `ui-metric-*`). Run `project-lint` and a build.

**Keep**: `AppHeader`, `GridPager`, `LinkedCard`, `HowItWorksCards`, `StartSync`, `DeleteRecord`, `RestoreRecord`, `AppGuard`, `SignIn`, `Welcome`, `HowItWorks`, `Trash`, `Teams`, `TeamForm`, `database_status`, `setup_database`, `init_database`, `share_documents`, `save_team`, `js/teams.js`, `js/server_lock.js`, `js/csv_import.js`.

**Keep if the application needs them**: `number_documents` (numbers), `Relations` and `association` (many to many), `Pipeline`, `PipelineForm` and `save_pipeline` (stages), `LeadConvert` (one record becomes several).

Look at what an object contains before deleting it, and ask first if the user did not mention it.

## 4. Look for the words that remain

The script knows the word "CRM", not the vocabulary of a CRM.

1. Run `findCrm("<Name>", "<base>")` in the step `Result` of `rename_copy`. It lists the objects, scripts, dictionaries and documents that still say "CRM". Only the name of the template may remain, in the documentation.
2. Search the four dictionaries and the comments for company, contact, prospect, lead, deal, opportunity, pipeline, quote, order, invoice, subscription, and their translations. Keep only the words of the new application.
3. Read *Welcome*, *HowItWorks*, *SignIn*, the menu and the titles of the pages in the viewer, in at least two languages.
4. Delete the sequence `rename_copy`, and save.

## 5. Rename an older copy

A copy made with an earlier version of this skill has its own database, but keeps `init_crm`, `crm_core`, `crm:setup` and the styles `crm-*`. Its database is already prepared: without its marker under the new name, the application would show the first launch again.

**If the application is on a server, stop and ask first.** Its database needs the same change, and a device that still has the old version reads the old views. The server runs the same steps: leave `rename_copy` in the version you deploy, so that its administrator can run it there with `moveMarker(..., false)` at once, and with `true` only when every device has the new version. This was tested in a Studio, not on a server: say it to the user.

1. Create the sequence `rename_copy` of section 1, with `moveMarker("<Name>", "<base>", false)`. It writes `app:setup` from `crm:setup`, and removes nothing. If it answers that the database was not prepared, go on: there is nothing to move.
2. Do steps 2 to 4 of section 1: `renameCopy`, save, reload, check. Do not rename the connector again.
3. Read `database_status` (it must answer `true`), then a list, a record and the page `Teams` in the viewer. The first read of the renamed views builds their index, and is slow.
4. Change by hand the entities that were already renamed: their classes in the pages and in `DemoStyle` must be the same. Then do section 4, and a new production build.
5. Run `moveMarker("<Name>", "<base>", true)`: it removes `crm:setup`, `_design/crm_core` and `_design/crm_server`, and refuses while the new ones are missing.

## 6. Before production

- Replace the demo data, or prepare an empty database: `init_database` must still create the marker `app:setup`, the teams and the profile of the owner.
- Decide who prepares the database: the first account that does it becomes the administrator.
- Check on the server the business rules that the pages apply alone.
- Several servers on the same database need a shared lock instead of the one of `js/server_lock.js`.
