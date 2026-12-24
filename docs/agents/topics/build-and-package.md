# Building and packaging

Read this before you change how an app is built, or put it on a server. Part of [Building applications with Retold](../../../AGENTS.md).

`quackage` builds. It is a development dependency of every app, and its command is `quack`. Do not add webpack, vite, esbuild or a `gulpfile` of your own.

## The scripts of an app

```json
// package.json
	"scripts": {
		"model": "stricture full model/BookStore.mddl -o ./model/ -p MeadowModel",
		"build": "quack build && quack copy",
		"start": "node server/Server.js",
		"test": "quack test"
	},
```

| Command | What it does |
|---|---|
| `npm run model` | Compiles the tables. Run it after each change to the `.mddl` file. |
| `quack build` | Makes the browser bundle from `main` in `package.json`, in `dist/` |
| `quack copy` | Copies what `copyFiles` in `package.json` lists: the HTML page, `pict` and other libraries |
| `npm test` | Runs the tests in `test/` with Mocha. The example starts the real server with an empty database and asks it over HTTP. |
| `npx quack check-dependencies` | Finds dependencies that point to a folder on your computer |

The bundle has the name from `package.json`: `bookstore` becomes `dist/bookstore.min.js` and `window.Bookstore`. `quack build` also writes the files it needs for itself, such as `.gulpfile-quackage.js`. Leave them out of git.

## A library in the browser

`pict` is not part of the bundle. The page loads it first, and the bundle after it. Do the same with other large libraries: list the file in `copyFiles`, and load it in `html/index.html`.

```json
// package.json
		{
			"from": "./node_modules/chart.js/dist/chart.umd.js*",
			"to": "./dist/"
		}
```

Load nothing from a CDN: an app must also run without the internet.

## Put it on a server

After `npm run model` and `npm run build`, the server needs four things: `package.json`, `server/`, `model/` and `dist/`. There, install only what runs:

```bash
npm install --omit=dev
npm start
```

- Settings that differ between computers come from the environment: `PORT`, the database, and `COOKIE_SECURE=true` behind HTTPS. Never write a password into a file of the project.
- If the app runs in a container, build in one stage and copy these four into the next one, before `npm install --omit=dev`.
- A second start must find the same database. Keep its file or its server outside of the app's folder.

**Deploying, publishing and pushing are up to the human.** Prepare it, and hand over the commands.

## Mistakes LLMs make

| Wrong | Right |
|---|---|
| A new bundler, or TypeScript | `quack build` |
| Changing files in `dist/` | Change `source/` or `html/`, then build |
| `<script src="https://cdn...">` | `copyFiles` |
| A copy of a module in the app's own folder | The dependency in `package.json` |
| `"file:../some-module"` left in `package.json` | A version from npm |
| Changing `name` only in `package.json` | `html/index.html` has the name twice |

## More

- [`quackage`](https://github.com/fable-retold/quackage): the README, and `npx quack --help`
