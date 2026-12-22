
# ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/core/images/project_color_16x16.png?raw=true "Project") CrmHub

CrmHub - a HubSpot-inspired CRM demo built with the Convertigo NGX builder.

Data: local FullSync database 'crm' (design document 'crm_core') replicated to the device, with an ACL filter per owner. Demo data is seeded by the private sequence init_crm (call it with reset=true to rebuild).

Objects: companies, contacts, deals (two pipelines: sales and renewal), activities (call, email, meeting, task, note), tickets (service pipeline), products, plus typed associations and line items stored on the deal documents.

Pages: SignIn (lib_UserManager LoginComponent), Overview (single HubSpot-like home: KPI cards, pipeline summary, recent activities, companies master-detail, contacts), Pipeline (deal KPIs, deals by stage, line items per deal), Activities (grid and company filter), Tickets, Catalogue, Tasks and Relations.

Conventions: app-kpi cards with a page style for the KPI look, 16px vertical rhythm between blocks, one menu entry per page with a base Ionicons icon name, French UI copy translated through the en/fr/es/it dictionaries, page-specific styles kept on the page.

<details><summary><span style="color:DarkGoldenRod"><i>References</i></span></summary><blockquote><p>


<details><summary><b>(page</b></summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/references/images/ProjectSchemaReference_16x16.png?raw=true "ProjectSchemaReference") (page


</p></blockquote></details>

<details><summary><b>lib_ExtendedComponents_ui_ngx</b></summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/references/images/ProjectSchemaReference_16x16.png?raw=true "ProjectSchemaReference") lib_ExtendedComponents_ui_ngx


see [readme](https://github.com/convertigo/c8oprj-lib-extended-components-ui-ngx/tree/5d4cf49d49b1f60af8e2fe111fb81dd3f3dc2b44#readme)
</p></blockquote></details>

<details><summary><b>lib_FullSyncGrp</b></summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/references/images/ProjectSchemaReference_16x16.png?raw=true "ProjectSchemaReference") lib_FullSyncGrp


see [readme](https://github.com/convertigo/c8oprj-lib-fullsync-grp/tree/8.0.0#readme)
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


<details><summary><b>crm</b> : CRM FullSync database: JSON documents, relations by reference, local map/reduce views</summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/connectors/images/fullsyncconnector_color_16x16.png?raw=true "FullSyncConnector") crm

CRM FullSync database: JSON documents, relations by reference, local map/reduce views.

<details><summary><span style="color:DarkGoldenRod"><i>Transactions</i></span></summary><blockquote><p>


<details><summary><b>PostBulkDocuments</b> : Upsert a JSON array of CRM documents into the crm FullSync database</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/transactions/couchdb/images/postbulkdocuments_color_16x16.png?raw=true "PostBulkDocumentsTransaction") PostBulkDocuments

Upsert a JSON array of CRM documents into the crm FullSync database.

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


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/sequences/images/genericsequence_color_16x16.png?raw=true "GenericSequence") init_crm

Initialize the CRM FullSync database with idempotent sample data.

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

<details><summary><span style="color:DarkGoldenRod"><i>Mobile Application</i></span></summary><blockquote><p>


## ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/core/images/mobileapplication_color_16x16.png?raw=true "MobileApplication") Application

Describes the mobile application global properties

<details><summary><span style="color:DarkGoldenRod"><i>Pages</i></span></summary><blockquote><p>


<details><summary><b>Activities</b> : Activity timeline from local FullSync views</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Activities

Activity timeline from local FullSync views.
</p></blockquote></details>

<details><summary><b>ActivityForm</b> : Create / edit / delete one activity (pilot for the other document types)</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") ActivityForm

Create / edit / delete one activity (pilot for the other document types).
</p></blockquote></details>

<details><summary><b>Catalogue</b> : Catalogue produits (objet product)</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Catalogue

Catalogue produits (objet product).
</p></blockquote></details>

<details><summary><b>Overview</b> : HubSpot-like overview with section buttons and local FullSync data</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Overview

HubSpot-like overview with section buttons and local FullSync data.
</p></blockquote></details>

<details><summary><b>Pipeline</b> : Sales pipeline with stage bars and opportunities from local FullSync views</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Pipeline

Sales pipeline with stage bars and opportunities from local FullSync views.
</p></blockquote></details>

<details><summary><b>Relations</b> : Associations typées entre objets CRM</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Relations

Associations typées entre objets CRM.
</p></blockquote></details>

<details><summary><b>SignIn</b> : Sign in page backed by lib_UserManager LoginComponent</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") SignIn

Sign in page backed by lib_UserManager LoginComponent.
</p></blockquote></details>

<details><summary><b>Tasks</b> : Tâches (activités de type task) par statut et échéance</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Tasks

Tâches (activités de type task) par statut et échéance.
</p></blockquote></details>

<details><summary><b>Tickets</b> : Tickets de support (objet ticket, pipeline service)</summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/pagecomponent_color_16x16.png?raw=true "PageComponent") Tickets

Tickets de support (objet ticket, pipeline service).
</p></blockquote></details>
</p></blockquote></details>

<details><summary><span style="color:DarkGoldenRod"><i>Shared Components</i></span></summary><blockquote><p>


### ![](https://github.com/convertigo/convertigo/blob/develop/engine/src/com/twinsoft/convertigo/beans/ngx/components/images/uisharedcomponent_16x16.png?raw=true "UISharedRegularComponent") AppHeader

Shared CRM header: title, network status, sync progress and logout.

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
</p></blockquote></details>
