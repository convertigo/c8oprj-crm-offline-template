---
name: crmhub-offline-app
description: "Create or extend an application that works offline (NGX and FullSync) from the marketplace template CrmHub: import, new fields, entities and relations, team sharing, server rules, offline tests."
---

# Offline application from the CrmHub template

`CrmHub` is a project of the Convertigo marketplace: a complete CRM (NGX + FullSync) that works without a network. This skill turns it into another offline application, or extends an application that was made from it. The CRM is only the example: the patterns fit any application that manages records in the field.

The managed Convertigo skills stay in force. This skill adds what is specific to this template.

**A copy keeps no name and no text of the CRM.** This skill uses the names of a copy: `app_views`, `server_views`, `init_database`, `setup_database`, `database_status`, `app:setup`, styles `ui-*`. In `CrmHub` itself, and in a copy made before this rule, the same objects are `crm_core`, `crm_server`, `init_crm`, `setup_crm`, `crm_status`, `crm:setup`, `crm-*`. The full table is in `references/start.md`, section 1.

## 1. Find the situation first

| Situation | How to recognize it | What to do |
|---|---|---|
| **A. New application** | The user wants a new offline application, no project yet | Section 2 |
| **B. Application made from the template** | A connector of the project has the design documents `app_views` and `server_views` (`crm_core` and `crm_server` in an older copy), or it has the sequences `share_documents` and `number_documents` | Section 3 |
| **C. The template itself** | The project is named `CrmHub` | Only make the change the user asks for on the CRM. Never turn it into another application: offer to import a copy under another name |
| **D. Another FullSync project** | Its own model | Use sections 4 and 5 as advice. Do not import the template in it |

Do not use this template for an application that always needs the network, or for simple screens on a SQL table: say so, and use the usual Convertigo route.

## 2. Create an application (situation A)

1. **Agree on five points**, in one short message, with a default for each. If the user already asked you to go on alone, choose the defaults, tell them, and continue:
   - the name of the project;
   - the **root entity**, the one that is shared with a team (a site, a patient, a vehicle; in the CRM, the company);
   - the other entities, their main fields and their parent;
   - what must be unique or checked by the server (a number, a total, a status);
   - what to remove from the CRM.
2. **Import the template under the name of the application**: `marketplace-import({project:"CrmHub", importedProjectName:"<Name>"})`. Never import it under the name `CrmHub` to change it afterwards.
   - If the marketplace does not find `CrmHub`, or if the user gives an address, import it by its address: `references/start.md`, section 0. Do not start from another template without telling the user.
3. **Rename automatically**: read `references/start.md` and do its section 1 at once, without asking. The copy gets its own database, groups, lock and browser keys, so it can run beside CrmHub, and its sequences, views, styles and screens no longer say "CRM". Nothing else, not even the first launch, comes before.
4. Open the viewer: the copy must compile and show the page *Welcome*, without the word "CRM". **Do not prepare the database yet**: this step writes the demo data of the CRM.
5. **Replace the data first**: views, CSV files, import sequences and `init_database` for the new entities (`references/start.md`, section 3). Only then go through the first launch: the database receives the new entities and no CRM document.
6. Make the pages, the root entity first, then one entity per lot, with `references/recipes.md`. `scripts/copy_words.js` turns a copied page into the page of another entity. The application must work at the end of each lot.
7. Remove the pages of the CRM that are not needed, last. Then look for the words that remain, with `findCrm` and the search of `references/start.md`, section 4.

The first account that prepares the database becomes the administrator. Never create an account or guess a password: ask the user to sign in.

## 3. Extend an application (situation B)

1. Read the notes of the project, `project-brief`, and `docs/database-schema.md` if it is there.
2. Name the kind of change: field, entity, relation, view, server rule, setting, language. Read its recipe in `references/recipes.md`.
3. Look at the closest existing object, and copy it with `databaseobject-copy`. Do not design a new way of doing what the template already does.
4. Make the change, prove it with `references/proof.md`, then update the schema and the notes.

If the application still has the names of the CRM (`init_crm`, `crm_core`...), say it to the user and offer to rename them: `references/start.md`, section 5. Do not mix both sets of names.

## 4. Rules that must stay true

1. Pages **read the local database** with live FullSync sources. No copy of the data in `sharedObject`.
2. Pages **write in the local database only** (*Post Data*, policy `merge`). A form never calls a sequence to save a record. Exceptions: rights and documents of other users, which need the network.
3. A deletion is `deleted: true` and `deletedAt`, with the trash. No real deletion.
4. What must be **unique or trusted is computed by the server after reception**: view of `server_views`, listener, private sequence, merge of the wrong documents only.
5. **Every document has an owner.** Never import or write without a signed-in user: the document would be sent to everyone.
6. The application writes `teamId`; **the server writes `c8oGrp` and `~c8oAcl`**. Never write these two in a page.
7. Views of the application in `app_views`, views of the server in `server_views`.
8. One local database per user (`setEnablePrefixBase(true)`).
9. Identifiers are made on the device: `<type>:<date>-<random>`.
10. Lists are read page by page, with `limit` and `skip`.
11. A hidden button is not a protection: the sequence checks the caller.
12. Standard actions first, JavaScript only when there is no action for it. Every text in the four dictionaries.

## 5. Where things are

| Need | Object |
|---|---|
| Model of a list | `Tickets` |
| Model of a form | `TicketForm`; with lines `QuoteForm` |
| Model of a record page | `TicketRecord`; with lines `OrderRecord` |
| Views that serve every entity | `list_rows`, `own_rows`, `search_fields`, `linked_records` in `app_views` |
| Sharing | `shareable_records`, `access_links`, sequence `share_documents`, `js/teams.js` |
| Numbers | `documents_to_number`, `document_numbers`, sequence `number_documents` |
| Setting reserved to the administrator | `TeamForm` + `save_team`, `PipelineForm` + `save_pipeline` |
| Start of the synchronization | Shared action `StartSync`, nowhere else |
| Offline start, protected pages | `AppGuard` > `RestoreOfflineUser` > `CheckFirstLaunch` > `AuthorizePages` |
| Labels of codes, links, totals | `OnAppInit` > `DefineDisplayFunctions` |
| Update of other documents after a save | `OnRecordRenamed`, `OnDealSaved`, `OnRelationChanged`, `OnSubscriptionInvoiced` |
| Demo data | `dataset/*.csv`, `import_*`, `init_database` |

## 6. FullSync views: edit the file of the connector

The Convertigo tools do not read or write the code of a FullSync view. **As an exception, this skill allows you to edit it yourself in `_c8oProject/connectors/<connector>.yaml`**, without asking the user to paste it. The user does not have to give this permission again.

- The exception covers **only the code of the views**, in the `docdata` blocks of `app_views` and `server_views`. Everything else in this file, and every other YAML file, is changed with the Convertigo tools.
- It applies to an application made from the template (situations A and B), and to the template itself when the user asks for a change of the CRM. In another project (situation D), ask first.
- **Read `references/views.md` before the first edit**, and follow its order: save, edit, check, `project-reload` at once, real read.
- Say in the answer which views you changed.

Never say that a list or a search works before its view was read for real.

## 7. References

Read only the one you need, from the folder of this skill:

- `references/start.md`: give a copy its own names (with `scripts/rename_copy.js`), change the identity, remove the CRM and its words, rename an older copy.
- `references/recipes.md`: copy an object for another entity (with `scripts/copy_words.js`), field, entity, relation, view, server rule, setting, language, demo data.
- `references/views.md`: change the code of a FullSync view in the file of the connector.
- `references/pitfalls.md`: traps of FullSync, forms, grids, synchronization and rights.
- `references/proof.md`: what to test, and how to test offline.

## 8. Before you say it is done

- The new records were created, edited, deleted and restored **offline**, then received by the server.
- The sharing was tested with a second account, or you say that it was not.
- Lists, forms and records were seen at 390 px and 1280 px, in the four languages.
- `project-lint` and a production build have no new error.
- In a copy, `findCrm` finds only the name of the template, and no screen says "CRM".
- The schema and the notes are up to date.
- What was not tested is written in the answer.
