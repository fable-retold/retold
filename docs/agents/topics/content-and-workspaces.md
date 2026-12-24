# Documents, equations, drawings and workspaces

Read this before you show Markdown, let people write text or draw, or build a page with tabs around one record. Part of [Building applications with Retold](../../../AGENTS.md).

| You need | Use |
|---|---|
| To show Markdown, with code, tables and diagrams | `pict-section-content` |
| To let people write Markdown, with a preview | `pict-section-markdowneditor` |
| To show a formula, or a solver's formula with its numbers | `pict-section-equation` |
| To let people draw | `pict-section-excalidraw` |
| One of these as a field of a form | The input types `Markdown`, `RichText` and `Diagram` of `pict-section-form` |
| Many tabs around one record | `pict-section-workspace` |
| Two or three tabs on a record page | The record page of `pict-section-recordset` has them already |

The examples below go into the app in [`docs/agents/bookstore/`](../bookstore/). They were run there, but they are not part of it.

## Show Markdown

`npm install pict-section-content`. In the constructor of the application:

```javascript
		this.pict.addView('Help-Content', Object.assign({}, libPictSectionContent.default_configuration, { ViewIdentifier: 'Help-Content', DefaultDestinationAddress: '#PRSP_Container', AutoRender: false }), libPictSectionContent);
		this.pict.addProvider('Content', libPictSectionContent.PictContentProvider.default_configuration, libPictSectionContent.PictContentProvider);
```

Then, in the method that the route calls:

```javascript
		this.pict.views['Help-Content'].render();
		this.pict.views['Help-Content'].displayContent(this.pict.providers.Content.parseMarkdown('# Help\n\nChoose **Books** in the menu.'));
```

**Show only text that your own team wrote.** HTML inside the Markdown goes into the page as it is, and a script in it runs. The editor and the input types show text in the same way. If users write the text and other users read it, stop and ask the human.

Formulas between `$` need the library `katex` on the page, and diagrams need `mermaid`. The README says how to load them.

## A workspace around one record

A workspace has a header, tabs, and one address for each tab. Use it when one thing has many sides, such as an order with lines, payments, files and a history. `npm install pict-section-workspace`, and describe it in `source/Book-Workspace.js`:

```javascript
module.exports =
{
	Identifier: 'BookWorkspace',
	Entity: { Name: 'Book' },
	DestinationAddress: '#PRSP_Container',
	RestClientName: 'RecordClient',
	Header: { Eyebrow: 'Book', Title: (pBook) => pBook.Title, ListRoute: '#/PSRS/Book/List' },
	Tabs:
	[
		{ Key: 'overview', Label: 'Overview', Content: { kind: 'overview' } },
		{ Key: 'history', Label: 'History', Content: { kind: 'render', ref: 'showHistory' } }
	],
	FieldGroups:
	[
		{ Name: 'Book', Fields: [{ Key: 'Genre', Label: 'Genre' }, { Key: 'PublicationYear', Label: 'Year' }] }
	],
	Renderers:
	{
		showHistory: (pProvider) => pProvider.pict.parseTemplate('<p>Added on {~DateYMD:Record.CreateDate~}</p>', pProvider.record)
	}
};
```

A tab can be an `overview` of fields, something you `render`, a view of your own (`embed`), records that point to this one (`childlist`), or linked records (`assoc`). Text that a person typed goes through `RecordText` in a template, here too.

The workspace expects a client that is a little different from the one the app has. In the constructor of the application:

```javascript
		// The workspace wants a client that answers (pError, pRecord), with addresses that begin at the table.
		this.pict.RecordClient =
		{
			getJSON: (pAddress, fCallback) => this.pict.EntityProvider.restClient.getJSON(`/1.0/${pAddress}`,
				(pError, pResponse, pRecord) => fCallback(pError || (pResponse.statusCode !== 200), pRecord))
		};
		libPictSectionWorkspace.createWorkspace(this.pict, require('./Book-Workspace.js'));
```

The routes, and the method they call:

```javascript
		this.pict.providers.PictRouter.addRoute('/Book/Workspace/:IDBook', (pMatch) => this.showBook(pMatch.data.IDBook, 'overview'), 'Book');
		this.pict.providers.PictRouter.addRoute('/Book/Workspace/:IDBook/:Tab', (pMatch) => this.showBook(pMatch.data.IDBook, pMatch.data.Tab), 'Book');
```

```javascript
	showBook(pIDBook, pTab)
	{
		this.pict.views.BookWorkspace.render();
		this.pict.providers.BookWorkspace.openTabAsync(parseInt(pIDBook, 10), pTab);
	}
```

`registerWorkspaceRoutes()` of the module does not work with the plain `pict-router`. Add the routes as above.

## A complex page of your own

If neither a record page nor a workspace fits, put it together from views. One view is the frame, with an element for each part. Each part is a view of its own, with its own file, its own template and its own `DefaultDestinationAddress`. The frame renders the parts in its `onAfterRender`. All of them read the same data in `AppData`, and only the part that changed renders again. A view with more than a few templates is two views.

## Mistakes LLMs make

| Wrong | Right |
|---|---|
| `marked` or another Markdown library in a view | `pict-section-content` |
| A `<textarea>` for long text with headings | `pict-section-markdowneditor`, or the input type `RichText` |
| Tabs made of buttons that show and hide `<div>`s | `pict-section-workspace`, or the tabs of the record page |
| One view with a thousand lines | A frame, and a view for each part |

## More

- [`pict-section-content`](https://github.com/fable-retold/pict-section-content), [`pict-section-markdowneditor`](https://github.com/fable-retold/pict-section-markdowneditor), [`pict-section-equation`](https://github.com/fable-retold/pict-section-equation), [`pict-section-excalidraw`](https://github.com/fable-retold/pict-section-excalidraw): the README and `docs/` of each. The editors need libraries that the page has to load.
- [`pict-section-workspace`](https://github.com/fable-retold/pict-section-workspace): `docs/Configuration.md` and `docs/Content_Kinds.md`
- The input types: `docs/input_providers/` in [`pict-section-form`](https://github.com/fable-retold/pict-section-form) has a page for each
