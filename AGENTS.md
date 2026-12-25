# Building applications with Retold

This guide is for any LLM or agent that writes code with the Retold modules. Read it before you write code.

## The rule

1. **Before you write code, find the module that does it.** The table below names it. Read its topic page.
2. **Use the module as it is.** First its settings, then the hooks it offers, then a view or an endpoint of your own next to it.
3. **If no module does it, stop and ask the human** before you write your own. Say what you looked for and where.

These modules run in production for millions of users. Sign-in, navigation, lists and saving already work, and the people you work with know them. Code you invent for the same job brings back bugs that were solved here long ago, and somebody has to take it out again.

## Find the module

Read the page of a topic before you work on it. The pages are short.

| You need | Use | Read |
|---|---|---|
| Sign-in, sessions, cookies, tokens | `orator-authentication` (server), `pict-section-login` (browser) | [sign-in](docs/agents/topics/sign-in.md) |
| Pages, routes in the browser, menu, app shell | `pict-application`, `pict-view`, `pict-router`, `pict-section-navigation` | [pages-and-navigation](docs/agents/topics/pages-and-navigation.md) |
| Dialogs, confirmations, toasts | `pict-section-modal` | [pages-and-navigation](docs/agents/topics/pages-and-navigation.md) |
| Lists, search, filters, paging, record pages | `pict-section-recordset` | [lists-and-forms](docs/agents/topics/lists-and-forms.md) |
| Forms, calculated fields | `pict-section-form`, `pict-section-form-host` | [lists-and-forms](docs/agents/topics/lists-and-forms.md) |
| Dashboards and charts | `pict-section-recordset` with the `Chart` input of `pict-section-form` | [dashboards-and-charts](docs/agents/topics/dashboards-and-charts.md) |
| Templates | the template engine in `pict` | [templates-and-solvers](docs/agents/topics/templates-and-solvers.md) |
| Math, exact numbers | the solver in `fable` (expression parser) | [templates-and-solvers](docs/agents/topics/templates-and-solvers.md) |
| Themes | `pict-section-theme`, `pict-provider-theme` | [themes](docs/agents/topics/themes.md) |
| Rich text, equations, drawings, documents | `pict-section-markdowneditor`, `pict-section-equation`, `pict-section-excalidraw`, `pict-section-content` | [content-and-workspaces](docs/agents/topics/content-and-workspaces.md) |
| A workspace around one complex thing | `pict-section-workspace` | [content-and-workspaces](docs/agents/topics/content-and-workspaces.md) |
| Tables, model, migrations | `stricture`, `meadow`, `meadow-migrationmanager` | [data-model](docs/agents/topics/data-model.md) |
| Databases | `meadow-connection-mysql`, `meadow-connection-mssql`, `meadow-connection-postgresql`, `meadow-connection-sqlite`, `meadow-connection-mongodb` | [data-model](docs/agents/topics/data-model.md) |
| REST endpoints for tables, and who may call them | `meadow-endpoints` and its hooks, `retold-data-service` | [server-endpoints](docs/agents/topics/server-endpoints.md) |
| Endpoints of your own, static files, proxy | `orator`, `orator-static-server`, `orator-http-proxy` | [server-endpoints](docs/agents/topics/server-endpoints.md) |
| Logging, finding a mistake | `this.log` in every service (`fable-log`) | [logging-and-debugging](docs/agents/topics/logging-and-debugging.md) |
| Files: handing out, uploads, a store | `orator-file-service`, `parime` | [files-and-media](docs/agents/topics/files-and-media.md) |
| Long or repeated work, with a record of each run | `ultravisor` | [repeatable-work](docs/agents/topics/repeatable-work.md) |
| Converting images and documents | `orator-conversion`, `retold-sharp` | [files-and-media](docs/agents/topics/files-and-media.md) |
| Building an app, putting it on a server | `quackage` | [build-and-package](docs/agents/topics/build-and-package.md) |
| Wizards, data import, checklists, boards, pickers, comments, media players, shortcuts, workflows, reports, command line and more | many | [more-modules](docs/agents/topics/more-modules.md) |

Where to read about a module: `modules/<group>/<module>/` in this repository (README, `docs/`, `example_applications/`), or `node_modules/<module>/README.md` in an app. Nothing in the table fits? Look in [more modules](docs/agents/topics/more-modules.md), then search `Retold-Modules-Manifest.json`, which lists every module with a description. Only then say that there is none.

## Never write your own

- **Sign-in page, cookie, session or token check.** `orator-authentication` and `pict-section-login` do it.
- **One HTML page per screen.** An app has one HTML page and one Pict application. A screen is a view, a route and a navigation entry.
- **List, table, paging, search, filter or record page.** `pict-section-recordset` makes them from configuration.
- **Endpoints for a plain table.** `meadow-endpoints` makes them. Rules go into its hooks. Write an endpoint only for work that belongs to no table, or for a service that calls with a token.
- **Boot loader, request log or metrics.** `fable`, `orator` and `retold-data-service` start the app and write the log.
- **HTML from strings.** Use templates. No `+`, no loop that adds up HTML, no `innerHTML`.
- **`window.confirm`, `alert`, `prompt`.** Use `pict-section-modal`.
- **`addEventListener` in a view.** The next render throws the listener away. Write `onclick=` in the template.
- **An own `render()`,** or a lifecycle hook that forgets `super`. Use `onBeforeRender` and `onAfterRender`, and return what `super` returns.
- **A theme switch or a set of colors.** Use the theme modules and `var(--theme-color-...)`.

## When something does not work

- **Take your own code away first.** List what the app overrides or replaces, and try it without. If it works then, delete the override. Do not repair a home-made copy of something a module does.
- **Read the module's source.** It is plain JavaScript in `modules/` or `node_modules/`. Do not guess the name of an option or a method.
- **Do not change a shared module for one app.** Many apps run it. If it needs something new, ask the human. New behavior there is an option, off by default, and described in its README.

## Start a new app

[`docs/agents/bookstore/`](docs/agents/bookstore/) is a small app that runs: sign-in, menu, a page with data, a list with record pages, a form, a chart and a theme. Copy it and change it. Do not start from an empty folder. The topic pages explain its files.

```bash
cp -R docs/agents/bookstore ../my-app && cd ../my-app
npm install
npm run model
npm run build
BOOKSTORE_PASSWORD=choose-one npm start
```

Then open `http://localhost:8080` and sign in as `admin`. The password is only needed at the first start, which makes this user. Run the tests with `npm test`. The app needs a Node.js version that has `node:sqlite`; it was tested with version 22.

| File | What it is |
|---|---|
| `model/BookStore.mddl` | The tables. `npm run model` compiles them with `stricture`. |
| `server/Server.js` | The API server: database, endpoints for every table, sign-in, static files. |
| `server/Book-Endpoints.js` | A rule for books, and an endpoint that belongs to no table. |
| `source/Bookstore-Application.js` | The Pict application: views, routes, what happens after the sign-in. |
| `source/Bookstore-Configuration.json` | Menu, lists and options. Most changes belong here. |
| `source/views/` | One file per view. |
| `html/index.html` | The only HTML page. |
| `test/` | Tests of the server: the sign-in, the rule and the report. Add one for each rule you write. |

To add a table: put it into the `.mddl` file, run `npm run model`, and add an entry to `DefaultRecordSetConfigurations`, one to `Manifests` for its form, and one to `NavigationGraph`. After a build and a restart it has endpoints, a list and record pages, and you wrote no JavaScript.

To give the app its own name:

1. `package.json`: `name`, `main`, and the `.mddl` file in the script `model`. The bundle is called after `name`: `bookstore` becomes `bookstore.min.js` and `window.Bookstore`.
2. `html/index.html`: both of these, the title, and `Bookstore-App`, which is also in the shell view.
3. `source/`: the files, classes and views called `Bookstore`, and `Product` in the configuration.
4. `server/Server.js` and `test/`: `BOOKSTORE_PASSWORD`, `BOOKSTORE_DATABASE` and the name of the database file, which is also in `.gitignore`.

Search for `bookstore` at the end, in capital and small letters. Nothing should be left.

## Code style

- Plain JavaScript, no TypeScript. Tabs, no spaces. Opening braces on a line of their own.
- `pName` for parameters, `tmpName` for variables in a function, `libName` for what you `require`, `fName` for callbacks.
- Views and services are classes that extend the module's class. The state of a page lives in `pict.AppData`, as data, never as HTML.
- Follow the code around you. Write tests with Mocha in TDD style (`suite`, `test`), run by `npm test`.

## Before you say it is done

1. Start the app, sign in, and click through what you changed, from the first page. Reload on it too.
2. Look for errors in the browser console and in the server's log.
3. Read your change again with [Never write your own](#never-write-your-own) next to it.

## Working on the modules themselves

This repository also holds the modules, each in a git repository of its own, and the tool that manages them. Read [this repository](docs/agents/topics/this-repository.md) before you change anything outside of an app.
