# Change the code of a FullSync view

The Convertigo tools do not read or write the code of a view. **For this code only, edit the file of the connector directly**: `_c8oProject/connectors/<connector>.yaml` (`crm.yaml` in the template; in a copy, the name given to its database). It is the one exception to the rule "never edit the YAML of a project".

## What the exception covers

- **Allowed**: read this file, and change, add or remove a view inside the `docdata` blocks of the design documents `app_views` and `server_views` (`crm_core` and `crm_server` in the template).
- **Not allowed**: anything else in this file (transactions, listeners, variables, comments, properties), and any other YAML file. Use the Convertigo tools for them: for example `databaseobject-tree-apply` for the transaction that reads a new view of `server_views`.
- If the Studio asks for a confirmation before a change, or is read only, the exception does not change that.

## Procedure

1. **Group** all the view changes of the lot. Each change of a design document rebuilds its indexes on every device.
2. **Save first**: `project-save`. The reload of step 6 reads the files again, and a change that is only in memory would be lost.
3. **Keep a copy** of the file in the temporary folder of the conversation, unless Git already has this exact version.
4. **Edit the view** in `docdata`. Replace the whole entry of the view, not a part of it.
5. **Check the file before the reload**:
   - the difference with the copy shows only the entries you wanted to change;
   - the text of `docdata`, once `''` is read as `'`, is a valid JSON document (some views of the template have line breaks inside `map`: a strict parser refuses them, Convertigo accepts them, leave them as they are);
   - every `map` is a valid JavaScript function.
6. **Call `project-reload` at once, before any other change with the tools.** Otherwise the next save writes the old views again, and your code is lost. In the Studio the viewer closes: open it again with `mobile-builder-open`.
7. **Prove it with a real read**: a view of `app_views` in the viewer, a view of `server_views` with its transaction. The first read builds the index and takes several seconds. Read also one view that you did not change: it must still answer.
8. **Tell the user** which views you changed in the file.

If a list becomes empty, or a view does not answer after the reload, the design document is probably invalid. Put the copy back, call `project-reload`, then look for the mistake. Do not repair by trial on the file.

## Format

`docdata` holds one JSON document, in a YAML block between two single quotes:

```
"tickets_by_team": {
  "map": "function (doc) { if (doc.type !== ''ticket'' || doc.deleted) return; emit([doc.teamId, doc.createdAt], null); }",
  "reduce": "_count"
},
```

- **`map` on one line.** A function on several lines is easy to break.
- Every `'` of the JavaScript is written `''`. Use `'` in the code, not `"`: a `"` must be written `\"`.
- A `/` is written `\/`, and a `\` is written `\\`.
- No comment `//` in the function: on one line, it hides the rest of the code.
- A comma between two views, none after the last one.
- `reduce` only when it is needed: `_sum`, `_count` or `_stats`.
- Keep the indentation of the block.

## What the code must respect

- Test `doc.type`, then `doc.deleted`, except for the key `trash` of `list_rows` and for the views that must see the trash.
- Accept a missing field: the old documents do not have it.
- `emit(key, null)`, or a small value. The page reads the document with `include_docs` when it needs it.
- `list_rows` and `own_rows` keep the same condition and the same sort for a type.
- Views read by the pages in `app_views`, views read by the server in `server_views`.
