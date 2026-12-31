# More modules

Look here when no other topic has what you need. Part of [Building applications with Retold](../../../AGENTS.md). All of them are on npm. Read the README of a module before you use it: `node_modules/<module>/README.md`, or `https://github.com/fable-retold/<module>`.

## In the browser

| You need | Module |
|---|---|
| Steps one after the other: a wizard, a stepper or an accordion | `pict-section-accordion` |
| Tabs | `pict-section-tabbar` |
| A select with search, for one or many values | `pict-section-picker` |
| A checklist, also with levels | `pict-section-checklist` |
| A table to type in, like a spreadsheet | `pict-section-tuigrid` |
| Related records as a tree of folders to open | `pict-dataexplorer` |
| Comments on a record, a file or a part of it | `pict-section-comments` |
| Versions of a document, and what changed between two of them | `pict-section-dochistory` |
| Who did what over time, as stacked bars | `pict-section-activitygraph` |
| Bars to choose a range from | `pict-section-histogram` |
| How far a long job is | `pict-provider-progress` |
| A status page of panels, made for phones | `pict-section-surface` |
| Users: list, edit, change the password | `pict-section-usermanagement` |
| Keyboard shortcuts, with an overlay that lists them | `pict-provider-keybindings` |
| Help inside the app | `pict-section-inlinedocumentation` |
| A glossary: terms in a text explain themselves | `pict-provider-vocabulary` |

Files and media:

| You need | Module |
|---|---|
| A dropzone for files | `pict-section-upload` |
| People import CSV, TSV or Excel and map the columns to a table | `pict-section-dataimport` |
| To show any kind of file | `pict-section-fileview` |
| Only a picture, a video or a sound | `pict-section-image`, `pict-section-video`, `pict-section-audio` |
| Very large pictures, to zoom into | `pict-section-openseadragon` |
| To browse files and folders on the server | `pict-section-filebrowser` |

Boards and editors:

| You need | Module |
|---|---|
| Diagrams with boxes and lines that people arrange | `pict-section-flow` |
| A board of pictures, notes and big text, to move around | `pict-section-moodboard` |
| A whiteboard with cards and shapes (early, its API may change) | `pict-section-whiteboard` |
| A code editor | `pict-section-code` |
| To edit a JSON object as a tree | `pict-section-objecteditor` |
| People design their own forms | `pict-section-formeditor` |
| A storyboard for a video, cut by cut | `pict-editor-timeline` |
| To write and keep prompts for an LLM | `pict-section-prompteditor` |

Underneath:

| You need | Module |
|---|---|
| The app works without a network and sends its changes later | `meadow-provider-offline` |
| A form for the connection to a database | `pict-section-connection-form`, `pict-meadow-connection-manager` |
| Calls to other servers that have a sign-in of their own | `pict-sessionmanager` |
| A base class for a provider of your own | `pict-provider` |
| To look into a running app: data, views, templates | `pict-panel` |

## On the server and in tools

Data:

| You need | Module |
|---|---|
| Counts next to a list: how many per kind, per month, per range | `retold-faceting-service` |
| Records found by a filter on a related table | `meadow-graph-client` |
| To import and map CSV and JSON into tables | `meadow-integration` |
| To collect raw records from many places and see what changed | `bibliograph` |
| Several databases, each with a name | `meadow-connection-manager` |
| Another server with `meadow-endpoints` as the data source | `meadow-connection-meadow-endpoints` |
| Oracle, Solr, RocksDB or Dgraph | `meadow-connection-oracle`, `meadow-connection-solr`, `meadow-connection-rocksdb`, `meadow-connection-dgraph` |
| To describe the shape of an object, and read values by address | `manyfest` |
| Unique IDs | `fable-uuid`, as `this.fable.getUUID()` |
| A cache in memory with an age and a size | `cachetrax` |

Work and output:

| You need | Module |
|---|---|
| Work that moves through states, with rules for who may move it | `fable-workflow` |
| A worker for `ultravisor` | `ultravisor-beacon`, `ultravisor-beacon-capability` |
| Reports as HTML or PDF | `tidings` |
| To fill in PDF forms and Excel files | `manyfest-conversion` |
| Drawings and diagrams from JSON, as SVG or PNG | `pict-renderer-graph` |
| Video in several qualities for the browser | `retold-media-ladder` |

Servers and tools:

| You need | Module |
|---|---|
| Calls to other servers | The REST client in `fable` |
| HTTPS in front of an app | `orator-ssl-proxy` |
| A description of the API that people and agents can read | `orator-api-description` |
| People stay signed in when the server restarts (PostgreSQL) | `orator-session-store` |
| To give an AI agent access to the API (MCP) | `retold-mcp` |
| A command line tool | `pict-service-commandlineutility` |
| A script that runs once, with its own log | `choreographic` |
| Safe command lines for other programs | `retold-tool-manager` |
| An app in the terminal | `pict-terminalui` |
| A finished API server to try things with | `retold-harness` |
| A documentation site from Markdown | `pict-docuserve`, `indoctrinate` |

## Not in the list?

1. Search the full list. `Retold-Modules-Manifest.json` in the root of this repository has every module with a description. Try several words for what you need:

```bash
grep -i -B 2 '"Description".*wizard' Retold-Modules-Manifest.json
```

2. Check that you can install it: `npm view <module> version`. A few modules in the list are not on npm. Leave those out.
3. Nothing? **Ask the human** before you write it. Say what you looked for and where.
