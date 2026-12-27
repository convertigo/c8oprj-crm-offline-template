
# ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/core/images/project_color_16x16.png?raw=true "Project") CrmHub

**CrmHub is a didactic template: a complete CRM that keeps working without a network.** It is built with Convertigo low code, NGX and FullSync.

The CRM is only the example. What the project teaches applies to any FullSync application with a disconnected mode: field service, inspections, inventory, deliveries, medical rounds, surveys. Replace "company" with "site" or "patient", and the patterns stay the same.

Use it in four ways:

1. **Run it** and cut the network, to see what a disconnected application feels like.
2. **Read it**: every important object has a comment that says what it does and why.
3. **Extend it, or start your own application from it**, with the recipes below.
4. **Ask Tigo to do it with you**: the project contains a skill that knows these recipes (section 12).

**Contents**

1. What the template demonstrates
2. Quick start
3. Try the disconnected mode in five minutes
4. How a disconnected application works
5. The rules to follow in every FullSync application
6. Where to find what in the project
7. Data model
8. Users, teams and rights
9. What the server does
10. How to make it evolve: fields, entities, relations, and more
11. Start your own application from this template
12. Build with Tigo: the skill of this template
13. How to prove a change
14. Traps and known limits

## 1. What the template demonstrates

| Topic | What you can see | Where to look |
|---|---|---|
| Offline reading | Every list, record and total is read in the local database of the device | Any page; the views of `crm_core` |
| Offline writing | Create, edit, delete and restore without a network; the changes leave at the next synchronization | `TicketForm`, `ContactForm`, `QuoteForm` |
| Live screens | A change made on another device appears without reloading the page | Every FullSync source with a live read |
| Large lists | 3 000 activities, read page by page | `Activities`, shared component `GridPager` |
| Search | Search by the beginning of any word, offline | View `search_fields` |
| Offline start | The application starts and opens the data of the last user without a network | Guard `AppGuard`, action `RestoreOfflineUser` |
| Sharing | Private records, and records shared with a team | Pages `Teams` and `TeamForm`, sequence `share_documents` |
| Unique numbers | Quotes, orders, invoices and subscriptions are created offline, then numbered by the server | Sequence `number_documents` |
| Relations | One to many, many to many, lines inside a document | `LinkedCard`, `Relations`, `QuoteForm` |
| Business chains | Lead to contact and opportunity; quote to order to invoice; subscription to invoice | `LeadConvert`, `OrderForm`, `InvoiceForm` |
| Administration | Settings that only the server can apply, with the network | `PipelineForm` and `save_pipeline`, `TeamForm` and `save_team` |
| Soft delete | A trash for every entity | Page `Trash`, shared actions `DeleteRecord` and `RestoreRecord` |
| First launch | An empty server prepares itself from the application | Page `Welcome`, sequences `crm_status` and `setup_crm` |
| Languages | English, French, Spanish and Italian | `DisplayObjects/mobile/assets/i18n` |
| Screens | The same pages on a phone and on a desktop | Every page |

## 2. Quick start

1. Import the project in Convertigo Studio (see *Installation*). The referenced libraries are imported with it. The server needs a working FullSync database (CouchDB).
2. Open the application. As the database is empty, the **Welcome** page opens.
3. Sign in, or create an account. **The first account that prepares the database becomes the administrator.**
4. Start the preparation. The server creates about 9 500 demo documents: companies, contacts, leads, opportunities, quotes, orders, subscriptions, invoices, activities, tickets, products, relations and two teams.
5. Open the CRM. The first synchronization copies the documents to the device.
6. Optional: use the **Optimize** button of the header. It builds the local indexes in advance; without it, each list builds its own at its first opening.

A second account sees nothing at first: this is expected. The administrator adds it to a team on the **Teams** page, then the user signs in again.

The page **How it works** explains the same ideas to the end user, inside the application.

## 3. Try the disconnected mode in five minutes

1. Sign in and wait until the first copy is complete.
2. Cut the network of the device. The header shows that you are offline.
3. Create a ticket, edit a contact, move an activity to the trash and restore it. Everything answers at once.
4. Create a quote. It has a provisional number that starts with `P-`.
5. Close the application, open it again: your changes are still there. For this step use a production build: the service worker that keeps the pages on the device is not active in the development viewer.
6. Bring the network back. The changes leave, and the quote receives its definitive number (`D-`) about a second after it arrives on the server.
7. Look at a second device signed in with an account of the same team: the shared records follow.

## 4. How a disconnected application works

**One database on the server, one copy on each device, one synchronization between them.**

```
   DEVICE                                         SERVER
   Pages (NGX)                                    Convertigo
     |  read and write                              |  listeners, sequences
     v                                              v
   Local database (PouchDB)  <--- sync --->   FullSync database `crm` (CouchDB)
   only the documents of                      every document
   the signed-in user
```

The pages never wait for the server. They only know the local database; the synchronization works on its own, when the network allows it.

**The life of a read**

1. A page action (*Get View* or *Get Data*) reads the local database. It has a **marker**, the name of the result, and a **live** name.
2. The components are bound to this marker with a source of the *Database* filter.
3. When a document changes, by this user or by the synchronization, the read runs again and the screen follows.

**The life of a write**

1. The form is submitted. Mandatory fields are checked on the page.
2. The action *Post Data*, with the policy `merge`, writes the document in the local database.
3. The page is already up to date, and the user goes on.
4. The synchronization sends the document as soon as the network is available. The server signs it with the account of the session.
5. A listener of the server completes what a device cannot decide: a number, a right.
6. The completed document comes back by the same way.

**The life of a deletion**

The document is not removed. It receives `deleted: true` and `deletedAt`, leaves every list and appears in the trash. A deletion is an ordinary change: it works offline, it is synchronized, and it can be undone.

**What needs the network**

Only what exists on the server alone: the first sign-in on a device, the creation of an account, the preparation of the database, the teams and the settings of the pipeline. The application says so instead of failing.

## 5. The rules to follow in every FullSync application

These rules do not depend on the CRM.

1. **Read with live FullSync sources.** Do not copy the data in a shared variable: it would be out of date after the next synchronization.
2. **Write in the local database only.** Never call the server from a form to save a record. The exceptions are the actions that change rights or the documents of other users.
3. **Delete with a flag**, not with a real deletion, and offer a trash.
4. **What must be unique or trusted is computed by the server, after reception.** Two offline devices would give the same number. Pattern: a view that finds the documents to correct, a FullSync listener, a private sequence, a merge of the corrected documents only. If the sequence also wrote the correct ones, it would call itself again and again.
5. **Give an owner to every document.** A document without an owner is sent to every signed-in user.
6. **The application writes an intention, the server computes the right.** The user chooses a team (`teamId`); the server writes the group (`c8oGrp`).
7. **Separate the views.** Those of the application are in `crm_core`, those of the server in `crm_server`. Each device builds an index for the views it reads: do not make it pay for the others.
8. **Use one local database per user**, so that two people can share a device.
9. **Build identifiers on the device** (`<type>:<date>-<random>`): they are known before any synchronization, so that records created offline can be linked to each other.
10. **Page every list** with `limit` and `skip`. A list that is fast with 50 demo rows is slow with 50 000 real ones.
11. **Copy a name when a list needs it.** A document database has no join: `companyName` is written in the contact. The price is to update the copies when the name changes; the event `recordRenamed` does it.
12. **Expect a refusal.** If the server refuses one document of a batch, the whole batch is refused. The template finds the refused change, sends the others and tells the user.

## 6. Where to find what in the project

**Server side**

| Object | Role |
|---|---|
| Connector `crm` | The FullSync database: transactions, design documents and listeners |
| Design document `crm_core` | The 36 views read by the application, on the device |
| Design document `crm_server` | The 8 views read by the server only |
| Listeners `OnDocumentsReceived`, `OnRecordsShared` | Start a sequence when the devices have sent documents |
| `number_documents`, `share_documents` | Private sequences: definitive numbers, rights of the shared records |
| `save_team`, `save_pipeline` | Settings of the administrator; the server checks who calls |
| `crm_status`, `setup_crm`, `init_crm` | First launch and demo data |
| `import_*` | One sequence per entity, from a CSV file of `dataset/` |
| `js/` | Functions shared by the sequences: CSV, teams, pipeline, lock |

**Application side**

| Object | Role |
|---|---|
| List pages (`Companies`, `Tickets`, `Quotes`...) | Search, choice between all the records and mine, grid, pagination |
| Record pages (`CompanyRecord`...) | One record and its linked records |
| Form pages (`TicketForm`...) | Create and edit in the same page |
| `AppHeader` | Menu, state of the network and of the synchronization, optimization, language, notices |
| `GridPager` | Pagination under a grid |
| `LinkedCard` | The records of one type linked to the record on screen, with an Add button |
| `HowItWorksCards` | The explanations shown by `Welcome` and `HowItWorks` |
| `StartSync` | The only place that starts the synchronization |
| `DeleteRecord`, `RestoreRecord` | Trash, for every entity |
| `AppGuard` | Offline start, first launch, protected pages |
| `OnAppInit`, action `DefineDisplayFunctions` | Pure functions used by the bindings: totals, dates, labels, links |
| `OnRecordRenamed`, `OnDealSaved`, `OnRelationChanged`, `OnSubscriptionInvoiced` | Update other documents after a form is saved |

**Libraries**

| Library | Used for |
|---|---|
| `lib_UserManager`, `lib_UserManager_ui_ngx` | Accounts and sign-in |
| `lib_FullSyncGrp` | FullSync groups, the base of the teams |
| `lib_ExtendedComponents_ui_ngx` | The data grid |

**Where to start reading**

1. `Tickets`: the simplest complete list.
2. `TicketForm`: the model of every form, with standard actions only.
3. `TicketRecord`: one record and its links.
4. The views `list_rows` and `search_fields`: they serve every list.
5. `number_documents`: a rule applied by the server after the synchronization.
6. `share_documents`: the same pattern, for the rights.

The complete description of the documents, the relations and the views is in [`docs/database-schema.md`](./docs/database-schema.md).

## 7. Data model

Every entity is in the same database. The field `type` tells what a document is.

| Type | Meaning | Main links |
|---|---|---|
| `company` | Company. It carries the sharing of everything below it | `teamId` |
| `contact` | Person | `companyId` |
| `lead` | Person not qualified yet, then converted | `teamId`; after the conversion `contactId`, `companyId`, `dealId` |
| `deal` | Opportunity, with its lines | `companyId`, `contactIds`, `pipelineId`, `stageId` |
| `activity` | Call, e-mail, meeting, task or note | `companyId`, `contactId`, `dealId` |
| `ticket` | Support request | `companyId`, `contactId`, `pipelineId`, `stageId` |
| `product` | Product of the catalogue | used by the lines |
| `quote`, `order`, `subscription`, `invoice` | Sales documents, with their lines | `companyId`, `contactId`, `dealId`, and the document they come from |
| `association` | Typed link between two records | `fromId`, `toId`, `label` |
| `pipeline` | Stages of the sales, of the renewals and of the support | |
| `team` | Name and members of a team | |

**Fields common to every entity**

| Field | Written by | Role |
|---|---|---|
| `_id` | application | `<type>:<identifier>`, chosen on the device |
| `type` | application | Entity |
| `ownerId` | application | Account that owns the record |
| `createdAt`, `updatedAt` | application | ISO dates |
| `deleted`, `deletedAt` | application | Trash |
| `schemaVersion` | application | Version of the shape of the document, for a future migration |
| `teamId` | application | Team chosen by the user, on a company or a lead only |
| `c8oGrp` | server | Group that receives the record |
| `~c8oAcl` | server | Account that receives the record. Reserved by FullSync: never write it in the application |

**Three ways to link documents**

| Relation | How it is stored | Example |
|---|---|---|
| One to many | The child holds the identifier of its parent, and a copy of its name if lists show it | A contact and its company |
| Lines | A list inside the document: always read and written with it | The lines of a quote |
| Many to many | One document per link, of type `association` | Contacts and companies of an opportunity |

One view, `linked_records`, answers "what is linked to this record?" for every entity.

## 8. Users, teams and rights

- **A record is private by default.** Its owner alone receives it.
- **A company or a lead can be given to a team.** Everything below the company follows: contacts, opportunities, activities, tickets, quotes, orders, invoices.
- **A member of the team can read and change** the shared records. There is no read-only member.
- **The rights are applied by the server.** A device only receives the documents of its user: a hidden button is a convenience, not a protection.
- **The administrator** is the account that prepared the database. The server checks it at each call of `save_team` and `save_pipeline`.
- When somebody joins a team, the application copies the missing records and shows a notice. When somebody leaves a team, or when a record is withdrawn, the pending changes are sent, then the local database is rebuilt.

## 9. What the server does

**Definitive numbers.** The listener `OnDocumentsReceived` watches the view `documents_to_number`. The sequence `number_documents` takes a lock, reads the highest number of each type, and merges only the field `number`. The number of a document in the trash is never used again.

**Sharing.** The listener `OnRecordsShared` watches the view `shareable_records`. The sequence `share_documents` climbs from a record to its company or its lead, goes down to everything linked to it, and corrects the group where it is wrong.

**Settings.** `save_pipeline` renames the stages and changes their percentages, then updates the open opportunities of every user. This is a good example of an action that a device must not do: it does not have all the documents.

**Demo data.** `init_crm` calls the `import_*` sequences. The dates of the CSV files are moved to the present day, so that the demo always looks recent.

## 10. How to make it evolve

JSON documents have no fixed structure: nothing has to be migrated in the database when you add a field, an entity or a relation. Devices that still hold older documents keep working, as long as a missing field is accepted.

### 10.1 Add a field to an entity

Example: `jobTitle`, the job of a contact. Follow it through the project, then do the same for your field.

| Step | Where | What to do |
|---|---|---|
| 1. Enter it | `ContactForm`, `FormGrid` | Copy a *Form Item* (`FiJobTitle`), then change its control name, its binding (`local?.contact?.jobTitle`) and its label. The **control name is the field name**: the form saves it with nothing else to add |
| 2. Default value | `ContactForm`, `OnEnter`, action `NewRecord` | Add the field with its default value, for a new record |
| 3. Convert it, if needed | `OnSubmit`, action *Post Data* | A form gives texts. For a number, add a variable with the name of the field, as `ProductForm` does for `price` |
| 4. Show it | `ContactRecord`, `Fields` | Copy one of the label and value blocks |
| 5. Show it in the list | `Contacts`, grid, variable `columnDefs` | Add a column: `field: 'value.jobTitle'` |
| 6. Search it | `crm_core`, view `search_fields` | Add the name of the field to the list of its type |
| 7. Translate it | `en.json`, `fr.json`, `es.json`, `it.json` | Add the label to the four dictionaries |
| 8. Demo data | `dataset/contacts.csv` | Add a column. Its first line is the field name. For a number, a date or a boolean, declare it in the step `BuildDocs` of `import_contacts` |

Steps 1, 2 and 7 are enough for a field that is only entered. Also look at the pages that create the same entity in another way, here `LeadConvert`.

For a list of choices, store a stable code (`paused`), not a label, and add the code to `codeText` in `DefineDisplayFunctions`: it gives the translated text everywhere.

### 10.2 Add an entity

Example: a **contract** (`contract`), linked to a company.

1. **Choose the fields.** The common fields of section 7, the fields of the entity, `companyId` and `companyName`. Give it a `name`: the linked cards and the trash show it.
2. **Add it to the views of `crm_core`.**
   - `list_rows`: one branch that emits `['contract', <sort value>]`. It gives the list, the total and the trash.
   - `own_rows`: the same branch with the owner, `['contract', ownerId, <sort value>]`, for the filter "my records".
   - `search_fields`: the fields to search.
   - `linked_records`: nothing if the link is `companyId`; it is already read.
3. **Add it to the sharing**, in `shareable_records` and `access_links` of `crm_server`: add the type to the list. If the parent is not `companyId`, tell which field it is. `share_documents` does not change.
4. **Create the pages by copying existing ones.**
   - List: copy `Tickets`.
   - Form: copy `TicketForm`, or `QuoteForm` if the entity has lines.
   - Record: copy `TicketRecord`, or `OrderRecord` if the entity has lines.
   - In each copy, give new and unique names to the markers and to the live reads.
5. **Protect the pages**: add them to `protectedPages`, and to the first list of `guestOnlyPages`, in the action `AuthorizePages` of `AppGuard`.
6. **Connect it to the rest.**
   - A `LinkedCard` on `CompanyRecord`, for the contracts of a company.
   - The name of the type in the page `Trash`.
   - The new views, if you added any, in the action `WarmIndexes` of `AppHeader`.
   - A number given by the server, if needed: the two views of the numbers, and the prefix in `number_documents`.
7. **Translate** every new text in the four dictionaries.
8. **Add demo data**: `dataset/contracts.csv`, a sequence `import_contracts` copied from `import_tickets`, and its call in `init_crm`.
9. **Update `docs/database-schema.md`**, and prove the result (section 13).

### 10.3 Add a relation

**One to many** (a contract has many deliveries):

1. Put the identifier of the parent in the child: `contractId`. Add `contractName` only if a list shows it.
2. Add `doc.contractId` to the list of identifiers of the view `linked_records`.
3. Add a *Select* to the form of the child, as `SelCompany` in `ContactForm`.
4. Add a `LinkedCard` to the record page of the parent. Its Add button opens the form of the child already filled (`formContext`).
5. If the child has no company of its own, use the new parent in `shareable_records` and `access_links`, so that the sharing goes down to it.
6. If the name is copied, handle its change in `OnRecordRenamed`.

**Many to many** (a contract signed by several contacts):

1. Create one `association` document per link: `fromType`, `fromId`, `toType`, `toId`, `label`. Two people can add a link offline, on two devices, without a conflict.
2. Choose a new `label` for the meaning of the link, and give it a text in `codeText`.
3. The views `linked_records` and `list_rows` already read these documents, and the page `Relations` lists them.
4. If a list needs the links with the record, keep a copy in the record. `OnDealSaved` and `OnRelationChanged` show how to keep both sides equal.

**Lines inside a document** (the products of a contract): copy the lines of `QuoteForm`. Send the variable `_use_merge_lines` with the value `override`: otherwise the merge works line by line, and a shorter list keeps its old end.

### 10.4 Add a view, a sort or a total

1. Try the general views first: `list_rows`, `search_fields` and `linked_records` cover most needs without a new index.
2. Otherwise add a view to `crm_core`. Emit a key that gives the sort order, and add a `reduce` (`_count`, `_sum`) for a total.
3. Always skip deleted documents and other types.
4. A change in a design document rebuilds its indexes on every device: group your changes.

### 10.5 Add a rule applied by the server

Copy the pattern of `number_documents`:

1. A view of `crm_server` that emits only the documents to correct.
2. A listener of the connector `crm` on this view.
3. A private sequence that receives the identifiers, computes, and writes with `MergeBulkDocuments`.
4. After the correction, the document must leave the view: this is what stops the loop.

Examples: check a discount, compute a price again, notify somebody, send an order to another system.

### 10.6 Other evolutions

| You want to | Do this |
|---|---|
| Add a language | Add its dictionary with the same keys, and the language to the choice of `AppHeader` |
| Add a stage to the pipeline | Change the step of `init_crm` that builds the pipelines, and the texts of the stages. The page `PipelineForm` only changes names and percentages |
| Change the look | Change the styles of the application: the colors are in `AppTheme` and `DemoStyle` |
| Connect an external system | Call it from a sequence of the server, and write the result in the FullSync database: the devices receive it, even those that are offline now |
| Add a role | Add the check in the sequences of the server first, then hide the buttons in the pages |
| Load your own data | Replace the CSV files of `dataset/`, or write a sequence that reads your source and calls `PostBulkDocuments` with a signed-in user |

## 11. Start your own application from this template

1. **Import the project directly under the name of your application**: in *Installation*, replace the name before the `=` sign. The references of the project follow the new name. Then search for `CrmHub`: a few texts still have it.
2. **Give the copy its own names before you open it**, or it shares the data of CrmHub on the same server. For a FullSync connector, the name of the connector is the name of the database. **The skill of Tigo does it for you** (section 12). By hand: rename the connector `crm`, then replace the old name in the sources of the pages, the steps that call its transactions, the listeners and the scripts that use `fs://crm`. Rename also the groups `crm` and `crm-<team>` (`js/teams.js`, `init_crm`, `save_team`), the lock of `js/server_lock.js` and the browser keys that start with `crm-`.
3. **Keep what does not depend on the CRM**: `AppHeader`, `GridPager`, `LinkedCard`, `StartSync`, `DeleteRecord`, `RestoreRecord`, `AppGuard`, `Trash`, `Teams`, the sign-in, the first launch, and the sequences `share_documents`, `save_team`, `crm_status` and `setup_crm`.
4. **Choose your root entity**, the one that carries the sharing: here the company; for you a site, a patient, a vehicle.
5. **Replace the entities one by one**, with recipe 10.2. The application keeps working at each step.
6. **Remove what you do not need** in this order: links to the page, page, guard lists, view branches, import sequence, CSV file, texts.
7. Change the texts of `Welcome` and `HowItWorks`, the colors and the icons.
8. Before production, remove the demo data and decide who may prepare the database: until this is done, the first account that does it becomes the administrator.

## 12. Build with Tigo: the skill of this template

Tigo is the assistant of Convertigo Studio. This project contains a skill for it, **Offline application (CrmHub template)**. A skill is a set of instructions that Tigo follows: this one gives it the rules, the recipes and the traps of this documentation, so that you can describe your application in your own words.

**What it does**

- Create a new application from this template: import under a new name, own database, root entity, other entities, then removal of the CRM.
- Extend an application made from the template: field, entity, relation, view, rule of the server, setting, language.
- Check the result offline, and tell you what was not tested.

### 12.1 Start a new application

1. Import this project in the Studio, select it, and open Tigo. **The skill is on by default in the conversations about this project**: there is nothing to install.
2. Describe the application you want, for example:

   > Create the application `SiteCheck` from the CrmHub template, for inspectors who work without a network. The main record is the site. A site has inspections, and an inspection has remarks with a severity. The server gives a number to each inspection.

3. Tigo asks what is missing: the name, the root entity (the one shared with a team), the other entities and their fields, what the server must check, what to remove from the CRM.
4. Tigo imports a new copy of the template under the name of your application. If it cannot find the template in the marketplace, it gives you the address to paste in the import wizard. CrmHub itself is not changed.
5. **Tigo gives the copy its own names**: `SiteCheck` gets the database `sitecheck`, with its own groups and browser keys. Both applications can then run on the same server without sharing their data.
6. **Select the new project and continue there, in a new conversation.** The copy contains the skill too.

### 12.2 Extend your application

Select your project, and ask for one change at a time:

- "Add the field `warranty end` to the equipment, with a filter in the list."
- "Add the entity `contract`: it belongs to a company, and it has a start date, an end date and an amount."
- "Link the technicians to several sites."
- "The server must refuse two contracts with the same reference."
- "Which views change if I sort the tickets by due date?"

### 12.3 What you still do

- **Sign in** in the application, and start the preparation of the database. Tigo does not create accounts and does not guess passwords.
- **Test with a second account** for the sharing, and with a real device in airplane mode.
- **Read the changes before you commit them.** Work one entity at a time: it is easier to check, and to undo.

**The code of the FullSync views** is a special case. The tools of Tigo do not write it, so the skill allows Tigo to edit it in the file of the connector, `_c8oProject/connectors/crm.yaml` (in a copy, the file has the name of its database). This permission covers the code of the views only: everything else is changed with the tools of Convertigo. Tigo reloads the project after such a change, reads the view to check it, and tells you which views it changed. While it works on the views, do not change the project in the Studio: the reload would lose what is not saved.

If you prefer to paste this code yourself in the Studio, write it in section 6 of the skill of your project.

### 12.4 Manage the skill

- **See it**: button **Skills** under the message, or **Settings > Library > Skills**.
- **Turn it off**: in the **Skills** panel for one conversation, or with the lightning button of the library for all of them.
- **Use it without this project**: in the library, duplicate it to your **Personal workspace**. It is then on in all your conversations: use the lightning button to set it "not on by default", and turn it on only in the conversations that need it.
- **Adapt it**: once your application has its own rules, edit the skill of your project and write them there. It is a **Shared project** skill, in the folder `.tigo/skills/crmhub-offline-app`: commit it with the project, and your team has it too.

## 13. How to prove a change

1. **Offline**: create, edit, delete and restore, then bring the network back and check the document on the server.
2. **Two accounts**: a shared record arrives, a private one does not, a withdrawn one leaves.
3. **Two devices with the same account**: a change made on one appears on the other without a reload.
4. **An empty list**, and a list longer than one page.
5. **A phone width (390 px) and a desktop width (1280 px).**
6. **The four languages.**
7. **A production build**: the offline start only exists there.

## 14. Traps and known limits

**Traps**

- With the policy `merge`, a field that is not sent keeps its value. To empty a field, send an empty text.
- Arrays are merged item by item. Use `_use_merge_<field>` = `override` to replace a list.
- A form writes every control it contains. Start the name of a control with `__` when it is not a field of the document.
- Every action *Post Data* started by a form also writes the fields of this form, even in another document. To write another record, publish an event and handle it in the application, as `OnRecordRenamed` does.
- Every marker and every live name must be unique in the application.
- The first read of a new view is slow: the device builds its index.
- Never import data without a signed-in user: the documents would have no owner, and everybody would receive them.

**Known limits**

- If two devices edit the same document offline, FullSync keeps one version as the current one. There is no screen to compare the two.
- The groups of a user are read at sign-in. A member who leaves a team keeps the access until the next sign-in.
- The rules of the invoices (only a draft can be edited) are applied by the pages. A production application should also check them on the server, with recipe 10.5.
- `ownerId` and `teamId` are written by the application. A member of a team could change them with a modified application.
- The lock used for the numbers is held in the memory of one server. Use a shared lock if several servers share the database.
- The sort and the filters in the header of a grid apply to the page on screen, not to the whole list.
- The demo data are in French, whatever the language of the application.


<details><summary><span style="color:DarkGoldenRod"><i>References</i></span></summary><blockquote><p>


<details><summary><b>lib_ExtendedComponents_ui_ngx</b></summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/references/images/ProjectSchemaReference_16x16.png?raw=true "ProjectSchemaReference") lib_ExtendedComponents_ui_ngx


see [readme](https://github.com/convertigo/c8oprj-lib-extended-components-ui-ngx/tree/5d4cf49d49b1f60af8e2fe111fb81dd3f3dc2b44#readme)
</p></blockquote></details>

<details><summary><b>lib_FullSyncGrp</b></summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/references/images/ProjectSchemaReference_16x16.png?raw=true "ProjectSchemaReference") lib_FullSyncGrp


see [readme](https://github.com/convertigo/c8oprj-lib-fullsync-grp/tree/84703ff857c7847db4650438e663b94533a59d18#readme)
</p></blockquote></details>

<details><summary><b>lib_UserManager</b></summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/references/images/ProjectSchemaReference_16x16.png?raw=true "ProjectSchemaReference") lib_UserManager


see [readme](https://github.com/convertigo/c8oprj-lib-user-manager/tree/2942b6686fedc759707cd50d76af6ac19fff4a6d#readme)
</p></blockquote></details>

<details><summary><b>lib_UserManager_ui_ngx</b></summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/references/images/ProjectSchemaReference_16x16.png?raw=true "ProjectSchemaReference") lib_UserManager_ui_ngx


see [readme](https://github.com/convertigo/c8oprj-lib-user-manager-ui-ngx/tree/8.4.1#readme)
</p></blockquote></details>
</p></blockquote></details>

<details><summary><span style="color:DarkGoldenRod"><i>Connectors</i></span></summary><blockquote><p>


<details><summary><b>crm</b> : The CRM database, on the server and on the devices: one JSON document per record, links by identifier, map/reduce views</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/connectors/images/fullsyncconnector_color_16x16.png?raw=true "FullSyncConnector") crm

The CRM database, on the server and on the devices: one JSON document per record, links by identifier, map/reduce views. Secured: a device only receives the documents of its user and of their groups. The application reads crm_core, the server reads crm_server, and the two listeners start a sequence when the devices have sent documents.

<details><summary><span style="color:DarkGoldenRod"><i>Transactions</i></span></summary><blockquote><p>


<details><summary><b>GetAccessLinks</b> : Links that give the access rights</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/transactions/couchdb/images/getview_color_16x16.png?raw=true "GetViewTransaction") GetAccessLinks

Links that give the access rights. Key [id, 0]: the record itself, with its parent, its team and its present group. Key [id, 1]: the records whose parent is this id.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;_use_keys
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>GetChangedByMember</b> : Shared documents whose last change was made by a member who is not the owner: the server gave them to this member</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/transactions/couchdb/images/getview_color_16x16.png?raw=true "GetViewTransaction") GetChangedByMember

Shared documents whose last change was made by a member who is not the owner: the server gave them to this member. Value: the owner.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;_use_keys
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>GetDocument</b> : Read one document of the CRM FullSync database; used by crm_status to find the marker crm:setup</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/transactions/couchdb/images/getdocument_color_16x16.png?raw=true "GetDocumentTransaction") GetDocument

Read one document of the CRM FullSync database; used by crm_status to find the marker crm:setup.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;_use_docid
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>GetDocumentsToNumber</b> : Quotes, orders, invoices and subscriptions that have no number yet, among the given ids</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/transactions/couchdb/images/getview_color_16x16.png?raw=true "GetViewTransaction") GetDocumentsToNumber

Quotes, orders, invoices and subscriptions that have no number yet, among the given ids. A draft invoice waits until it is issued.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;_use_keys
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>GetLastNumbers</b> : The highest number given to each type of document (max of _stats), trash included: a number is never used twice</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/transactions/couchdb/images/getview_color_16x16.png?raw=true "GetViewTransaction") GetLastNumbers

The highest number given to each type of document (max of _stats), trash included: a number is never used twice.
</p></blockquote></details>

<details><summary><b>GetOpenDeals</b> : Open opportunities of the given stages, trash included: a restored one must be up to date</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/transactions/couchdb/images/getview_color_16x16.png?raw=true "GetViewTransaction") GetOpenDeals

Open opportunities of the given stages, trash included: a restored one must be up to date. Read by save_pipeline.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;_use_keys
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>GetTeams</b> : Every team, with its members; read by save_team</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/transactions/couchdb/images/getview_color_16x16.png?raw=true "GetViewTransaction") GetTeams

Every team, with its members; read by save_team.
</p></blockquote></details>

<details><summary><b>GetTeamUse</b> : Number of companies and leads that use a team: it cannot be deleted before they leave it</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/transactions/couchdb/images/getview_color_16x16.png?raw=true "GetViewTransaction") GetTeamUse

Number of companies and leads that use a team: it cannot be deleted before they leave it.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;_use_keys
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>MergeBulkDocuments</b> : Add fields to existing documents: the fields that are not sent keep their value</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/transactions/couchdb/images/postbulkdocuments_color_16x16.png?raw=true "PostBulkDocumentsTransaction") MergeBulkDocuments

Add fields to existing documents: the fields that are not sent keep their value. The owner does not change either (policy noOp): the server completes the document of a user, it does not take it.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;_use_json_base
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>PostBulkDocuments</b> : Upsert a JSON array of CRM documents</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/transactions/couchdb/images/postbulkdocuments_color_16x16.png?raw=true "PostBulkDocumentsTransaction") PostBulkDocuments

Upsert a JSON array of CRM documents. The server sets the rights (~c8oAcl) from the user signed in to the session: without a signed-in user the documents would be sent to everyone.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;_use_json_base
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>ResetDatabase</b> : Reset the CRM FullSync database; called only by init_crm when reset=true</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/transactions/couchdb/images/resetdatabase_color_16x16.png?raw=true "ResetDatabaseTransaction") ResetDatabase

Reset the CRM FullSync database; called only by init_crm when reset=true.
</p></blockquote></details>
</p></blockquote></details>
</p></blockquote></details>

<details><summary><b>void</b> : Placeholder SQL connector for template projects</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/connectors/images/sqlconnector_color_16x16.png?raw=true "SqlConnector") void

Placeholder SQL connector for template projects

<details><summary><span style="color:DarkGoldenRod"><i>Transactions</i></span></summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/transactions/images/sqltransaction_color_16x16.png?raw=true "SqlTransaction") void

Placeholder transaction that intentionally cancels execution
</p></blockquote></details>
</p></blockquote></details>
</p></blockquote></details>

<details><summary><span style="color:DarkGoldenRod"><i>Sequences</i></span></summary><blockquote><p>


<details><summary><b>crm_status</b> : Tell the app whether the CRM database is initialized: true, false, or unknown when it cannot be read</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") crm_status

Tell the app whether the CRM database is initialized: true, false, or unknown when it cannot be read. Called before any sign-in, so it answers nothing else.
</p></blockquote></details>

<details><summary><b>import_activities</b> : Import dataset/activities</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") import_activities

Import dataset/activities.csv, tasks included, into the crm FullSync database.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;owner
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>import_associations</b> : Import dataset/associations</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") import_associations

Import dataset/associations.csv into the crm FullSync database.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;owner
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>import_companies</b> : Import dataset/companies</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") import_companies

Import dataset/companies.csv into the crm FullSync database.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;owner
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>import_contacts</b> : Import dataset/contacts</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") import_contacts

Import dataset/contacts.csv into the crm FullSync database.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;owner
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>import_deals</b> : Import dataset/deals</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") import_deals

Import dataset/deals.csv, with its lines (deal_lines.csv) and its links (associations.csv), into the crm FullSync database.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;owner
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>import_invoices</b> : Import dataset/invoices</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") import_invoices

Import dataset/invoices.csv, with the lines of their order (deal_lines.csv) or their subscription (subscription_lines.csv), into the crm FullSync database.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;owner
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>import_leads</b> : Import dataset/leads</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") import_leads

Import dataset/leads.csv into the crm FullSync database.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;owner
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>import_orders</b> : Import dataset/orders</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") import_orders

Import dataset/orders.csv, with the lines of their deals (deal_lines.csv), into the crm FullSync database.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;owner
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>import_products</b> : Import dataset/products</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") import_products

Import dataset/products.csv into the crm FullSync database.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;owner
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>import_quotes</b> : Import dataset/quotes</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") import_quotes

Import dataset/quotes.csv, with the lines of their deals (deal_lines.csv), into the crm FullSync database.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;owner
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>import_subscriptions</b> : Import dataset/subscriptions</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") import_subscriptions

Import dataset/subscriptions.csv, with the lines of subscription_lines.csv, into the crm FullSync database.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;owner
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>import_tickets</b> : Import dataset/tickets</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") import_tickets

Import dataset/tickets.csv into the crm FullSync database.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;owner
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>init_crm</b> : Initialize the CRM FullSync database: the owner joins the group crm and the groups of the two demo teams, then the pipelines and the teams, then the import_* sequences that read the demo data of dataset/*</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") init_crm

Initialize the CRM FullSync database: the owner joins the group crm and the groups of the two demo teams, then the pipelines and the teams, then the import_* sequences that read the demo data of dataset/*.csv.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;owner
</td>
<td>

</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;reset
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>number_documents</b> : Give the definitive number to the quotes, orders, invoices and subscriptions received from the devices</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") number_documents

Give the definitive number to the quotes, orders, invoices and subscriptions received from the devices. Called by the listener OnDocumentsReceived after each synchronization, with the session of the user who synchronizes. A device cannot choose the number itself: two offline devices would give the same one.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;doc
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>save_pipeline</b> : Rename the stages of the sales pipeline and change their percentages, then update the open opportunities</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") save_pipeline

Rename the stages of the sales pipeline and change their percentages, then update the open opportunities. Reserved to the administrator, the account that initialized the CRM; needs the network: the server alone sees the opportunities of every user. Answers result: done, not_admin, pipeline_unknown, stage_unknown, name_missing, name_twice, probability_invalid or pipeline_not_saved; and deals, the number of updated opportunities.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;stages
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>save_team</b> : Create, change or delete a team: its members in the groups of the server, then its document</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") save_team

Create, change or delete a team: its members in the groups of the server, then its document. Reserved to the administrator, the account that initialized the CRM; needs the network, unlike the rest of the app, because the rights are on the server only. Answers result: done, not_admin, name_missing, member_invalid, admin_missing, team_unknown, team_in_use or team_not_saved.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;id
</td>
<td>

</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;members
</td>
<td>

</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;name
</td>
<td>

</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;remove
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>setup_crm</b> : First launch only: create the demo data for the signed-in account, which becomes the admin</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") setup_crm

First launch only: create the demo data for the signed-in account, which becomes the admin. The account is read in the server session, never sent by the app; a call without a signed-in user is refused by the server. Refuses a database already initialized and a second call at the same time, and never resets the database. Answers result: done, already_initialized, already_running, database_unavailable or init_failed.
</p></blockquote></details>

<details><summary><b>share_documents</b> : Give to the records received from the devices the FullSync group (c8oGrp) of the team chosen on their company, or on the lead</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") share_documents

Give to the records received from the devices the FullSync group (c8oGrp) of the team chosen on their company, or on the lead. Called by the listener OnRecordsShared after each synchronization. The app only writes teamId on the company: a device cannot know all the records below it, and must not choose the rights itself.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/variables/images/variable_color_16x16.png?raw=true "  alt="RequestableVariable" >&nbsp;doc
</td>
<td>

</td>
</tr>
</table>

</p></blockquote></details>
</p></blockquote></details>

<details><summary><span style="color:DarkGoldenRod"><i>Mobile Application</i></span></summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/core/images/mobileapplication_color_16x16.png?raw=true "MobileApplication") Application

The CRM application, for phones and desktops. Every page reads and writes the local FullSync database, so it works the same with or without a network. Each entity follows the same model: a list, a record page and a form.

<details><summary><span style="color:DarkGoldenRod"><i>Pages</i></span></summary><blockquote><p>


<details><summary><b>Activities</b> : Calls, e-mails, meetings, tasks and notes, the newest first</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Activities

Calls, e-mails, meetings, tasks and notes, the newest first. The largest list of the demo (3 000 documents), read page by page.
</p></blockquote></details>

<details><summary><b>ActivityForm</b> : Create, edit or delete one activity</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") ActivityForm

Create, edit or delete one activity. Same model as TicketForm.
</p></blockquote></details>

<details><summary><b>Catalogue</b> : Products of the catalogue, by name</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Catalogue

Products of the catalogue, by name. They are used by the lines of the opportunities, quotes, orders, invoices and subscriptions.
</p></blockquote></details>

<details><summary><b>Companies</b> : Companies, by name</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Companies

Companies, by name. A click on a row opens the page of the company, with everything linked to it.
</p></blockquote></details>

<details><summary><b>CompanyForm</b> : Create, edit or delete one company</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") CompanyForm

Create, edit or delete one company. Same model as TicketForm: SetLocal, If and Post Data.
</p></blockquote></details>

<details><summary><b>CompanyRecord</b> : One company and its linked records, read live from the local database</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") CompanyRecord

One company and its linked records, read live from the local database. Opened with sharedObject.viewCompanyId.
</p></blockquote></details>

<details><summary><b>ContactForm</b> : Create, edit or delete one contact</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") ContactForm

Create, edit or delete one contact. Same model as TicketForm: SetLocal, If and Post Data.
</p></blockquote></details>

<details><summary><b>ContactRecord</b> : One contact and its linked records, read live from the local database</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") ContactRecord

One contact and its linked records, read live from the local database. Opened with sharedObject.viewContactId.
</p></blockquote></details>

<details><summary><b>Contacts</b> : Contacts, by last name</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Contacts

Contacts, by last name. A click on a row opens the page of the contact.
</p></blockquote></details>

<details><summary><b>DealForm</b> : Create, edit or delete one opportunity, with its stage, its contacts and its product lines</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") DealForm

Create, edit or delete one opportunity, with its stage, its contacts and its product lines. Same model as TicketForm. The amount is the total of the lines as soon as there is one.
</p></blockquote></details>

<details><summary><b>DealRecord</b> : One deal and its linked records, read live from the local database</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") DealRecord

One deal and its linked records, read live from the local database. Opened with sharedObject.viewDealId.
</p></blockquote></details>

<details><summary><b>HowItWorks</b> : Explains the offline mode and what happens at sign-in</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") HowItWorks

Explains the offline mode and what happens at sign-in. Same cards as the Welcome page.
</p></blockquote></details>

<details><summary><b>InvoiceForm</b> : Create, edit or delete one invoice</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") InvoiceForm

Create, edit or delete one invoice. Opened from an order or a subscription or an opportunity, it takes its company, contact and lines. The number is never written here: the server gives it (sequence number_documents). Only a draft is edited: an issued invoice does not change.
</p></blockquote></details>

<details><summary><b>InvoiceRecord</b> : One invoice, read live from the local database</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") InvoiceRecord

One invoice, read live from the local database. Opened with sharedObject.viewInvoiceId. A draft can be edited; an issued invoice can only be paid or cancelled.
</p></blockquote></details>

<details><summary><b>Invoices</b> : Invoices, the newest first</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Invoices

Invoices, the newest first. An issued invoice past its due date is shown as overdue: this status is computed, never stored. A click on a row opens the invoice.
</p></blockquote></details>

<details><summary><b>LeadConvert</b> : Converts one lead (sharedObject</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") LeadConvert

Converts one lead (sharedObject.viewLeadId): a contact, its company and, if wanted, an opportunity. An existing company or a contact with the same e-mail is reused.
</p></blockquote></details>

<details><summary><b>LeadForm</b> : Create, edit or delete one lead</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") LeadForm

Create, edit or delete one lead. Same model as TicketForm. A converted lead keeps its status.
</p></blockquote></details>

<details><summary><b>LeadRecord</b> : One lead and its linked records, read live from the local database</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") LeadRecord

One lead and its linked records, read live from the local database. Opened with sharedObject.viewLeadId.
</p></blockquote></details>

<details><summary><b>Leads</b> : Leads, the newest first</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Leads

Leads, the newest first. A click on a row opens the lead.
</p></blockquote></details>

<details><summary><b>OrderForm</b> : Create, edit or delete one order</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") OrderForm

Create, edit or delete one order. Opened from an accepted quote or an opportunity, it takes its company, contact and lines. The number is never written here: the server gives it (sequence number_documents).
</p></blockquote></details>

<details><summary><b>OrderRecord</b> : One order and its invoices, read live from the local database</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") OrderRecord

One order and its invoices, read live from the local database. Opened with sharedObject.viewOrderId.
</p></blockquote></details>

<details><summary><b>Orders</b> : Orders, the newest first</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Orders

Orders, the newest first. P- is a provisional number: the server gives the definitive one (sequence number_documents). A click on a row opens the order.
</p></blockquote></details>

<details><summary><b>Overview</b> : Home page: totals, pipeline summary, recent activities, companies and contacts</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Overview

Home page: totals, pipeline summary, recent activities, companies and contacts. All of it is computed on the device from the local database.
</p></blockquote></details>

<details><summary><b>Pipeline</b> : Sales pipeline: total and weighted value, stages, and opportunities</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Pipeline

Sales pipeline: total and weighted value, stages, and opportunities. The administrator opens the settings of the stages from here (PipelineForm).
</p></blockquote></details>

<details><summary><b>PipelineForm</b> : Names and percentages of the stages of the sales pipeline</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") PipelineForm

Names and percentages of the stages of the sales pipeline. Reserved to the administrator. Like the teams, it is not saved locally: it calls the sequence save_pipeline and needs the network, because the server alone can update the opportunities of every user. The devices then receive the changes through the sync.
</p></blockquote></details>

<details><summary><b>ProductForm</b> : Create, edit or delete one product of the catalogue</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") ProductForm

Create, edit or delete one product of the catalogue. Same model as TicketForm. The lines of the deals keep the name and the price they had when the product was chosen.
</p></blockquote></details>

<details><summary><b>QuoteForm</b> : Create, edit or delete one quote</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") QuoteForm

Create, edit or delete one quote. Opened from an opportunity, it takes its company, contact and lines. The number is never written here: the server gives it (sequence number_documents).
</p></blockquote></details>

<details><summary><b>QuoteRecord</b> : One quote and its linked records, read live from the local database</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") QuoteRecord

One quote and its linked records, read live from the local database. Opened with sharedObject.viewQuoteId.
</p></blockquote></details>

<details><summary><b>Quotes</b> : Quotes, the newest first</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Quotes

Quotes, the newest first. P- is a provisional number: the server gives the definitive one (sequence number_documents). A click on a row opens the quote.
</p></blockquote></details>

<details><summary><b>RelationForm</b> : Create, edit or delete one relation between an opportunity and a contact of its company, or another company</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") RelationForm

Create, edit or delete one relation between an opportunity and a contact of its company, or another company. Same model as TicketForm. The deal keeps a copy of its relations: OnRelationChanged of the application updates it.
</p></blockquote></details>

<details><summary><b>Relations</b> : Typed links between two records (documents of type association): the many to many relations of the CRM</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Relations

Typed links between two records (documents of type association): the many to many relations of the CRM.
</p></blockquote></details>

<details><summary><b>SignIn</b> : Sign in page backed by lib_UserManager LoginComponent</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") SignIn

Sign in page backed by lib_UserManager LoginComponent.
</p></blockquote></details>

<details><summary><b>SubscriptionForm</b> : Create, edit or delete one subscription</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") SubscriptionForm

Create, edit or delete one subscription. Opened from an opportunity, it takes its company, contact and lines. The number is never written here: the server gives it (sequence number_documents).
</p></blockquote></details>

<details><summary><b>SubscriptionRecord</b> : One subscription and its invoices, read live from the local database</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") SubscriptionRecord

One subscription and its invoices, read live from the local database. Opened with sharedObject.viewSubscriptionId.
</p></blockquote></details>

<details><summary><b>Subscriptions</b> : Subscriptions: the active ones first, the next to invoice on top (order of the view list_rows)</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Subscriptions

Subscriptions: the active ones first, the next to invoice on top (order of the view list_rows). A click on a row opens the subscription.
</p></blockquote></details>

<details><summary><b>Tasks</b> : Tasks (activities of type task), by due date and by status</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Tasks

Tasks (activities of type task), by due date and by status.
</p></blockquote></details>

<details><summary><b>TeamForm</b> : Create, change or delete a team</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") TeamForm

Create, change or delete a team. The only form that is not saved locally: the rights are groups of the server, so it calls the sequence save_team and needs the network. The device then receives the team through the sync, like any other document.
</p></blockquote></details>

<details><summary><b>Teams</b> : Teams of the CRM</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Teams

Teams of the CRM. A team is a document (type team) read by every member, and a FullSync group on the server: the document shows, the group gives the rights. Only the administrator changes them (TeamForm).
</p></blockquote></details>

<details><summary><b>TicketForm</b> : Create, edit or delete one ticket</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") TicketForm

Create, edit or delete one ticket. The model of every form: standard FullSync actions only, and the name of a control is the name of the field in the document.
</p></blockquote></details>

<details><summary><b>TicketRecord</b> : One ticket and its linked records, read live from the local database</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") TicketRecord

One ticket and its linked records, read live from the local database. Opened with sharedObject.viewTicketId.
</p></blockquote></details>

<details><summary><b>Tickets</b> : Support tickets, the newest first</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Tickets

Support tickets, the newest first. A click on a row opens the ticket. The simplest complete list of the project (search, all the records or mine, grid, pagination): the model to copy for a new entity.
</p></blockquote></details>

<details><summary><b>Trash</b> : Records marked deleted, of every type</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Trash

Records marked deleted, of every type. A click on a row restores it.
</p></blockquote></details>

<details><summary><b>Welcome</b> : First launch only, in two steps: sign in, then create the demo data for this account (setup_crm), which becomes the admin</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Welcome

First launch only, in two steps: sign in, then create the demo data for this account (setup_crm), which becomes the admin. Also explains the offline mode and the sign-in. The guard opens it while crm_status answers false, and never after.
</p></blockquote></details>
</p></blockquote></details>

<details><summary><span style="color:DarkGoldenRod"><i>Shared Actions</i></span></summary><blockquote><p>


<details><summary><b>DeleteRecord</b> : Moves one record to the trash, after a confirmation</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uiactionstack_color_16x16.png?raw=true "UIActionStack") DeleteRecord

Moves one record to the trash, after a confirmation. Works offline: the document is only marked deleted, the sync sends the change. Shared by every record form.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uistackvariable_16x16.png?raw=true "  alt="UIStackVariable" >&nbsp;backUrl
</td>
<td>
Page opened once the record is in the trash, such as /tickets.
</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uistackvariable_16x16.png?raw=true "  alt="UIStackVariable" >&nbsp;details
</td>
<td>
Optional second line of the question, already translated.
</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uistackvariable_16x16.png?raw=true "  alt="UIStackVariable" >&nbsp;question
</td>
<td>
Question shown to the user, already translated.
</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uistackvariable_16x16.png?raw=true "  alt="UIStackVariable" >&nbsp;recordId
</td>
<td>
_id of the document to delete.
</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>RestoreRecord</b> : Takes one record out of the trash, after a confirmation</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uiactionstack_color_16x16.png?raw=true "UIActionStack") RestoreRecord

Takes one record out of the trash, after a confirmation. Works offline, like DeleteRecord.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uistackvariable_16x16.png?raw=true "  alt="UIStackVariable" >&nbsp;details
</td>
<td>
Optional second line of the question, already translated.
</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uistackvariable_16x16.png?raw=true "  alt="UIStackVariable" >&nbsp;question
</td>
<td>
Question shown to the user, already translated.
</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uistackvariable_16x16.png?raw=true "  alt="UIStackVariable" >&nbsp;recordId
</td>
<td>
_id of the document to restore.
</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>StartSync</b> : Starts the continuous two-way sync of the CRM documents, once, for a signed-in user</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uiactionstack_color_16x16.png?raw=true "UIActionStack") StartSync

Starts the continuous two-way sync of the CRM documents, once, for a signed-in user. Called when the network is reachable and when the shared header is shown (the session is then recognised).
</p></blockquote></details>
</p></blockquote></details>

<details><summary><span style="color:DarkGoldenRod"><i>Shared Components</i></span></summary><blockquote><p>


<details><summary><b>AppHeader</b> : Header shared by every page: title, network state, progress of the synchronization, language, sign-out, and the Optimize button, which builds the local indexes in advance</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uisharedcomponent_16x16.png?raw=true "UISharedRegularComponent") AppHeader

Header shared by every page: title, network state, progress of the synchronization, language, sign-out, and the Optimize button, which builds the local indexes in advance. It also shows the notice of a change of team.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uicompvariable_16x16.png?raw=true "  alt="UICompVariable" >&nbsp;title
</td>
<td>
Page title displayed in the shared header.
</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>GridPager</b> : Buttons under a grid that reads one page at a time</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uisharedcomponent_16x16.png?raw=true "UISharedRegularComponent") GridPager

Buttons under a grid that reads one page at a time. rowCount: rows read, one more than pageSize means that a next page exists. The lists give the number of rows shown, and more says if a next page exists.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uicompvariable_16x16.png?raw=true "  alt="UICompVariable" >&nbsp;filtered
</td>
<td>
boolean: a search is typed, the total is not shown
</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uicompvariable_16x16.png?raw=true "  alt="UICompVariable" >&nbsp;more
</td>
<td>
boolean: the read gave more rows than one page. In a search a record can come in several rows: rowCount is then the number of records shown
</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uicompvariable_16x16.png?raw=true "  alt="UICompVariable" >&nbsp;pageIndex
</td>
<td>
integer: page shown, from 0
</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uicompvariable_16x16.png?raw=true "  alt="UICompVariable" >&nbsp;pageSize
</td>
<td>
integer: rows per page
</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uicompvariable_16x16.png?raw=true "  alt="UICompVariable" >&nbsp;rowCount
</td>
<td>
integer: rows read, at most pageSize + 1, or rows shown when more is given
</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uicompvariable_16x16.png?raw=true "  alt="UICompVariable" >&nbsp;total
</td>
<td>
integer: documents of the whole list
</td>
</tr>
</table>


<span style="color:DarkGoldenRod">Events</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uicompevent_16x16.png?raw=true "  alt="UICompEvent" >&nbsp;PageChange
</td>
<td>
Fired by the four buttons and by the page size. Data: {pageIndex, pageSize}
</td>
</tr>
</table>

</p></blockquote></details>

<details><summary><b>HowItWorksCards</b> : The six explanation cards, shared by the Welcome page and by the page How it works</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uisharedcomponent_16x16.png?raw=true "UISharedRegularComponent") HowItWorksCards

The six explanation cards, shared by the Welcome page and by the page How it works. Texts: keys Help_* of the i18n dictionaries.
</p></blockquote></details>

<details><summary><b>LinkedCard</b> : Records of one type linked to the record of the page: number, list, link to each record, add button</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uisharedcomponent_16x16.png?raw=true "UISharedRegularComponent") LinkedCard

Records of one type linked to the record of the page: number, list, link to each record, add button. Used by the record pages. Give it the rows of the view linked_records, read with the documents.

<span style="color:DarkGoldenRod">Variables</span>

<table>
<tr>
<th>
name
</th>
<th>
comment
</th>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uicompvariable_16x16.png?raw=true "  alt="UICompVariable" >&nbsp;canAdd
</td>
<td>
Shows the add button.
</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uicompvariable_16x16.png?raw=true "  alt="UICompVariable" >&nbsp;context
</td>
<td>
What the add button gives to the form: backUrl, companyId, contactId, dealId.
</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uicompvariable_16x16.png?raw=true "  alt="UICompVariable" >&nbsp;heading
</td>
<td>
Title of the card, a key of the i18n dictionaries.
</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uicompvariable_16x16.png?raw=true "  alt="UICompVariable" >&nbsp;kind
</td>
<td>
Type of the linked records: contact, deal, quote, order, invoice, subscription, ticket, activity or company.
</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uicompvariable_16x16.png?raw=true "  alt="UICompVariable" >&nbsp;pipeline
</td>
<td>
Document pipeline:sales, for the names of the stages. Needed by the cards of opportunities only.
</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uicompvariable_16x16.png?raw=true "  alt="UICompVariable" >&nbsp;recordId
</td>
<td>
Id of the record of the page.
</td>
</tr>
<tr>
<td>
<img src="https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uicompvariable_16x16.png?raw=true "  alt="UICompVariable" >&nbsp;rows
</td>
<td>
Rows of the view linked_records.
</td>
</tr>
</table>

</p></blockquote></details>
</p></blockquote></details>
</p></blockquote></details>
