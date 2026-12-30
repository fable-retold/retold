# Pages and navigation

Read this before you add a screen, a menu entry, a route or a dialog. Part of [Building applications with Retold](../../../AGENTS.md).

An app has **one** HTML page and **one** Pict application. A screen is three things:

1. a **view** (`pict-view`), which draws it,
2. a **route** (`pict-router`), which opens it,
3. a **navigation entry** (`pict-section-navigation`), which leads to it.

First ask whether you need a view at all. A list or a record page of a table comes from configuration: see [lists and forms](lists-and-forms.md).

The example is the app in [`docs/agents/bookstore/`](../bookstore/). [Start a new app](../../../AGENTS.md#start-a-new-app) says how to run it.

## 1. The view

`source/views/PictView-Bookstore-Home.js` shows the newest books. The configuration holds the templates and says where they are drawn:

```javascript
// source/views/PictView-Bookstore-Home.js
	Templates:
	[
		{
			Hash: 'Bookstore-Home-Template',
			Template: /*html*/`
<div class="pict-ui-side-head">
	<h1 class="pict-ui-title">New books</h1>
	<button class="pict-ui-button" type="button" onclick="{~P~}.views['Bookstore-Home'].load()">{~I:Refresh~} Refresh</button>
</div>
{~TS:Bookstore-Home-Row:AppData.Home.Books~}
{~TS:Bookstore-Home-Empty:AppData.Home.EmptySlot~}`
		},
		{
			Hash: 'Bookstore-Home-Row',
			Template: /*html*/`
<a class="pict-ui-item" href="#/PSRS/Book/View/{~D:Record.GUIDBook~}">
	<span class="pict-ui-item-name"><span>{~RecordText:D:Record.Title~}</span></span>
	<span class="pict-ui-item-detail">{~RecordText:D:Record.Genre~} {~D:Record.PublicationYear~}</span>
</a>`
		},
		{ Hash: 'Bookstore-Home-Empty', Template: /*html*/`<p class="pict-ui-empty">There are no books yet.</p>` }
	],
	Renderables:
	[
		{ RenderableHash: 'Bookstore-Home-Display', TemplateHash: 'Bookstore-Home-Template', DestinationAddress: '#PRSP_Container', RenderMethod: 'replace' }
	]
```

The class gets the data, puts it into `AppData`, and renders. It makes no HTML:

```javascript
// source/views/PictView-Bookstore-Home.js
	load()
	{
		this.pict.EntityProvider.getEntitySetPage('Book', 'FSF~CreateDate~DESC~0', 0, 5,
			(pError, pBooks) =>
			{
				if (pError)
				{
					this.pict.views['Pict-Section-Modal'].toast('The books could not be read.', { type: 'error' });
				}
				let tmpBooks = Array.isArray(pBooks) ? pBooks : [];
				this.pict.AppData.Home = { Books: tmpBooks, EmptySlot: (tmpBooks.length > 0) ? [] : [{}] };
				this.render();
			});
	}
```

| Tag | What it does |
|---|---|
| `{~D:Record.Title~}`, `{~D:AppData.Home.Count~}` | Writes a value as it is, markup included |
| `{~RecordText:D:Record.Title~}` | Writes a value as text. Use it for everything a person typed. It comes with `pict-section-recordset` and needs `RecordSetEscapeText: true`. |
| `{~TS:Row-Template:AppData.Home.Books~}` | Draws a template once for each item of an array. This is your loop. |
| `{~TS:Some-Template:AppData.Home.EmptySlot~}` with `[]` or `[{}]` | This is your `if` |
| `{~P~}` | The Pict object, for `onclick` |
| `{~I:Refresh~}` | An icon. Do not write SVG by hand. |

`pict.EntityProvider` reads and writes records of the meadow endpoints: `getEntity`, `getEntitySet`, `getEntitySetPage`, `createEntity`, `updateEntity`, `deleteEntity`. Do not write `fetch` for them.

## 2. The route

The application adds the views and the router in its constructor, and the routes before it shows the sign-in:

```javascript
// source/Bookstore-Application.js
		this.pict.providers.PictRouter.addRoute('/Home', () => this.pict.views['Bookstore-Home'].load(), 'Home');
```

The third argument is the title of the browser tab. A route can have parameters: `/Shelf/:Name` gives the handler `pData.data.Name`.

Routes must wait for the sign-in, because before it there is no place to draw a page. The option `SkipRouteResolveOnAdd: true` of the router does that while routes are added, and its hook `before` when the address changes on the sign-in page:

```javascript
// source/Bookstore-Application.js
		this.pict.providers.PictRouter.router.hooks(
			{
				before: (fOpen) => fOpen(this.pict.AppData.Session?.LoggedIn === true),
				after: (pMatch) => this.pict.views['Bookstore-Shell'].markPage(pMatch)
			});
```

The hooks must stand before the first route. After the sign-in, the application draws the shell and then opens the address the user came with:

```javascript
// source/Bookstore-Application.js
	showApplication()
	{
		this.pict.views['Bookstore-Shell'].render();
		// The address is in the history already. A second entry for it would take away the first press on Back.
		this.pict.providers.PictRouter.navigate(window.location.hash.replace(/^#\/?/, '') || 'Home', { historyAPIMethod: 'replaceState' });
	}
```

So links, reloads and the Back button work, with nothing to write in the views.

## 3. The navigation entry

```json
// source/Bookstore-Configuration.json
				{ "Name": "Home", "Icon": "Home", "Route": "#/Home", "Description": "The newest books" },
```

`pict-section-navigation` draws the menu from `NavigationGraph`, with search. The top level holds the groups, and their `Children` are the entries. It can also draw cards, a list or a command palette from the same graph. Do not build a menu in a template.

The menu marks the page that is open. The hook `after` calls `markPage()` in the shell after every page, no matter how it was opened, and the menu finds the entry by the address. A record, or a list with a search, marks the list of its table. For a new page you write nothing.

## The shell

`source/views/PictView-Bookstore-Shell.js` is the frame around every page: the menu, the user's name, the sign-out button, and one element where pages are drawn. That element is called `PRSP_Container`, because the record pages of `pict-section-recordset` draw into it. Your own views use the same one.

```javascript
// source/views/PictView-Bookstore-Shell.js
	onAfterRender(pRenderable, pAddress, pRecord, pContent)
	{
		this.pict.providers['Pict-Navigation'].renderSidebarDocked('#Bookstore-Navigation');
		this.pict.views['Theme-Button'].render();
		this.pict.CSSMap.injectCSS();
		return super.onAfterRender(pRenderable, pAddress, pRecord, pContent);
	}
```

CSS goes into `CSS` in the view's configuration, with colors from `var(--theme-color-...)`: see [themes](themes.md). `injectCSS()` writes it into the page.

## Dialogs and messages

```javascript
// source/Bookstore-Application.js
		this.pict.views['Pict-Section-Modal'].confirm('Sign out of the bookstore?', { confirmLabel: 'Sign out' }).then(
			(pConfirmed) =>
```

`confirm()` answers `true` or `false`, `toast()` shows a short message, and `show()` takes content and buttons of your own.

## Mistakes LLMs make

| Wrong | Right |
|---|---|
| A second `.html` file for a new screen | A view, a route and a navigation entry |
| Each screen checks the session | The router's hook `before` opens no page until the sign-in, and the server's guard refuses the rest |
| `tmpHTML += '<li>' + pBook.Title + '</li>'` | `{~TS:Row-Template:AppData.Home.Books~}` |
| HTML in `AppData` | Data in `AppData`, HTML in templates |
| `document.getElementById('X').innerHTML = ...` | Change `AppData`, then `this.render()` |
| `addEventListener` in `onAfterRender` | `onclick="{~P~}.views['My-View'].save()"` in the template |
| Overriding `render()` | `onBeforeRender()` or `onAfterRender()`, with `return super...` at the end |
| `window.location.hash = ...` in a view | `this.pict.providers.PictRouter.navigate('/Home')` |
| An own `hashchange` listener or route table | `pict-router`. What has to happen after every page goes into its hook `after`, next to `markPage()` |
| `window.confirm()` | `pict-section-modal` |

## More

- [Pict guide](../../../modules/pict/CLAUDE.md): views, templates, lifecycle, icons, CSS, in full
- [`pict-router`](https://github.com/fable-retold/pict-router), [`pict-section-navigation`](https://github.com/fable-retold/pict-section-navigation), [`pict-section-modal`](https://github.com/fable-retold/pict-section-modal): the README of each
