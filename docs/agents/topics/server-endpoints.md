# Endpoints on the server

Read this before you add an endpoint, a rule about who may do what, or a file the server hands out. Part of [Building applications with Retold](../../../AGENTS.md).

- **Reading and writing a table:** `meadow-endpoints` makes the endpoints. `retold-data-service` starts it for every table in the model. You write nothing.
- **A rule about a table:** a hook on those endpoints.
- **Work that belongs to no table,** such as a report or a call to another service: an endpoint of your own with `orator`.

The example is the app in [`docs/agents/bookstore/`](../bookstore/). [Start a new app](../../../AGENTS.md#start-a-new-app) says how to run it.

## What every table has

For a table `Book`, with the prefix `/1.0/`:

| Request | What it does |
|---|---|
| `GET Book/1` | One record |
| `POST Book`, `PUT Book`, `DELETE Book/1` | Add, change, delete. A `PUT` may send only the ID and the changed columns. |
| `GET Books/0/50` | A page: start at 0, at most 50 records |
| `GET Books/FilteredTo/FBV~Genre~EQ~SF~FSF~Title~ASC~0/0/50` | Filtered and sorted |
| `GET Books/Count`, `GET Books/Count/FilteredTo/...` | How many |
| `GET Books/Distinct/Genre` | The different values of a column |
| `PUT Book/Upsert` | Add, or change if the GUID exists |
| `GET Book/Undelete/1` | Bring a deleted record back |
| `POST Books/Query` | A long filter in the body: `{ "Filter": "...", "Begin": 0, "Cap": 50 }` |

A filter is a list of parts with `~` between them: `FBV~Column~EQ~Value`. Others are `NE`, `GT`, `LT`, `LK` (with `%25` for any text), and `INN` for a list. `FSF~Column~ASC~0` sorts. Deleting only marks the record, and every read leaves the marked ones out. In the browser, let `pict-section-recordset` and `EntityProvider` build these addresses.

## A rule about a table

```javascript
// server/Book-Endpoints.js
	const tmpController = pFable.MeadowEndpoints.Book.controller;
	const checkTitle = (pRecord, fHookComplete) =>
	{
		let tmpHasTitle = (typeof(pRecord.Title) === 'string') && (pRecord.Title.trim().length > 0);
		return fHookComplete(tmpHasTitle ? null : tmpController.ErrorHandler.getError('A book needs a title.', 400));
	};
	tmpController.BehaviorInjection.setBehavior('Create-PreOperation',
		(pRequest, pRequestState, fHookComplete) => checkTitle(pRequestState.RecordToCreate, fHookComplete));
```

The text of the error reaches the user: the record page shows it as a message.

| To | Hook | Look at |
|---|---|---|
| Check or complete a new record | `Create-PreOperation` | `pRequestState.RecordToCreate` |
| Check a change | `Update-PreOperation` | `RecordToModify` (only what was sent) and `OriginalRecord` |
| Refuse a delete | `Delete-PreOperation`, `Undelete-PreOperation` | `Record` |
| Do something after a write | `Create-PostOperation`, `Update-PostOperation`, `Delete-PostOperation` | `Record` |
| Change what one record answers | `Read-PostOperation` | `Record` |
| Change what a list answers | `Reads-PostOperation` | `Records` |

Who is asking is in `pRequestState.SessionData.UserID`. Upserts and writes of many records run the hooks for creating and updating too. When a hook refuses an upsert, nothing is saved, but the caller does not see your message: one record answers 500, and `Upserts` answers 200 without the record.

- **Use only names that the module calls.** A hook with a wrong name is accepted and never runs. `Reads-PreOperation`, for example, does not exist. Search for the name in `node_modules/meadow-endpoints/source/endpoints/` first.
- **There is one hook for each name.** A second `setBehavior` with the same name takes the first one's place.
- **Test the refusal.** `test/Bookstore-Server_tests.js` sends the forbidden requests and checks that they fail. Copy it for your own rules.

## Who may see which records

The guard in `server/Server.js` lets only signed-in users in. After that, **every user can read every record.** A hook can refuse to write:

- Rules on writes work well: compare the `CreatingIDUser` of `OriginalRecord` or `Record` with the user, and refuse with `getError('Record not Found', 404)`.
- **"Users may only see their own records" is not solved by adding a filter in a hook.** The caller sends a filter too, and a filter with *or* in it gets past yours. No public module closes this today. **If the app needs it, stop and ask the human.** Do not ship your own version of it.
- Hiding records in the browser protects nothing.

For a server that strangers can reach, also set `MeadowEndpointsRefuseMalformedRequests: true` in the Fable settings. It refuses requests that make no sense instead of guessing.

## An endpoint of your own

```javascript
// server/Book-Endpoints.js
	pFable.Orator.serviceServer.get('/1.0/Report/BooksByGenre',
		(pRequest, pResponse, fNext) =>
		{
			readBooksByGenre(pFable,
				(pError, pCounts) =>
				{
					if (pError)
					{
						pFable.log.error('The genre report failed.', { Error: String(pError) });
						pResponse.send(500, { Error: 'The report could not be made.' });
						return fNext();
					}
					pResponse.send({ Genres: pCounts });
					return fNext();
				});
		});
```

- Add it in `onAfterInitialize()`. An address under `/1.0/` is behind the guard, like the others.
- `serviceServer` has `get`, `post`, `put`, `patch` and `del`. To read a JSON body, use `postWithBodyParser`, `putWithBodyParser` or `patchWithBodyParser`; it is in `pRequest.body`.
- Read and write through the data layer: `pFable.DAL.Book`. [Data model](data-model.md) shows how. Never put SQL together from text.
- **Hooks do not run for your endpoint.** It has to check for itself who may see what it answers.
- Call `fNext()` once on every way out.

## Files and other servers

The example hands out `dist/` with `this.fable.Orator.addStaticRoute(folder, 'index.html')`. To pass requests on to another server, use `orator-http-proxy` with `DestinationURL` and `RequestPrefixList`. For files of users, see [files and media](files-and-media.md).

## Mistakes LLMs make

| Wrong | Right |
|---|---|
| `GET /api/books` written by hand | `GET /1.0/Books/0/50` is there |
| An endpoint for each filter | `FilteredTo` |
| An endpoint only to check a value before it is saved | A `PreOperation` hook |
| A new Express server | `orator`, which runs already |
| Checking the cookie in an endpoint | The guard did it: `pRequest.UserSession` |
| Sending `pError` to the browser | Log it, and send a sentence |

## More

- [`meadow-endpoints`](https://github.com/fable-retold/meadow-endpoints) and [`retold-data-service`](https://github.com/fable-retold/retold-data-service): the README of each. For the names of hooks, trust the source.
- [`orator`](https://github.com/fable-retold/orator), [`orator-http-proxy`](https://github.com/fable-retold/orator-http-proxy), [`orator-static-server`](https://github.com/fable-retold/orator-static-server)
- [Sign-in](sign-in.md): sessions and tokens
