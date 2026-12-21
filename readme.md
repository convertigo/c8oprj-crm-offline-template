


# CrmHub

Convertigo NGX builder Project


For more technical informations : [documentation](./project.md)

- [Installation](#installation)
- [Mobile Application](#mobile-application)
    - [Pages](#pages)
        - [Activities](#activities)
        - [Dashboard](#dashboard)
        - [Overview](#overview)
        - [Pipeline](#pipeline)
        - [SignIn](#signin)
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

#### Dashboard

CRM dashboard: KPI, pipeline and recent activities from the local FullSync views.

#### Overview

HubSpot-like overview with section buttons and local FullSync data.

#### Pipeline

Sales pipeline with stage bars and opportunities from local FullSync views.

#### SignIn

Sign in page backed by lib_UserManager LoginComponent.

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



