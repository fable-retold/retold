# More modules

Look here when no other topic has what you need. Part of [Building applications with Retold](../../../AGENTS.md). All of them are on npm. Read the README of a module before you use it: `node_modules/<module>/README.md`, or `https://github.com/fable-retold/<module>`.

## In the browser

| You need | Module |
|---|---|
| A select with search, for one or many values | `pict-section-picker` |
| A dropzone for files | `pict-section-upload` |
| To show any kind of file | `pict-section-fileview` |
| Very large pictures, to zoom into | `pict-section-openseadragon` |
| A code editor | `pict-section-code` |
| To edit a JSON object as a tree | `pict-section-objecteditor` |
| Diagrams with boxes and lines that people arrange | `pict-section-flow` |
| Bars to choose a range from | `pict-section-histogram` |
| Comments on a record, a file or a part of it | `pict-section-comments` |
| Tabs | `pict-section-tabbar` |
| Users: list, edit, change the password | `pict-section-usermanagement` |
| Help inside the app | `pict-section-inlinedocumentation` |
| A table to type in, like a spreadsheet | `pict-section-tuigrid` |
| How far a long job is | `pict-provider-progress` |

## On the server and in tools

| You need | Module |
|---|---|
| To describe the shape of an object, and read values by address | `manyfest` |
| To import and map CSV and JSON into tables | `meadow-integration` |
| To collect raw records from many places and see what changed | `bibliograph` |
| Unique IDs | `fable-uuid`, as `this.fable.getUUID()` |
| Calls to other servers | The REST client in `fable` |
| A command line tool | `pict-service-commandlineutility` |
| An app in the terminal | `pict-terminalui` |
| A finished API server to try things with | `retold-harness` |
| A documentation site from Markdown | `pict-docuserve`, `indoctrinate` |

## Not in the list?

1. Look through [all modules](../../architecture/modules.md).
2. Search `modules/` in this repository, or npm for `pict-section-` and `fable-`.
3. Nothing? **Ask the human** before you write it. Say what you looked for and where.
