# CrmHub — `crm` database schema and FullSync views

CrmHub is a **model project**: every offline FullSync application that manages entities can reuse its patterns. Sections 1 and 5 describe the general rules (common fields, local writes, sharing, numbering); sections 2 to 4 describe the entities of this CRM.

FullSync database `crm` (connector `CrmHub.cn:crm`), replicated locally (PouchDB) on the device.
Design documents: `crm_core` (36 views, read by the application) and `crm_server` (7 views, read by the server only).
Demo data is produced by the sequence `CrmHub.init_crm` (9 502 documents), which calls one `import_*` sequence per CSV file of `dataset/`.

> **Sources.** Document fields come from the columns of `dataset/*.csv` and from the `import_*` sequences
> (shared functions in `js/csv_import.js`). The pipelines, the teams and the user come from the step `BuildPipelinesAndTeams` of `init_crm`.
> Views (keys, values, `reduce`) are copied from the `crm_core` design document, defined in
> `_c8oProject/connectors/crm.yaml` (read-only).
> Demo data values (names, categories, labels) are in French; field names and identifiers are not.

## 1. Common conventions

| Field | Type | Description |
|---|---|---|
| `_id` | string | `<type>:<number, at least 3 digits>` (`contact:001`, `activity:3000`…). Exceptions: pipelines (`pipeline:sales`, `pipeline:renewal`, `pipeline:service`), teams (`team:sales-fr`; `team:` + a short id for those created in the app) and the user (`_id` = e-mail). |
| `type` | string | `user`, `pipeline`, `company`, `contact`, `deal`, `activity`, `product`, `ticket`, `lead`, `quote`, `order`, `subscription`, `invoice`, `association`, `team`, `withdrawals`, `setup`. |
| `ownerId` | string | Owner = e-mail of the connected account (`owner` parameter of `init_crm`, required; on the first launch, the account signed in on the Welcome page). |
| `~c8oAcl` | string | Native FullSync ACL: the document is only replicated to this user, and to the members of `c8oGrp` if there is one. Reserved field, never written by the project: the server sets it from the user signed in to the session, when a document arrives by sync and when the transaction `PostBulkDocuments` writes it (`fullSyncAclPolicy` = `fromAuthenticatedUser`). Set on every document: none is anonymous. |
| `c8oGrp` | string | FullSync group: its members also receive the document and can change it. `crm` on `pipeline`, `product` and `team`; the group of a team (`crm-sales-fr`) on the records shared with it; empty on a private record. On these records it is written by the server only (see section 5, Sharing). |
| `teamId` | string | Team that shares the record (`team:sales-fr`), empty for a private record. Only on `company` and `lead`, where the user chooses it. |
| `createdAt`, `updatedAt` | ISO 8601 | Creation and update dates. |
| `deleted` | boolean | Soft delete: the document leaves every list and appears on the Trash page, where it can be restored. |
| `deletedAt` | ISO 8601 | Date of the soft delete; empty string after a restore. |
| `schemaVersion` | number | Always `1`. |

Demo data breakdown (9 502 documents):

| Sequence | Files of `dataset/` | Documents |
|---|---|---|
| `init_crm` | — | 1 user, 3 pipelines, 2 teams |
| `import_companies` | `companies.csv` | 300 |
| `import_contacts` | `contacts.csv` | 1 200 |
| `import_products` | `products.csv` | 100 |
| `import_deals` | `deals.csv`, `deal_lines.csv` (2 008 lines), `associations.csv` | 800 |
| `import_associations` | `associations.csv` | 2 350 |
| `import_activities` | `activities.csv` | 3 000, including 480 tasks |
| `import_tickets` | `tickets.csv` | 500 |
| `import_leads` | `leads.csv` | 200, including 20 converted |
| `import_quotes` | `quotes.csv`, `deal_lines.csv` (lines of the deal of each quote) | 250 |
| `import_orders` | `orders.csv`, `quotes.csv`, `deal_lines.csv` (lines of the quote of each order) | 60, from accepted quotes; 10 accepted quotes have no order |
| `import_subscriptions` | `subscriptions.csv`, `subscription_lines.csv` | 80 |
| `import_invoices` | `invoices.csv`, and the files of the order or the subscription of each invoice | 656, including 3 drafts |

`init_crm` then writes the marker `crm:setup` (see section 2), so the database holds 9 503 documents.

In the CSV files, the column `teamId` is the team of the company of the line (or of the lead). The import turns it into `c8oGrp`, and keeps `teamId` only on `company` and `lead`. A French company belongs to `team:sales-fr`, a Swiss one to `team:sales-ch`; a converted lead has the team of its company.

### First launch
1. The navigation guard calls `crm_status` once per app start. It answers `true`, `false` (no marker) or `unknown` (database not readable).
2. Only `false` opens the Welcome page. It explains the offline mode and has two steps: sign in, then prepare the database.
3. Step 1 opens the sign-in page. An account must exist or be created there (a confirmation e-mail is sent).
4. Step 2 shows the signed-in account and calls `setup_crm`, without any parameter. The sequence reads the account in the server session and makes it the admin (owner of the demo data). It refuses a call without a signed-in user, a database already initialized and a second call at the same time, then calls `init_crm` without `reset`.
5. "Open the CRM" starts the sync. A device that still holds the data of an older database empties its local copy and reloads once.

`crm_status` runs before any sign-in and only answers whether the database is initialized. `setup_crm` requires a signed-in user: until the first launch is done, the first account that runs it becomes the admin.

Each account has its own local database (`<e-mail>_crm_device`). Another account receives nothing until the administrator adds it to a team (page Teams); then it receives the pipelines, the catalogue and the records of its teams. `init_crm` adds the owner to the group `crm` and to the groups of the two demo teams.

To change the demo data, edit the CSV files (UTF-8, comma, first line = field names) and run `init_crm` again.
An empty cell leaves the field out. Dates are moved by the number of days elapsed since `CSV_REFERENCE_DATE` (`js/csv_import.js`).

## 2. Document types

### `user` (1 document)
`_id` = account e-mail, `email`, `name`, `ownerId`, `status` (`confirmed`).
Private: only its owner receives it.

### `setup` (1 document, `crm:setup`)
Marker written by `init_crm` once every import succeeded: `ownerId`, `~c8oAcl`, `documents` (number written), `initializedAt`, `schemaVersion`.
Deleting it makes the app show the Welcome page again; the demo records are then overwritten.

### `team` (2 documents)
`name`, `members[]` (e-mails), `ownerId` (the administrator), `c8oGrp` (`crm`: every member of the CRM can read the teams).
Written by the sequence `save_team` only. The document is what the application shows; the rights are the groups of the server. The group of `team:sales-fr` is `crm-sales-fr`.

### `withdrawals` (one per team that lost records, `withdrawals:sales-fr`)
`records` (`{ "<record id>": "<date>" }`), `c8oGrp` (group of the team). Written by `share_documents`. It lists the records that left the team, so that the devices of its members remove their copies. The records that left with their parent are not listed.

### `pipeline` (3 documents)
Shared with the group `crm` (`c8oGrp`).

| Field | Description |
|---|---|
| `name` | "Sales Pipeline", "Renewal Pipeline", "Service client" |
| `stages[]` | `{ id, name, order, probability }` |

The administrator changes the names and the percentages of `pipeline:sales` on the page `PipelineForm` (see section 5). `name` keeps the word of the seed ("New", "Qualified"…) until then: the app translates these first names, and shows a chosen name as it is in every language. `id` and `order` never change.

Stages:
- `pipeline:sales`, as seeded: `stage:new` (10 %), `stage:qualified` (25 %), `stage:proposal` (50 %), `stage:negotiation` (70 %), `stage:won` (100 %), `stage:lost` (0 %).
- `pipeline:renewal`: `stage:renewal_due`, `stage:renewal_won`, `stage:renewal_lost`.
- `pipeline:service`: `stage:t_new`, `stage:t_pending`, `stage:t_resolved`, `stage:t_closed`.

### `company` (300 documents)
`name`, `domain`, `industry`, `city`, `country`, `teamId`. A company is a **root record**: its team applies to every record linked to it.

### `contact` (1 200 documents)
`firstName`, `lastName`, `fullName`, `email`, `phone`, `jobTitle`, `companyId` → `company`, `companyName` (denormalized).

### `deal` (800 documents) — opportunity
| Field | Description |
|---|---|
| `name` | "<Company> - <main product>" (the first 45: "<Company> - Opportunité <stage>") |
| `amount`, `currency` | Amount (equal to `linesTotal` when there are lines), `EUR` |
| `pipelineId`, `stageId`, `stageLabel` | Pipeline and stage (`stage:*`) |
| `probability`, `status` | `probability` in percent, copied from the stage like `stageLabel`; `status` ∈ `open`, `won`, `lost` |
| `closeDate` | Expected close date (YYYY-MM-DD) |
| `companyId`, `companyName` | Company |
| `contactIds[]` | Associated contacts |
| `lines[]` | Quote lines: `{ position, productId, productName, sku, quantity, unitPrice, discount, amount }` |
| `linesTotal` | Sum of the lines |
| `associations[]` | `{ toType, toId, toName, label, isPrimary }` (embedded copy of the `association` documents) |
| `primaryCompanyId` | Primary company |

The opportunity form (`/deal-form`) writes these fields:
- `stageLabel`, `probability` and `status` follow the stage chosen in `pipeline:sales`;
- `amount` is typed when there is no line; with lines it is `linesTotal`, the sum of quantity × unit price less the discount in percent;
- `productName`, `sku` and `unitPrice` are a **snapshot** taken when the product is chosen: a later change in the catalogue does not alter existing deals;
- `associations[]` is computed from the company and the contacts, then copied to the `association` documents (see below).

### `activity` (3 000 documents)
| Field | Description |
|---|---|
| `activityType` | `call`, `email`, `meeting`, `task`, `note` |
| `subject` | Title typed in the form, or "<Type> - <Contact>" when it is left empty |
| `notes` | Free text |
| `status`, `completed` | `open`/`done`; boolean |
| `priority` | `low`, `normal`, `high`, `urgent` |
| `dueAt` | Due date (YYYY-MM-DD) |
| `occurredAt` | Date/time of the activity (not set on tasks) |
| `contactId`, `dealId`, `companyId`, `companyName` | Links. `dealId` is set when the activity is added from an opportunity record |
| `assignedTo` | Assignee (tasks) |

Tasks (`activityType = task`) have `status`, `priority`, `dueAt` and `assignedTo`; the other types have `occurredAt`, a priority, and a `dueAt` equal to the activity date.

### `product` (100 documents) — catalogue
`name`, `sku`, `category` (Abonnement, Connecteur, Service, Support, Option), `price`, `currency` (`EUR`), `unit`, `c8oGrp` (`crm`: the catalogue is shared with the group).

### `ticket` (500 documents) — support
`subject`, `pipelineId` (`pipeline:service`), `stageId` (`stage:t_*`), `status` (`open`, `resolved`, `closed`), `priority`, `companyId`, `companyName`, `contactId`, `createdAt`, `dueAt`, `closedAt`, `description` (optional, typed in the ticket form). `status` and `closedAt` follow the stage chosen in the form.

### `lead` (200 documents) — person not qualified yet
`firstName`, `lastName`, `fullName`, `companyName` (free text), `jobTitle`, `email`, `phone`, `source` (`web`, `call`, `event`, `referral`, `other`), `status` (`new`, `contacted`, `qualified`, `unqualified`, `converted`), `notes`, `teamId`. A lead is a root record too: it has no company yet. The conversion copies its `teamId` to a new company.

The conversion (page `LeadConvert`) writes, on the device: a `contact`, or the existing contact that has the same e-mail; a `company`, or the one chosen in the list; a `deal` if wanted, at the first stage of the sales pipeline, with its associations. The lead stays, with `status: converted`, `contactId`, `companyId`, `dealId` (empty without an opportunity) and `convertedAt`. A converted lead cannot be converted again.

### `quote` (250 documents)
`number`, `name`, `dealId`, `companyId`, `companyName`, `contactId`, `status` (`draft`, `sent`, `accepted`, `declined`), `issuedAt`, `expiresAt`, `lines[]` (same fields as `deal.lines[]`), `discountPercent`, `fees`, `taxPercent`, `subtotal`, `taxAmount`, `total`, `currency`, `terms`.

- `subtotal` = sum of the lines. Net = `subtotal` − discount + `fees`. `taxAmount` = net × `taxPercent`. `total` = net + `taxAmount`. Amounts are rounded to the cent.
- A quote opened from a deal copies its company, its first contact and its lines. Later changes of the deal do not change the quote.
- When the quote is accepted, its page proposes to create the order. One order per quote: a cancelled order can be replaced.

### `order` (60 documents)
Same amounts and lines as `quote`, with `quoteId`, `issuedAt`, `deliveryAt` and `status` (`confirmed`, `processing`, `delivered`, `cancelled`).

### `subscription` (80 documents)
Same amounts and lines as `quote`, with `status` (`active`, `paused`, `ended`), `period` (`monthly`, `yearly`), `startedAt` and `nextInvoiceAt`.

An invoice created from a subscription moves `nextInvoiceAt` one month or one year later, on the day of `startedAt` or on the last day of a shorter month (event `subscriptionInvoiced` → `NgxApp.OnSubscriptionInvoiced`). Nothing is invoiced automatically: the user creates each invoice from the subscription page.

### `invoice` (656 documents)
Same amounts and lines as `quote`, with `orderId` or `subscriptionId`, `issuedAt`, `dueAt`, `paidAt` and `status` (`draft`, `issued`, `paid`, `cancelled`).

- Only a draft can be edited or deleted. Once issued, an invoice can only be paid or cancelled, from its page. A payment recorded by mistake can be cancelled.
- **Overdue** is computed on the device (`issued` and `dueAt` in the past), never stored: a stored value would be wrong the next day.
- These rules are applied by the pages. The server does not check them.

A document copies the company, the contact, the lines and the amounts of the one it comes from. Later changes of the original do not change it.

### Numbers of quotes, orders, invoices and subscriptions
`number` (`D-00251`, `C-00061`, `F-00654`, `A-00081`) is **never written by the application**. Two offline devices would choose the same one, so the device shows a provisional number (`P-` + the end of the `_id`) until the server gives the definitive one:
1. a synchronization sends the document;
2. the FullSync listener `OnDocumentsReceived` (view `documents_to_number`) calls the private sequence `number_documents`, in the session of the user;
3. the sequence takes a lock, reads the highest number of each type, and adds only the field `number` (`MergeBulkDocuments`);
4. the device receives the number with the same synchronization.

A draft invoice gets no number: the number comes after the invoice is issued, so a deleted draft leaves no gap.

### `association` (2 350 documents)
Typed link between objects: `fromType` (`deal`), `fromId`, `fromName`, `toType` (`contact` or `company`), `toId`, `toName`, `label` (`deal_contact`, `deal_primary_company`, `deal_company`), `isPrimary`. `deal_company` is an additional company, never the primary one.

The same links exist in `deal.associations[]`. Two application events keep both sides equal:
- `dealSaved` (opportunity form) → `NgxApp.OnDealSaved` writes one document per link, with the id `association:<deal id without prefix>-<company or contact id>`, and moves to the trash those no longer chosen;
- `relationChanged` (relation form, deletion, restoration) → `NgxApp.OnRelationChanged` updates `associations[]` and `contactIds[]` of the deal.

The primary company is changed only in the opportunity form. A former primary company restored from the trash comes back as `deal_company`.

## 3. Relations

```
team    1 ── n company, lead    (teamId; the records linked to the company follow it)
company 1 ── n contact          (contact.companyId)
company 1 ── n deal             (deal.companyId)
company 1 ── n activity         (activity.companyId)
company 1 ── n ticket           (ticket.companyId)
contact n ── n deal             (deal.contactIds, association)
deal    1 ── n activity         (activity.dealId)
deal    n ── n product          (deal.lines[].productId)
deal    1 ── n quote            (quote.dealId; also quote.companyId, quote.contactId)
quote   n ── n product          (quote.lines[].productId)
quote   1 ── n order            (order.quoteId; one that is not cancelled)
order   1 ── n invoice          (invoice.orderId; one that is not cancelled)
subscription 1 ── n invoice     (invoice.subscriptionId)
order, invoice, subscription    also companyId, contactId, dealId, lines[].productId
lead    1 ── 1 contact          (lead.contactId, after the conversion; also companyId, dealId)
pipeline 1 ── n deal / ticket   (pipelineId, stageId ∈ pipeline.stages[].id)
```

## 4. Views of the `crm_core` design document

Full name used by the application: `CrmHub.crm.crm_core.<view>`.
All views skip `deleted` documents, except `list_rows`, which lists them under the `trash` key. "Value" = what the view emits as `value`.
A view without `reduce` is read with `reduce=false`.

### Companies
| View | Key | Value | Used by |
|---|---|---|---|
| `companies_by_owner` | `[ownerId, name]` | `{ name, domain }` | Overview: table and counter (`total_rows`) |
| `companies_by_name` | lower-case `name` | `{ name, domain, ownerId }` | Activities and Support filters (prefix search: `startkey` = text, `endkey` = text + `\ufff0`). Lead conversion: proposes the company that has the same name |

### Contacts
| View | Key | Value / reduce | Used by |
|---|---|---|---|
| `contacts_by_owner` | `[ownerId, lastName]` | `{ name, email, companyId, companyName }` | Overview |
| `contacts_by_company` | `[companyId, lastName]` | `{ name, email, jobTitle, ownerId }` | Overview: company contacts (`startkey [id]`, `endkey [id, {}]`), quote form |
| `contacts_by_email` | lower-case e-mail | contact `_id` | Contact form: refuses an e-mail already used by another contact. Lead conversion: reuses this contact |
| `contacts_count_by_owner` | `ownerId` | `1` — reduce `_count` | Contacts KPI (`group=true`) |

### Deals
| View | Key | Value / reduce | Used by |
|---|---|---|---|
| `deals_by_stage` | `[pipelineId, stageId, closeDate]` | `{ name, amount, companyId, ownerId }` | Pipeline page: table (`include_docs`) |
| `deals_by_owner` | `[ownerId, stageId]` | `{ name, amount, companyId, closeDate, status }` | — |
| `deals_by_company` | `[companyId, closeDate]` | `{ name, amount, stageId, status, ownerId }` | Quote form |
| `deals_by_contact` | `[contactId, closeDate]` (one row per contact in `contactIds`) | `{ name, amount, stageId, companyId, ownerId }` | — |
| `deals_by_close_date` | `[closeDate, stageId]` | `{ name, amount, stageId, status }` | Overview: `dashboardUpcomingText` |
| `deals_all_count_by_stage` | `[pipelineId, stageId]` | `1` — reduce `_count` | Deals KPI (`group_level=2`) |
| `deals_all_sum_by_stage` | `[pipelineId, stageId]` | `amount` — reduce `_sum` | Pipeline bars, value KPI (`group_level=2`) |
| `deals_count_by_stage` | `[pipelineId, stageId]` | `1` — reduce `_count` | — (**open deals only**) |
| `deals_sum_by_stage` | `[pipelineId, stageId]` | `amount` — reduce `_sum` | — (**open deals only**) |
| `deals_forecast_by_month` | `[year, month, ownerId]` | `amount` — reduce `_sum` | — (open deals only) |

The `deals_all_*` views count every deal (won and lost included); `deals_count_by_stage`,
`deals_sum_by_stage` and `deals_forecast_by_month` only keep deals whose `status` is `open` (or unset).

### Activities and tasks
| View | Key | Value | Used by |
|---|---|---|---|
| `activities_by_owner` | `[ownerId, date]` | `{ activityType, subject, contactId, dealId }` | Activities page, recent activities (read with `include_docs`) |
| `activities_by_company` | `[companyId, date]` | `{ activityType, subject, ownerId }` | Activities page, filtered |
| `activities_by_contact` | `[contactId, date]` | `{ activityType, subject, ownerId }` | — |
| `activities_by_deal` | `[dealId, date]` | `{ activityType, subject, ownerId }` | — |
| `activities_open_by_owner` | `[ownerId, dueAt]` | `{ activityType, subject, contactId, dealId }` | — (excludes `completed: true` and the statuses `done` and `completed`) |
| `activities_count_by_contact` | `contactId` | `1` — reduce `_count` | — |
| `tasks_by_status_due` | `[status, dueAt]` | `{ title, priority, status, dueAt, assignedTo, relatedId }` | Tasks page |
| `tasks_open_by_owner` | `[ownerId, dueAt]` | `{ title, priority, status, dueAt, relatedId }` | — |

`date` = `occurredAt`, else `activityDate`, else `createdAt`: tasks have no `occurredAt`,
so their key date is their `createdAt`.

### Support
| View | Key | Value / reduce | Used by |
|---|---|---|---|
| `tickets_by_stage` | `[pipelineId, stageId, createdAt]` | `{ subject, priority, status, companyName, ownerId }` | Support page |
| `tickets_by_company` | `[companyId, createdAt]` | `{ subject, priority, status, stageId, createdAt }` | Support, filtered by company |
| `tickets_by_owner` | `[ownerId, createdAt]` | `{ subject, priority, status, companyId, companyName, stageId, pipelineId, createdAt }` | — |
| `tickets_all_count_by_stage` | `[pipelineId, stageId]` | `1` — reduce `_sum` | — |
| `tickets_open_count_by_stage` | `[pipelineId, stageId]` | `1` — reduce `_sum` (excludes `closed` and `resolved`) | — |

### Lists
| View | Key | Value / reduce | Used by |
|---|---|---|---|
| `list_rows` | `[list, sort]` — `activity`, `task`, `ticket`, `deal`, `product`, `association`, `company`, `contact` (sorted by lower-case name, last name first for contacts), `lead` (by `createdAt`), `quote`, `order`, `invoice` (by `issuedAt`), `subscription` (active ones first, by `nextInvoiceAt`; the others start with `~`), `team` (by lower-case name) | `null`, read with `include_docs` — reduce `_count` | Every paged table without a search |
| `own_rows` | `[list, ownerId, sort]` — same lists and same order as `list_rows`, without `team` | `null`, read with `include_docs` — reduce `_count` | The same tables with the filter "My records" (keys `[list, account]` to `[list, account, {}]`) |
| `list_rows` | `['trash', deletedAt]` | `null`, read with `include_docs` — reduce `_count` | Trash page (deleted documents of every type) |
| `search_fields` | `[type, text]` — each field in lower case, from every one of its words to its end (single words for `notes`) | `null`, read with `include_docs` | Every paged table during a search (`startkey` = text, `endkey` = text + `\ufff0`) |
| `linked_records` | `[linkedId, deleted ? 1 : 0, type]` — one row per record linked to `linkedId` | `null` — reduce `_count` | Company, contact, product and opportunity forms: number of linked records before a deletion (`group_level=3`); copy of a new name. Company, contact, opportunity, ticket, quote, order and subscription record pages: the linked records themselves (keys `[id, 0]` to `[id, 0, {}]`, `include_docs`) |

### Catalogue and relations
| View | Key | Value | Used by |
|---|---|---|---|
| `products_by_category` | `[category, name]` | `{ name, sku, price, currency, category, unit }` | Catalogue page |
| `associations_by_from` | `[fromType, fromId]` | `{ toType, toId, label, isPrimary, fromName, toName }` | Relations page |
| `line_items_by_deal` | `[dealId, position]` | `{ productId, productName, quantity, unitPrice, discount, amount, dealName }` | — (**view without data**, see below) |

### `crm_server` design document
Read by the server only: a device never queries these views, so it never builds their index.

| View | Key | Value | Used by |
|---|---|---|---|
| `documents_to_number` | document `_id` (quotes, orders, subscriptions and invoices without `number`, not deleted; draft invoices left out) | type | Listener `OnDocumentsReceived`, transaction `GetDocumentsToNumber` |
| `document_numbers` | type | numeric part of `number` (trash included) — reduce `_stats` | Transaction `GetLastNumbers` (`group=true`: the highest number of each type) |
| `shareable_records` | document `_id` (records of a company or a lead, that have a team, a group or a parent) | `null` | Listener `OnRecordsShared` |
| `access_links` | `[_id, 0]`, and `[parent, 1]` when the record has one. Parent = `companyId`; `fromId` for an association | `{ type, root, parent, team, group, owner, editor }` | Transaction `GetAccessLinks` (`share_documents`) |
| `teams` | team `_id` (deleted ones included) | `{ name, members, deleted }` | Transaction `GetTeams` (`save_team`) |
| `changed_by_member` | `[c8oGrp, ~c8oAcl]`, when the last author is not the owner | `ownerId` | Transaction `GetChangedByMember` (`save_team`) |
| `records_by_team` | `teamId` of companies and leads that are not deleted | `null` — reduce `_count` | Transaction `GetTeamUse` (`save_team`) |
| `open_deals_by_stage` | `[pipelineId, stageId]` of the open deals (trash included, a deal can be restored) | `{ stageId, stageLabel, probability }` | Transaction `GetOpenDeals` (`save_pipeline`) |

## 5. Points of attention
- **Numbers**: a number is written on the server about a second after the document arrives. A document edited on the device in this short time has two versions, and FullSync keeps one of them. A document removed from the database (not only moved to the trash) frees its number if it was the last one. The lock of `number_documents` and `share_documents` (`js/server_lock.js`) is held in the memory of one Convertigo server: with several servers on the same database, use a shared lock.
- **Security**: document access relies on `~c8oAcl` (value = e-mail). `PostBulkDocuments` needs a signed-in user, otherwise the documents are sent to everyone: `init_crm` signs its `owner` in first (step `SignOwnerIn`). A document without this ACL is sent to every signed-in user: never write one.
- **Sharing**: `c8oGrp` holds the name of a group of the library `lib_FullSyncGrp` (sequences `SetUserInGroup`, `RemoveUserFromGroup`, `UsersOf`). The groups are common to every application of the server.
  - `c8oGrp` is a string (`'crm'`) or an object (`{ crm: true, other: true }`). An array does not work.
  - A member can read **and** change the document. There is no read-only member on the server.
  - The groups of a user are read at sign-in: after a change, the user must sign in again.
  - A change made by a member replaces `~c8oAcl` with this member. The first author keeps the access through the group; `ownerId` does not change. When a record or a member leaves a team, the server must therefore give `~c8oAcl` back to `ownerId` (`share_documents`, `save_team`).
  - FullSync does not send the older documents of a group to a new member, and does not remove the copies of a former member. The local base must be rebuilt (see below).
- **Sharing by team**: the device writes `teamId` on the root record only; the server computes the rights.
  1. A synchronization sends the company or one of its records.
  2. The listener `OnRecordsShared` (view `shareable_records`) calls the private sequence `share_documents`.
  3. The sequence climbs from parent to parent to the root record, then goes down to all its records (`access_links`), and corrects `c8oGrp` where it is wrong. An entity added to the project needs its parent in these two views, nothing else in the sequence.
  4. The devices of the members receive the records. Sharing works offline: it takes effect at the next synchronization.
- **Teams**: `save_team` changes the groups of the server, so the page Teams needs the network. The server checks that the caller is the administrator (owner of `crm:setup`); the hidden button is not a protection. A team used by a company or a lead cannot be deleted. The document is written only when every right was written: after a failure, saving again finishes the work.
- **Stages of the sales pipeline**: `save_pipeline` changes names and percentages only (no stage added, removed or moved), with the network and for the administrator only, like `save_team`. The stage won stays at 100 % and the stage lost at 0 %. The copies `stageLabel` and `probability` of the **open** deals follow, only where they differ; won and lost deals are history and stay as they were. The pipeline and the deals are written in one batch, and saving again corrects the copies left behind. The screens read the name and the percentage in the pipeline document, not in the copies: a deal edited offline before the change may send an old copy back without changing the weighted value. As with every shared document, a member of the group `crm` could write `pipeline:sales` directly with a modified application. Running `init_crm` again restores the first names and percentages.
- **Rebuild of the local base**: `StartSync` (step `RebuildWhenGroupsChange`) runs at each page change. It rebuilds the base when the groups of the session changed, or when the base still holds a record listed in `withdrawals`. It sends the pending changes first, then empties the base and reloads the application. Without the network nothing is emptied.
- **Refused changes**: the server refuses a whole batch (`_bulk_docs`, 403) when **one** of its documents is no longer accessible, and the replication tries again forever: one stale edit blocks every other change of the device. `RebuildWhenGroupsChange` sends with `retry: false`, finds the refused documents by halves (`doc_ids`), sends the others, then shows how many were refused.
- **Limits of the sharing**: the groups are read at sign-in, so a member who leaves a team keeps the access until the next sign-in. Edits made on a record after its withdrawal are lost (a message tells it). `ownerId` and `teamId` are written by the application: a member of the team could change them with a modified application.
- **Local base**: `setEnablePrefixBase(true)` gives each user their own local base (`<user>_crm_device`). Offline, the app starts again with the base of the last signed-in user; signing out forgets this user.
- **Denormalization**: `companyName`, `deal.associations[]` and `association.fromName`/`toName` duplicate names. The company and contact forms publish the event `recordRenamed` when a name changes; `NgxApp.OnRecordRenamed` reads `linked_records` and copies the new name. Names written in free text (activity subjects, deal names) are history and stay as they were.
- **Writing with `merge`**: Post Data merges arrays item by item, so a shorter array keeps its old end. A variable `_use_merge_<field>` = `override` replaces the array (used for `lines`, `contactIds` and `associations`). Every control of a submitted form is written under its name, except names that start with `__` (used for controls that are not fields of the document).
- **Pipeline value**: the `deals_all_*` views aggregate every stage, including `won` and `lost`; the "Pipeline" KPI therefore includes them.
- **View without data**: `line_items_by_deal` reads documents of type `line_item`, which do not exist; quote lines are embedded in `deal.lines[]`. Either remove the view or write `line_item` documents.
- **Reset**: `init_crm` with `reset: true` (and `allowDataReset` on the MCP side) empties the database before seeding it again; without `reset`, the documents that have the id of a CSV line are overwritten (changes made to them are lost) and the others are kept.
