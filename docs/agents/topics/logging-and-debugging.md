# Logging and finding mistakes

Read this before you write a log line or look for a bug. Part of [Building applications with Retold](../../../AGENTS.md).

Every service, view, provider and application has `this.log`. The meadow endpoints already log each write and each error. Do not add a logger, a request log or a metrics library.

## Write to the log

```javascript
const libFable = require('fable');

const _Fable = new libFable(
	{
		Product: 'Bookstore',
		LogStreams:
		[
			{ loggertype: 'simpleflatfile', level: 'info', path: `${__dirname}/bookstore.log` }
		]
	});

_Fable.log.trace('Below the level, so nobody sees it');
_Fable.log.info('Order saved', { IDOrder: 12 });
_Fable.log.error('Order refused', { IDOrder: 13, Reason: 'No lines' });

const tmpStart = _Fable.log.getTimeStamp();
_Fable.log.logTimeDeltaRelative(tmpStart, 'Import finished');
```

- The levels are `trace`, `debug`, `info`, `warn`, `error` and `fatal`.
- The first parameter is a sentence. The second is an object with the facts. Do not glue the facts into the sentence.
- `simpleflatfile` writes to the file and to the console. `{ loggertype: 'console', level: 'info' }` writes only to the console. If you list both, every line is on the console twice.
- Without `LogStreams`, everything goes to the console.
- **Never log** passwords, tokens, cookies or whole request bodies.

In the browser, the same calls write to the browser's console. Set `LogStreams` in `Bookstore-Configuration.json`, or in the application's `pict_configuration`.

## Find a mistake in the browser

Look at the console first. `_Pict` is the running app, and you can ask it:

| In the console | Shows |
|---|---|
| `_Pict.AppData` | All data of the pages |
| `Object.keys(_Pict.views)`, `Object.keys(_Pict.providers)` | What is registered, and under which name |
| `_Pict.views['Bookstore-Home'].render()` | Whether the view draws by itself |
| `_Pict.parseTemplate('{~D:AppData.Home~}')` | What a template makes |
| `_Pict.LogNoisiness = 3` | From now on, much more in the log. 0 is quiet, 5 is everything. |

| You see | Look at |
|---|---|
| An empty page | The element the view draws into: does it exist yet? `DefaultDestinationAddress` |
| A template tag as text on the page | Its name: nobody registered this tag |
| A place in the text that stays empty | The address: is the value there in `_Pict.AppData`? |
| A view without its style | `injectCSS()` after the render |
| Old code after a change | `npm run build`, then a reload |

## Find a mistake on the server

Read the log from the first error, not from the last. Send the request with `curl`, without the browser. If the server answers right, the mistake is in the browser.

If a method or an option does not do what you expect, read the module in `node_modules/<module>/source/`. If it still looks like a bug in a module, take your own code away until it works, and tell the human what you found. Do not write a copy of the module.

## More

- [`fable-log`](https://github.com/fable-retold/fable-log): the README
- [`pict-provider-progress`](https://github.com/fable-retold/pict-provider-progress): showing users how far a long job is
