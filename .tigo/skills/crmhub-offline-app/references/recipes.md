# Recipes

Each recipe names the objects of the template. Read the closest one with `databaseobject-tree-get`, copy it with `databaseobject-copy`, then change the copy. Changes of views follow `views.md`.

## Copy an object for another entity

`scripts/copy_words.js` replaces words in the names, texts and expressions of an object and of everything below it.

1. `databaseobject-copy` the page, sequence or component, then give it its name.
2. Create a temporary private sequence with the variables `qname`, `words` and `mode`, and one `steps.ElementStep`:

   ```
   include(".tigo/skills/crmhub-offline-app/scripts/copy_words.js");
   mode == "show" ? showWords(qname, words) : copyWords(qname, JSON.parse(words), mode != "write");
   ```

3. Run it with `mode` = `dry`, then `write`. `words` is a map, every form of the word included: `{"Tickets":"Remarks","tickets":"remarks","Ticket":"Remark","ticket":"remark"}`. `errors` must be empty.
4. Run it with `mode` = `show` and a search such as `ticket|company|contact|fullName|firstName|lastName`: nothing of the old entity must stay, **its fields included**. The option label of a *Select* copied from `SelContact` reads `fullName`, `firstName` and `lastName`: for another entity, read `name`. Otherwise the list has the right options with empty labels, and neither the compilation nor `project-lint` says it.
5. **By hand**: segment and title of the page (a copy gets `path-to-...`), title given to `UseAppHeader`, fields that the new entity does not have. In a sequence, the script does not change the structured texts of the steps, such as the message of an `XMLErrorStep`: read them.
6. `project-save`. This script does not start the generation of the sources: a change with a Convertigo tool does it.
7. Delete the sequence.

Do not put in the map a word that is also a technical name (`priority`, `status`, `order`, `lines`): change these places by hand. When the same word has two meanings in the page, put its context in the map: `"'Contact' | translate"` changes the label only.

**A field shown as a coloured badge** is a copy of the badge of the page (`Stage` in `TicketRecord`), not of a plain text: only the badge has a colour property.

**More than two levels** (building > lift > job): each record keeps the identifier of every parent it is searched by (`buildingId` and `liftId`), but `access_links` gives only the nearest one as `parent`. `share_documents` climbs from one to the next.

## Add a field

Example to follow: `jobTitle`, the job of a contact.

1. **Form.** `ContactForm`, `FormGrid`: copy `FiJobTitle`, then change its control name, its binding (`local?.contact?.jobTitle`) and its label. The control name is the field name, so the form saves it.
2. **Default value.** `OnEnter`, action `NewRecord`.
3. **Type.** A form gives texts. For a number, add a variable with the name of the field to *Post Data*, as `ProductForm` does for `price`. For a choice, store a code (`paused`) and add its label to `codeText`.
4. **Record page.** `ContactRecord`, `Info`, `Fields`: copy a block.
5. **List.** `Contacts`, `ContactsGrid`, variable `columnDefs`: `value.<field>` or `doc.<field>`, as the other columns of the same grid.
6. **Search.** View `search_fields`: the list of its type.
7. **Texts.** `DisplayObjects/mobile/assets/i18n/{en,fr,es,it}.json`.
8. **Demo.** A column of the CSV file. Numbers, dates and booleans are declared in the step `BuildDocs` of the import sequence.
9. Look at the pages that create the same entity in another way (`LeadConvert` for a contact).

No migration: a document without the field stays valid. Every reading must accept a missing value.

## Add an entity

1. **Fields**: `_id` = `<type>:<date>-<random>`, `type`, `ownerId`, `createdAt`, `updatedAt`, `deleted`, `schemaVersion`, the parent identifier, the parent name if a list shows it, and a `name`: linked cards and trash show it.
2. **Views of `app_views`**
   - `list_rows`: `emit([type, <sort>], null)`. It gives the list, the total and the trash.
   - `own_rows`: `emit([type, ownerId, <sort>], null)`, for "my records". Same condition and same sort as `list_rows`.
   - `search_fields`: type and searched fields.
   - `linked_records`: the parent field, if it is not there yet.
3. **Sharing**, in `shareable_records` and `access_links`: add the type, and its parent field if it is not `companyId`. A record without a parent is a root: it has `teamId`. `share_documents` does not change.
4. **Pages**: copy `Tickets`, `TicketForm` and `TicketRecord` (with lines: `QuoteForm`, `OrderRecord`). In each copy change:
   - segment, title, icon, comment;
   - **every `marker` and every `__live` name: they must be unique in the application**;
   - the type in the reads and in the variable `type` of *Post Data*;
   - the names in `sharedObject`: `view<Type>Id`, `edit<Type>Id`;
   - the class of the styles that belong to the page.
   A new page goes last in the menu: move its list before `Teams` with `databaseobject-move`.
5. **Guard**: `AppGuard` > `AuthorizePages`. Add the pages to `protectedPages`, and to the first list of `guestOnlyPages`.
6. **Around**
   - `LinkedCard` on the page of the parent (`kind`, `heading`, `rows`, `recordId`, `context`, `canAdd`);
   - the type in the column *Type* of `Trash`;
   - `OnRecordRenamed`, if a name is copied;
   - `WarmIndexes` in `AppHeader`, for a new view.
7. **Texts** in the four dictionaries.
8. **Demo**: `dataset/<entity>.csv`, `import_<entity>` copied from `import_tickets`, its call in `init_database`.
9. **Schema**: `docs/database-schema.md`.

Never run an `import_*` sequence alone, without a signed-in user: the documents would have no owner.

## Add a relation

**One to many**

1. `<parent>Id` in the child, and `<parent>Name` if a list shows it.
2. The field in `linked_records`.
3. A *Select* in the form of the child: model `SelCompany` in `ContactForm`. Open the list in the viewer and read its labels.
4. A `LinkedCard` on the page of the parent. Its Add button fills the form through `sharedObject.formContext`.
5. The parent in `shareable_records` and `access_links`, if the rights come from it.

**Many to many**

1. One `association` document per link: `fromType`, `fromId`, `fromName`, `toType`, `toId`, `toName`, `label`.
2. A new `label`, with its text in `codeText`.
3. If a list needs the links with the record, keep a copy in the record, and keep it equal as `OnDealSaved` and `OnRelationChanged` do.

**Lines inside a document**: model `QuoteForm`. Send `_use_merge_lines` = `override`, or a shorter list keeps its old end.

## Add a list, a sort or a total

1. Try `list_rows`, `search_fields` and `linked_records` first.
2. Otherwise a view in `app_views`: the key gives the sort, `_count` or `_sum` gives the total. Skip deleted documents and other types.
3. A read of the rows of a view that has a `reduce` needs `reduce: false`.

## Add a rule applied by the server

Model: `number_documents`.

1. A view of `server_views` that emits **only the documents to correct**.
2. A listener of the connector on this view, that calls the sequence.
3. A **private** sequence: lock (`js/server_lock.js`), read, compute, write with `MergeBulkDocuments` only the fields to correct.
4. After the correction the document must leave the view, or the sequence calls itself without end.

Use `MergeBulkDocuments`, which does not change the owner; not `PostBulkDocuments`.

## Add a setting reserved to the administrator

Model: `PipelineForm` + `save_pipeline`. The sequence is hidden, needs a signed-in user, and compares the account of the session with the owner of `app:setup`. The page says that it needs the network. The devices receive the result with the synchronization.

## Connect an external system

Call it from a sequence of the server, never from the application. Write the result in the FullSync database: devices that are offline now receive it later. To send data, use a listener.

## Add a language

A new dictionary with the same keys, and the language in `LanguageSelector` of `AppHeader`. The keys of the texts of the libraries are in the dictionaries of the application too.
