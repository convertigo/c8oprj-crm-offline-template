# Traps met while building the template

## Writing

- With `merge`, a field that is not sent keeps its value. To empty it, send `''`.
- Arrays are merged item by item: `_use_merge_<field>` = `override` replaces them.
- A form writes every control it contains. A control whose name starts with `__` is not written.
- **Every *Post Data* started by `onSubmit` also writes the fields of the form, even in another document.** To write another record, publish an event and handle it in `NgxApp`.
- A disabled control is not in the values of the form: `merge` keeps the stored value.
- Several clicks on Save: use the local `saving`, as `TicketForm` does. `throttleTime` has no effect on `onSubmit`.

## Reading

- `marker` and `__live` names are global. Two pages with the same one show each other's data.
- `list_rows` and `own_rows` emit `null`: read `doc`, with `include_docs`.
- `listen()` answers `{}` when there is no data: test `?.rows` or `?._id`.
- A search returns one row per word: pass the rows through `uniqueRows` or `pageRows`.
- Do not show a whole list with `search_fields`: read a page.
- The first read of a new view builds its index, several seconds on a large database.
- A design document with a wrong entry breaks every list. Go back to the last good version.

## Grids

- `overlayNoRowsTemplate` is needed: without it an empty grid fails without a message.
- No double quote in the script of the columns: the compilation breaks.

## Pages and actions

- Sibling actions run in parallel, children wait for their parent.
- No `await` in the code of an action: chain the promises.
- After a network failure, the children of a *Call* also run, with an empty `parent.out`: test it before saying that it worked.
- *Navigate Page* fails inside a shared component: publish `openPage` with `{url}`.
- Read a style with `childrenDepth: 0` before you write it again, or its content is lost.
- An expression shown in a template (attribute, icon name, loop) is not TypeScript: no `as any`, or the compilation stops with NG5002. Casts are only for actions.
- `databaseobject-tree-apply` removes the quotes of the default value of a component variable (`'ticket'` becomes `ticket`, error TS2304). Read it back.
- A line of code that is too long is cut: one short instruction per line.

## Texts

- The text of an object is the key of the dictionaries. The page looks for it with every character other than a letter without accent, a digit or `_` replaced by `_`, cut at 40 characters. Add both forms, as the dictionaries do: `"Ville : "` and `"Ville___"`.
- A label followed by a value keeps its last space in the dictionary: `"Ville : "`, not `"Ville :"`.

## Viewer

- After a project is deleted while its viewer is open, its browser can stay alive and keep the control port of the Studio. The new viewer shows the application, but `viewer-sign-in` answers `no_viewer`. Do not stop the process: ask the user to restart the Studio.
- The Studio has one controlled browser. If the viewer of another project was opened first, the browser stays on it and `mobile-builder-open` answers `browserControlReady:false` for yours. Open only the viewer of the project to test. If it is too late, `viewer-sign-in` with the `url` of your viewer moves the controlled browser to it.
- Ionic keeps the pages already opened: start a selector with the tag of the page (`page-ticketform`). To choose in an `ion-select`, click the `ion-select` itself, not the button inside it.
- After a restart of the builder, the controlled page can be hidden (`document.visibilityState` is `hidden`): the lists look empty and the totals stay at 0. It is not a defect. Take a screenshot before you read the page, and again after each navigation. Animations never end in this state: never `await` the `open()` of an `ion-select` or of a modal in a script, the call hangs.
- Do not fill an `ion-select` by setting its `value` in a script: the form does not receive it and the record is incomplete.

## Long lots

- `batch-call` starts no new call after 40 seconds. The answer gives `resume`: send the same file again with `resumeFrom`, until nothing remains. The project is saved at the end only.
- After the lot, read an object back: `partial` can mean a simple warning.

## Synchronization

- `StartSync` is the only place that starts it. Never make the sign-in wait for it.
- **If the server refuses one document, it refuses the whole batch**, and the synchronization tries again without end. `RebuildWhenGroupsChange` handles this case: do not remove it.
- If two devices edit the same document offline, FullSync keeps one version as the current one.
- Do not add your own reconnection: the SDK signs in again when the network is back.
- Never empty `localStorage` to "fix" a problem: the user loses the session and the link to the local database.

## Rights

- `c8oGrp` is a text or an object `{group: true}`. An array does not work.
- A member of a group can read **and** change the documents.
- Groups are read at sign-in. A new member signs in again to receive the records.
- FullSync does not send old documents to a new member, and does not remove the copies of a former member. `StartSync` handles both.
- `ownerId` and `teamId` are written by the application: a rule that matters is checked by the server.

## Known findings of project-lint

The template has one false error (`SEQ-SIGNIN-UNCHECKED` on `setup_database`, `setup_crm` in the template), three false warnings on `GridPager` and one on the sign-out, which is in `AppHeader`. Anything else is new.
