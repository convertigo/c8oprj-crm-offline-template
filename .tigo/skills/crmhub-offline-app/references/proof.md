# Prove a change

## For each entity

1. List: sort, search by the beginning of a word, "my records", second page, total, empty list.
2. Create, edit, empty a field, cancel, missing mandatory field.
3. Delete, find it in the trash, restore.
4. Record page and linked cards, with their Add button.
5. Direct opening of the address of the page: a record page without a record goes back to its list.

## Offline

1. Sign in, wait for the end of the first copy, build the indexes with Optimize.
2. Cut the network, then create, edit, delete and restore.
3. Bring the network back. Read the document **on the server**, not only on the screen: right fields, `ownerId`, `~c8oAcl`, and what the server had to compute.
4. The offline start needs a production build: the service worker is not active in the development viewer.

In the Studio viewer the network cannot really be cut. A simulation in the page must stop the calls to the server **and** set the browser as offline; say in the answer that it was a simulation, and ask the user for a test in airplane mode on a real device.

## Sharing

Needs two accounts: ask the user, never create one.

1. A private record does not arrive on the second account.
2. The root record given to the team arrives with everything below it.
3. A change made by the second account comes back.
4. The record withdrawn from the team leaves the second device.
5. An action reserved to the administrator, called directly by the second account, is refused by the server.

## Before the end of a lot

- 390 px and 1280 px, four languages.
- `project-lint`: no new finding.
- `mobile-builder-build`: production build.
- Schema and notes up to date, test data removed.
