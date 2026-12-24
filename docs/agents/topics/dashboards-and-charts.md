# Dashboards and charts

Read this before you draw a chart or build a page of numbers. Part of [Building applications with Retold](../../../AGENTS.md).

A chart is a field of a form: `pict-section-form` has the input type `Chart` and draws it with `chart.js`. A dashboard is a form with numbers, tables and charts on it. There is no module `pict-section-chart`, and you need none.

The example is the page **Genres** in [`docs/agents/bookstore/`](../bookstore/). [Start a new app](../../../AGENTS.md#start-a-new-app) says how to run it.

## A page with a number and a chart

**1. The data.** An endpoint answers with a list: `{ "Genres": [{ "Genre": "SF", "Books": 3 }, ...] }`. See [server endpoints](server-endpoints.md). If a list of records is enough, read it with `pict.EntityProvider`.

**2. The form.** `source/Genres-Chart.json` adds up the books and draws the bars:

```json
// source/Genres-Chart.json
			"Solvers": ["GenresTotal = SUM(Genres[].Books)"],
```

```json
// source/Genres-Chart.json
				"InputType": "Chart",
				"ChartType": "bar",
				"ChartLabelsSolver": "OBJECTKEYSTOARRAY(AGGREGATIONHISTOGRAMBYOBJECT(Genres, \"Genre\", \"Books\"))",
				"ChartDatasetsSolvers": [{ "Label": "Books", "DataSolver": "OBJECTVALUESTOARRAY(AGGREGATIONHISTOGRAMBYOBJECT(Genres, \"Genre\", \"Books\"))" }]
```

`AGGREGATIONHISTOGRAMBYOBJECT(List, "Group", "Value")` adds up `Value` for each different `Group`. The labels are its keys, and the bars its values. `ChartType` can also be `line`, `pie`, `doughnut` and the others of `chart.js`.

Two errors in the browser console are known and do no harm. `bootstrapPictFormViewsFromManifest() called without a valid manifest` comes at each start. `failed to solve ... OBJECTKEYSTOARRAY` comes when the user leaves the page and the chart is worked out once more without its data. Do not write code against them.

**3. The page.** The application makes a host for the form once. The route reads the data, puts it where the host looks for it, and loads the form:

```javascript
// source/Bookstore-Application.js
		this.pict.addProvider('Genres-Chart', { DestinationAddress: '#PRSP_Container', DataAddress: 'AppData.Report' }, libPictSectionFormHost);
```

```javascript
// source/Bookstore-Application.js
				this.pict.AppData.Report = pReport;
				this.pict.providers['Genres-Chart'].loadForm(require('./Genres-Chart.json'));
```

**4. The library.** `chart.js` is a dependency in `package.json`, `copyFiles` puts it into `dist/`, and the HTML page loads it:

```html
// html/index.html
	<script src="./chart.umd.js"></script>
```

## A dashboard with filters over records

For filters on top, numbers and charts that follow them, and tables below, the record set has dashboards of its own. You write a manifest with `Filters`, `GlobalSolvers`, `Sections` and `Descriptors`, and no JavaScript. [Building dashboards](../../../modules/pict/CLAUDE-building-dashboards.md) explains it from start to end.

Count on the server when there are many records. A dashboard in the browser works on the records that it has loaded.

## Mistakes LLMs make

| Wrong | Right |
|---|---|
| A `<canvas>` in a template and `new Chart(...)` | `"InputType": "Chart"` |
| Another chart library | `chart.js`, through the form |
| `reduce()` over the records before they are drawn | A solver such as `AGGREGATIONHISTOGRAMBYOBJECT` |
| Loading 10,000 records to count them | `GET /1.0/Books/Count/FilteredTo/...`, or an endpoint of your own |
| Installing `pict-section-dashboard` | It is not published. Use the dashboards of the record set. |

## More

- [Building dashboards](../../../modules/pict/CLAUDE-building-dashboards.md), [form guide](../../../modules/pict/CLAUDE-pict-section-form.md)
- [`pict-section-form`](https://github.com/fable-retold/pict-section-form): `docs/input_providers/` has a page for each input type
- [`pict-section-histogram`](https://github.com/fable-retold/pict-section-histogram): bars that people can select, to choose a range
