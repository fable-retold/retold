# Lists, record pages and forms

Read this before you show, search, add, change or delete records, and before you make a form. Part of [Building applications with Retold](../../../AGENTS.md).

- **Records of a table:** `pict-section-recordset`. It makes the list, search, filters, paging, and the pages to view, edit, add and delete a record, from a few lines of configuration.
- **Any other form:** `pict-section-form`, put on the page by `pict-section-form-host`. You describe the fields, and it draws them, keeps the data and calculates.

The example is the app in [`docs/agents/bookstore/`](../bookstore/). [Start a new app](../../../AGENTS.md#start-a-new-app) says how to run it.

## A list with record pages

The application extends the one of the module:

```javascript
// source/Bookstore-Application.js
class BookstoreApplication extends libPictRecordSet.PictRecordSetApplication
```

The rest is configuration. This is everything the books need:

```json
// source/Bookstore-Configuration.json
	"DefaultRecordSetConfigurations":
	[
		{
			"RecordSet": "Book",
			"Title": "Books",
			"RecordSetType": "MeadowEndpoint",
			"RecordSetMeadowEntity": "Book",
			"RecordSetURLPrefix": "/1.0/",
			"SearchFields": ["Title", "Genre"],
			"QuickFilters": ["Title", "Genre", { "Field": "CreateDate", "Label": "Added" }],
			"RecordSetListColumnChooser": true,
			"RecordSetListColumns":
			[
				{ "Key": "Title", "DisplayName": "Title" },
				{ "Key": "Genre", "DisplayName": "Genre" },
				{ "Key": "PublicationYear", "DisplayName": "Year", "DefaultHidden": true }
			],
```

The module adds the routes. Link to them from `NavigationGraph` or a template:

| Route | Page |
|---|---|
| `#/PSRS/Book/List` | The list |
| `#/PSRS/Book/Create` | A new record |
| `#/PSRS/Book/View/<GUIDBook>` | A record, with **Edit** and **Delete** |
| `#/PSRS/Book/Edit/<GUIDBook>` | The same record as a form |

The pages are drawn into the element `#PRSP_Container`. The shell must have it.

### The form of a record

Without more, the pages show every column under its own name, and yes or no as `1` or `0`. For real labels and a checkbox, describe the form in a manifest. The record set names it, once for viewing and editing, once for a new record:

```json
// source/Bookstore-Configuration.json
			"RecordSetReadManifestOnly": true,
			"RecordSetReadDefaultManifestView": "Book-Form",
			"RecordSetCreateManifestOnly": true,
			"RecordSetCreateDefaultManifest": "Book-Form"
```

The manifest is in `Manifests` of the same file, with a line for each field:

```json
// source/Bookstore-Configuration.json
				"BookDetails.StaffPick": { "Name": "Staff pick", "Hash": "BookStaffPick", "DataType": "Boolean", "PictForm": { "Section": "BookFields", "Group": "Fields", "Row": 4, "InputType": "Boolean", "ReadOnlyType": "checkbox" } }
```

- The key is the name of the record set, `Details.` and the column. A new column needs a line here too.
- **The `Hash` must never be the name of a column.** Write `BookTitle`, not `Title`. Otherwise the column is empty in the list as soon as somebody has opened the form. This is true for every form of the app.
- Copy `Sections` as it is. Its two `MetaTemplates` take away the heading "Group:" and show a checkbox on the page for viewing.

### Options to set in every new app

They are off by default, because older apps rely on that. The example has them on:

```json
// source/Bookstore-Configuration.json
	"RouterSkipRouteResolveOnAdd": true,
	"RecordSetSkipRouteResolveOnAdd": true,
	"RecordSetRejectRefusedWrites": true,
	"RecordSetReadFreshRecord": true,
	"RecordSetEscapeText": true,
```

| Option | Without it |
|---|---|
| `RouterSkipRouteResolveOnAdd`, `RecordSetSkipRouteResolveOnAdd` | A link to a list is opened before the sign-in, when there is no page to draw it on |
| `RecordSetRejectRefusedWrites` | The page looks as if a save had worked that the server refused |
| `RecordSetReadFreshRecord` | The record page can show values that were typed and never saved |
| `RecordSetEscapeText` | Markup in a record is drawn, and a script in it runs |

### More, all by configuration

Before you write code for one of these, read the [recordset guide](../../../modules/pict/CLAUDE-pict-section-recordset.md): filters of every kind, also through linked tables; columns with a template of their own; linking records of two tables; tabs on a record page; deleting many records; dashboards. A default filter is a starting point and no limit: **who may see a record is decided on the server.**

If the records do not come from a meadow endpoint, write a provider that extends `RecordSetProviderBase`. The list stays the module's.

## A form that is not a record

`source/Quote-Form.json` works out the price of an order. A form like this is called a manifest:

```json
// source/Quote-Form.json
	"Sections":
	[
		{
			"Hash": "Order",
			"Name": "Price of an order",
			"Solvers": ["QuoteSubtotal = QuoteCopies * QuotePrice", "QuoteTotal = ROUND(QuoteSubtotal * (1 - (QuoteDiscount / 100)), 2)"],
			"Groups": [{ "Hash": "OrderFields", "Layout": "VerticalRecord" }],
```

```json
// source/Quote-Form.json
		"Copies": { "Name": "Copies", "Hash": "QuoteCopies", "DataType": "Number", "Default": 1, "PictForm": { "Section": "Order", "Group": "OrderFields", "Row": 1 } },
```

- The key of a field is the address of its value. `Hash` is its name in solvers.
- `Row` places it. The layout `VerticalRecord` puts one field under the other.
- `InputType` chooses the input: `TextArea`, `Option`, `DateTime`, `Chart` and more. Without it, `DataType` decides.
- **Solvers calculate.** They run at every change, and they do exact decimal math: three copies at 19.99 with 10 % off are `53.97`. Do not calculate in JavaScript. A result goes into a field with the input type `PreciseNumberReadOnly`.

The application makes a host for the form once:

```javascript
// source/Bookstore-Application.js
		this.pict.addProvider('Quote-Form', { DestinationAddress: '#PRSP_Container', DataAddress: 'AppData.Quote' }, libPictSectionFormHost);
```

The route calls `loadForm(require('./Quote-Form.json'))` of this provider. The values are at `AppData.Quote`. Call `marshalFromView()` of the host before you send them somewhere.

## Mistakes LLMs make

| Wrong | Right |
|---|---|
| A `<table>` with the records of a table | `pict-section-recordset` |
| Paging or search for a short summary, such as a sum for each category | A `<table>` in the template of a view, with `{~TS:...~}` for the rows. The server does the sums. |
| Paging, sorting or a search box in a view | They are in the list already |
| `<input>` elements in a template, read with `getElementById` | A manifest |
| Overriding the list view to change a column | `RecordSetListColumns` with a `PictDashboard.ValueTemplate` |
| Formulas in JavaScript with `+` and `*` on money | A solver |
| A friendly name as the key of a field, with another `DataAddress` | The address is the key |
| Hiding records with `RecordSetDefaultFilter` | A hook of `meadow-endpoints` on the server |
| Editing the module because an option is missing | Ask the human |

## More

- [Recordset guide](../../../modules/pict/CLAUDE-pict-section-recordset.md), [form guide](../../../modules/pict/CLAUDE-pict-section-form.md), [building dashboards](../../../modules/pict/CLAUDE-building-dashboards.md)
- [`pict-section-recordset`](https://github.com/fable-retold/pict-section-recordset): `example_applications/bookstore/` uses nearly every option
- [`pict-section-form`](https://github.com/fable-retold/pict-section-form): `docs/Solvers.md`, `docs/Input_Types.md`, `docs/Layouts.md`
- [`pict-section-form-host`](https://github.com/fable-retold/pict-section-form-host): the README
