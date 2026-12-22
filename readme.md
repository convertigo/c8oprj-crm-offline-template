


# CrmHub

CrmHub - a HubSpot-inspired CRM demo built with the Convertigo NGX builder.

Data: local FullSync database 'crm' (design document 'crm_core') replicated to the device, with an ACL filter per owner. Demo data is seeded by the private sequence init_crm (call it with reset=true to rebuild).

Objects: companies, contacts, deals (two pipelines: sales and renewal), activities (call, email, meeting, task, note), tickets (service pipeline), products, plus typed associations and line items stored on the deal documents.

Pages: SignIn (lib_UserManager LoginComponent), Overview (single HubSpot-like home: KPI cards, pipeline summary, recent activities, companies master-detail, contacts), Pipeline (deal KPIs, deals by stage, line items per deal), Activities (grid and company filter), Tickets, Catalogue, Tasks and Relations.

Conventions: app-kpi cards with a page style for the KPI look, 16px vertical rhythm between blocks, one menu entry per page with a base Ionicons icon name, French UI copy translated through the en/fr/es/it dictionaries, page-specific styles kept on the page.


For more technical informations : [documentation](./project.md)

- [Installation](#installation)
- [Mobile Application](#mobile-application)
    - [Pages](#pages)
        - [Activities](#activities)
        - [ActivityForm](#activityform)
        - [Catalogue](#catalogue)
        - [Overview](#overview)
        - [Pipeline](#pipeline)
        - [Relations](#relations)
        - [SignIn](#signin)
        - [Tasks](#tasks)
        - [Tickets](#tickets)
    - [Shared Components](#shared-components)
        - [AppHeader](#appheader)


## Installation

1. In your Convertigo Studio click on ![](https://github.com/convertigo/convertigo/blob/develop/eclipse-plugin-studio/icons/studio/project_import.gif?raw=true "Import a project in treeview") to import a project in the treeview
2. In the import wizard

   ![](https://github.com/convertigo/convertigo/blob/develop/eclipse-plugin-studio/tomcat/webapps/convertigo/templates/ftl/project_import_wzd.png?raw=true "Import Project")
   
   paste the text below into the `Project remote URL` field:
   <table>
     <tr><td>Usage</td><td>Click the copy button at the end of the line</td></tr>
     <tr><td>To contribute</td><td>

     ```
     CrmHub=https://github.com/convertigo/c8oprj-crm-offline-template.git:branch=master
     ```
     </td></tr>
     <tr><td>To simply use</td><td>

     ```
     CrmHub=https://github.com/convertigo/c8oprj-crm-offline-template/archive/master.zip
     ```
     </td></tr>
    </table>
3. Click the `Finish` button. This will automatically import the __CrmHub__ project


## Mobile Application

Describes the mobile application global properties

### Pages

#### Activities

Activity timeline from local FullSync views.

#### ActivityForm

Create / edit / delete one activity (pilot for the other document types).

#### Catalogue

Catalogue produits (objet product).

#### Overview

HubSpot-like overview with section buttons and local FullSync data.

#### Pipeline

Sales pipeline with stage bars and opportunities from local FullSync views.

#### Relations

Associations typées entre objets CRM.

#### SignIn

Sign in page backed by lib_UserManager LoginComponent.

#### Tasks

Tâches (activités de type task) par statut et échéance.

#### Tickets

Tickets de support (objet ticket, pipeline service).

### Shared Components

#### AppHeader

Shared CRM header: title, network status, sync progress and logout.

**variables**

<table>
<tr>
<th>name</th><th>comment</th>
</tr>
<tr>
<td>title</td><td>Page title displayed in the shared header.</td>
</tr>
</table>



