# pict-section-recordset

CRUD-and-dashboard scaffolding for record collections. Given a recordset configuration that points at a Meadow endpoint (or a custom provider), it auto-generates list, read, create, and dashboard views and registers `/PSRS/:RecordSet/...` routes.

This depends on [pict-section-form](CLAUDE-pict-section-form.md) — recordset dashboards are pict-section-form manifests with `PictDashboard` decorations. Read that file first if you're building dashboards with charts. For the end-to-end recipe (manifest anatomy, filter dropdowns, exports, usability), see [CLAUDE-building-dashboards.md](CLAUDE-building-dashboards.md).

## Where things live

| Path | What it is |
|---|---|
| `pict-section-recordset/source/Pict-Section-RecordSet.js` | Module entry point |
| `pict-section-recordset/source/services/RecordsSet-MetaController.js` | The orchestrator. Registration, manifests, route handlers all funnel through here |
| `pict-section-recordset/source/providers/RecordSet-RecordProvider-Base.js` | Provider interface — what `Custom` providers extend |
| `pict-section-recordset/source/providers/RecordSet-RecordProvider-MeadowEndpoints.js` | Default `MeadowEndpoint` provider |
| `pict-section-recordset/source/providers/RecordSet-Router.js` | Route registration |
| `pict-section-recordset/source/views/list/`, `read/`, `create/`, `dashboard/` | The four built-in views |
| `pict-section-recordset/source/views/filters/` | Filter widgets — DateRange, StringMatch, NumericRange, ExternalJoin* |
| `pict-section-recordset/source/providers/RecordSet-AssociationManager.js` | Join registry + data layer behind the association UIs (resolveSides, join CRUD, picker-cull config) |
| `pict-section-recordset/source/views/associate/RecordSet-AssociationEditor.js` | The embeddable association editor (a read-view tab) |
| `pict-section-recordset/source/views/associate/RecordSet-AssociateBulk.js` | The bulk associate screen |
| `pict-section-recordset/example_applications/bookstore/` | **The reference example.** Working app, multiple recordsets, multiple dashboards, full filter set, both association UIs |
| `pict-section-recordset/example_applications/bookstore/Bookstore-Application.js` | Full configuration including `FilterCriteria`, `Filters`, `DefaultRecordSetConfigurations` |

When in doubt: read the bookstore example. It exercises every filter family at least once.

## Routes the router registers

For every registered RecordSet, these routes become available:

```
/PSRS/:RecordSet/List
/PSRS/:RecordSet/List/FilteredTo/:Filter
/PSRS/:RecordSet/List/:Offset/:PageSize
/PSRS/:RecordSet/Read/:GUID
/PSRS/:RecordSet/Create
/PSRS/:RecordSet/Dashboard
/PSRS/:RecordSet/Dashboard/FilteredTo/:Filter
/PSRS/:RecordSet/SpecificDashboard/:DashboardHash
/PSRS/:RecordSet/SpecificDashboard/:DashboardHash/FilteredTo/:Filter
/PSRS/:RecordSet/SpecificDashboard/:DashboardHash/:Offset/:PageSize
/PSRS/:RecordSet/LoadDynamic                      // runtime registration via URL
/PSRS/:RecordSet/LoadDynamic/:Entity
/PSRS/:RecordSet/LoadDynamic/:Entity/:DefaultFilter
/PSRS/:RecordSet/Associate/:Association           // bulk associate screen (anchor = :RecordSet)
/PSRS/:RecordSet/Associate/:Association/:AnchorID  // …with the anchor record preselected
/PSRS/AssociateMatrix/:Association                 // dual-column cross-link screen (left = SideA)
/PSRS/AssociateMatrix/:Association/:LeftRecordSet  // …with the named side on the left
/PSRS/AssociateUnlink/:Association/:AnchorRecordSet            // bulk-unlink an anchor's links
/PSRS/AssociateUnlink/:Association/:AnchorRecordSet/:AnchorID  // …with the anchor preselected
```

(The read view's single-record route verb is `View` — `/PSRS/:RecordSet/View/:GUIDRecord` — not `Read`.)

`SpecificDashboard` is the route to use for dashboards driven by a named manifest. The DashboardHash matches the manifest's `Scope`.

## Recordset configuration shape

```js
{
    "RecordSet": "Book",                          // unique name — also the URL segment
    "Title": "Books",                             // display name
    "RecordSetType": "MeadowEndpoint",            // 'MeadowEndpoint' | 'Custom'
    "RecordSetMeadowEntity": "Book",              // Meadow entity to query (defaults to RecordSet name)
    "RecordSetURLPrefix": "/1.0/",                // Meadow base URL — defaults to '/1.0/'
    "RecordSetDefaultFilter": "FBV~Status~EQ~active",  // filter string of the list until somebody searches; a default, not a limit

    // Dashboard wiring
    "RecordSetDashboardManifestOnly": true,       // if true, don't auto-generate columns from schema
    "RecordSetDashboardDefaultManifest": "BookOverview",
    "RecordSetDashboardManifests": [ "BookOverview", "TopSellers", "Underdogs" ],

    // Auto-generated list (used when no manifest)
    "RecordSetListColumns":
    [
        { "Key": "Title",       "DisplayName": "Title",  "PictDashboard": { "ValueTemplate": "{~RecordText:D:Record.Payload.Title~}" } },
        { "Key": "PublishedYear","DisplayName": "Year" }
    ],

    // Filter wiring (references FilterCriteria + Filters defined at top level)
    "FilterExperiences":
    {
        "FilterByAuthor": { "Ordinal": 1, "FilterCriteriaHash": "FilterRecordsetByAuthor", "Default": true }
    },
    "SearchFields": [ "Title" ],

    "AvailableVerbs": [ "Dashboard", "List", "Read" ],
    "RecordSetIgnoreFilterFields": [ "Deleted", "DeletingIDUser", "DeleteDate" ]
}
```

Configurations register either at app-init time (under `pict_configuration.DefaultRecordSetConfigurations`, an array) or at runtime via `loadRecordSetConfiguration(config)`.

## Options for refused writes, stale records, markup and app start (1.28.0)

All of these are off by default. Set them in the pict settings for the whole app or, where the table says so, in a recordset's configuration, which wins over the app. The [module README](pict-section-recordset/README.md#options) describes each one in full.

| Option | Set it for | What it does |
|---|---|---|
| `RecordSetRejectRefusedWrites` | app or recordset | A save, create or delete that the API refuses counts as failed: the form stays open and a toast says why. Without it the pages carry on as if the write had worked. |
| `RecordSetReadFreshRecord` | app or recordset | The record page reads from the server every time, and the form works on a copy. Use it together with `RecordSetRejectRefusedWrites`. |
| `RecordSetEscapeText` | app | Record text is shown as text on every page of the module (everywhere since 1.28.1), and a template in the value of a filter is evaluated only when the filter is in the configuration. Without it, markup in a record is drawn and a script in it runs. A template of your own follows it with `{~RecordText:D:Record.Payload.Title~}` in place of `{~D:Record.Payload.Title~}`; inside a script or as a whole address that is [not enough](pict-section-recordset/README.md#templates-of-your-own). |
| `RecordSetSkipRouteResolveOnAdd` | app | The app itself opens the address it was started at, for example after a sign-in. Set `RouterSkipRouteResolveOnAdd` too, and call `navigateCurrent()` when the app is ready. |
| `RecordSetReadSuppressEditButton`, `RecordSetReadSuppressDeleteButton` | app or recordset | Hide the record page's buttons. The server still has to refuse the writes. |

**Links with filters (every app, since 1.28.2, no option).** A filter in an address only decides what to look for. Its templates and its input come from the recordset's own filters, matched by `FilterKey` and `ClauseKey`, and a label keeps its markup only when one of these filters has the same label, because anybody can write a link. So a filter that only code adds loses its markup, its templates and its input when the page is reloaded: put it into the `FilterCriteria` of the pict settings too, under any name. In a value from a link, each character that could begin a tag, a template or a script becomes one that looks like it (`<b>` is `＜b>` on the page and in `_ActiveFilterState`), but a quote stays a quote. So in a filter view or a filter template of your own, write a value with `{~PRSP-Text:D:Record.Value~}` in the quotes of an attribute and with `{~PRSP-ScriptArgument:D:Record.Value~}`, without quotes, in a script. For an export, let the recordset's provider apply the filters that are on, with `getRecords({ RecordSet: 'Book', FilterString: tmpFilterString, Offset: 0, PageSize: 1000 })`, where the `FilterString` is the one that `onBeforeRenderList()` gets: it asks for the text of the link, and code that reads the filters itself asks for the look-alikes. The [README](pict-section-recordset/README.md#links-with-filters) has the details.

A new app should set the first three. Production apps use this module as it is: a change to it goes behind an option like these, off by default and described in the README.

## Manifest shape (for dashboards)

A manifest is the same descriptor catalog you'd give pict-section-form, plus optional `PictDashboard` per descriptor (which generates a TableCell). Stored under `fable.settings.Manifests` keyed by Scope, OR registered at runtime.

```js
{
    Scope: "BookOverview",                        // must match the registry key
    Title: "Book Overview",

    // Optional FilterCriteria (recordset-scoped filters that feed the dashboard)
    FilterCriteria:
    {
        Default:
        [
            { Type: "DateRange",   FilterByColumn: "CreateDate",       Label: "Added" },
            { Type: "StringMatch", FilterByColumn: "Title",            Label: "Title" }
        ]
    },

    // Totals and chart series, worked out again after every fetch. RecordSubset is the records on the page.
    GlobalSolvers:
    [
        'AppData.BookSummary.TotalSales = SUM(RecordSubset[].Sales)',
        'AppData.BookSeries.Dates = OBJECTKEYSTOARRAY(AGGREGATIONHISTOGRAMBYOBJECT(RecordSubset, "Date", "Sales"))',
        'AppData.BookSeries.Sales = OBJECTVALUESTOARRAY(AGGREGATIONHISTOGRAMBYOBJECT(RecordSubset, "Date", "Sales"))'
    ],

    // Descriptors — same shape as pict-section-form. Two pieces:
    //   PictForm     — drives form-style rendering (KPIs, charts at the top of dashboards)
    //   PictDashboard — drives table-cell rendering (one column per descriptor with PictDashboard)
    Descriptors:
    {
        TitleColumn:
        {
            Hash: "TitleColumn", Name: "Title", DataType: "String",
            PictDashboard: { ValueTemplate: "{~RecordText:D:Record.Payload.Title~}" }
        },
        "BookSummary.TotalSales":
        {
            Hash: "TotalSalesKPI", Name: "Total Sales", DataType: "PreciseNumber",
            DataAddress: "BookSummary.TotalSales",
            PictForm:
            {
                Section: "KPIs", Group: "Summary", Row: 1, Width: 3,
                InputType: "PreciseNumberReadOnly"
            }
        },
        SalesTrendChart:
        {
            Hash: "SalesTrendChart", Name: "Sales over Time", DataType: "Object",
            PictForm:
            {
                Section: "Charts", Group: "Trends", Row: 1, Width: 12,
                InputType: "Chart",
                ChartType: "line",
                ChartLabelsSolver:    "ARRAYCONCAT(BookSeries.Dates)",
                ChartDatasetsSolvers: [ { Label: "Sales", DataSolver: "ARRAYCONCAT(BookSeries.Sales)" } ]
            }
        }
    }

    // TableCells is auto-generated from any Descriptors that have PictDashboard.
    // Don't write it by hand — generateManifestTableCells() does it during initialize().
}
```

Descriptors with `PictDashboard` become table columns; descriptors with `PictForm` become form/chart inputs at the top of the dashboard. Many descriptors have both. [CLAUDE-building-dashboards.md](CLAUDE-building-dashboards.md) builds a whole dashboard, with its form, sections and detail tables.

### TableCell auto-generation

[`RecordsSet-MetaController.generateManifestTableCells(manifest)`](pict-section-recordset/source/services/RecordsSet-MetaController.js) walks `Descriptors`, picks the ones with `PictDashboard`, and produces:

```js
{
    Key: descriptorKey,
    DisplayName: descriptor.Name || descriptorKey,
    ManifestHash: manifest.Scope,
    PictDashboard: descriptor.PictDashboard
}
```

If `PictDashboard.ValueTemplate` is missing it gets defaulted to `{~ProcessCell:Record.Data.Key~}`. If `PictDashboard.Equation` is set without a `ValueTemplate`, an `{~SBR:~}` template is generated automatically. Don't fight this — set `ValueTemplate` directly when you want explicit control.

## Runtime registration

The metacontroller exposes these methods on `pict.PictSectionRecordSet`:

| Method | Purpose |
|---|---|
| `loadRecordSetConfiguration(config)` | Register a recordset config. Returns the provider instance. |
| `loadRecordSetConfigurationArray(configs)` | Bulk variant. |
| `loadRecordSetDynamically(name OR config, entity?, defaultFilter?)` | Same as above + calls `provider.initializeAsync()` so the provider is immediately usable. |
| `getRecordSetConfiguration(recordSetName)` | Look up the registered config by name. |
| `getManifest(scope)` | Return the Manyfest instance for a manifest scope. |
| `generateManifestTableCells(manifest)` | Re-run TableCell generation (call after mutating Descriptors at runtime). |

To add a manifest at runtime:

```js
// Needs a Scope and Descriptors. Makes the TableCells, and registers the manifest under its Scope.
pict.PictSectionRecordSet.addManifest(myManifest);
```

Then register the recordset config that references the manifest hash, and navigate:

```js
pict.providers.PictRouter.navigate(`/PSRS/${RecordSetName}/SpecificDashboard/${myManifest.Scope}`);
```

## Filter strings (Meadow filter DSL)

Filters serialize to a `~`-separated string. The recordset's filter widgets compose these for you, but `RecordSetDefaultFilter` and ad-hoc URLs build them by hand.

| Token | Meaning |
|---|---|
| `FBV~Field~OP~Value` | Filter by value. OP is `EQ`, `NE`, `GT`, `GE`, `LT`, `LE`, `LK` (LIKE) |
| `FBVD~Field~OP~Value` | Same, but treats `Value` as a date (URL-encode the timestamp) |
| `FBL~Field~INN~v1,v2` | Filter by list (`INN` = IN, `NIN` = NOT IN) |
| `FSF~Field~ASC~0` / `FSF~Field~DESC~0` | Sort |

Example pre-filter (used in `RecordSetDefaultFilter`):

```
FBV~Type~EQ~AggregatedDashboardData~FBV~AppHash~EQ~walbec-moisture-daily~FBV~IDCustomer~EQ~182~FSF~CreateDate~ASC~0
```

The list uses `RecordSetDefaultFilter` together with the filters in its bar, until somebody types into the search box or opens an address with `/FilteredTo/`: that takes its place. The dashboard and the bulk delete page do not use it. So it is a default, not a limit. A limit on what somebody may see belongs on the server.

## Filter types

`FilterCriteria` is an object keyed by criteria-hash; each value is an array of filter clauses. Each clause specifies the field and the filter widget type:

```js
"FilterCriteria":
{
    "Default":
    [
        { Type: "StringMatch",   FilterByColumn: "Title", Label: "Title" },
        { Type: "NumericRange",  FilterByColumn: "PublicationYear", Label: "Year" },
        { Type: "DateRange",     FilterByColumn: "CreateDate", Label: "Added" },

        // External joins — pull options from a different table
        { FilterDefinitionHash: "ExternalJoinBookByAuthor", FilterByColumn: "IDBook" }
    ]
}
```

Available filter Types (full list in [pict-section-recordset/source/views/filters/index.js](pict-section-recordset/source/views/filters/index.js)):
- `StringMatch`
- `NumericRange`
- `DateRange`
- `ExternalJoinStringMatch`, `ExternalJoinSelectedValueList`, `ExternalJoinNumericMatch`, `ExternalJoinDateRange`, `ExternalJoinStringRange`
- `InternalJoinDateMatch`, `InternalJoinNumericMatch`, `InternalJoinStringRange`

External-join filters need a corresponding entry in the top-level `Filters` object describing the join (see bookstore example for the full shape).

## Associations (joined-entity management)

First-class UI for managing many-to-many **joins** — the `XxxYyyJoin` convention: a join row with its own `ID<Join>` plus an `ID<X>` and `ID<Y>` pointing at either side (e.g. `BookAuthorJoin` with `IDBookAuthorJoin`, `IDBook`, `IDAuthor`). Four opt-in UIs, all driven entirely by light configuration:

1. **Association Editor** — a small embeddable widget (a read-view **tab**): a searchable picker of the other entity (currently-joined rows culled out) + an explicit **Add** button, over a list of the current associations, each removable. Add Book→Authors and Author→Books **independently**. The picker `PickerMode` (`'single'` default, or `'multi'`) is per-tab config.
2. **Bulk Associate screen** — a purpose-built page for one-anchor bulk ops ("assign these books to *this* store"): pick an anchor record, multi-select many other-side records, create all the joins at once.
3. **Matrix (cross-link) screen** — a dual-**table** page for linking complex records: each side is a full record table with **configurable columns** (per-side `TableColumns`, with a per-table **Columns** chooser the user toggles — persisted in localStorage), a checkbox per row, and per-table search + "Load more". Multi-select rows on **both** sides; a live stats header counts the pending cross-product; "Link selected" creates **every left × every right** join, skipping pairs that already exist. (The chip-picker controls are for the quick editor/bulk add — the matrix is for picking records by several fields.)
4. **Bulk Unlink screen** — the removal counterpart: pick one anchor (a specific book OR store), see **all** of its current links in a selectable record table (same `TableColumns` + column chooser + search + select-all), check rows, and "Unlink selected" deletes those joins together. The anchor side is the route's `:AnchorRecordSet`, so it unlinks from either side.

**Dependencies (soft, by provider hash — no hard `require`):** the picker comes from `pict-section-picker` (registered as `Pict-Section-Picker`); remove-confirmation uses `pict-section-modal` (registered as `Pict-Section-Modal`). Both degrade gracefully if absent (the editor shows a note / skips the confirm). The bookstore example registers both in `onAfterInitializeAsync`.

### Define each association once (top-level `Associations`)

Mirrors the `Filters` + `FilterExperiences` precedent — define the join once, symmetrically, then opt in per recordset. The renderer resolves which side is "this side" by matching the rendering recordset's name against `SideA`/`SideB`.

```jsonc
"Associations":
{
    "BookAuthor":
    {
        "JoinEntity": "BookAuthorJoin",          // the join table/entity
        "JoinURLPrefix": "/1.0/",                  // optional (default "/1.0/")
        "DefaultJoinValues": {},                   // optional constant columns stamped on every join create (e.g. { "IDCustomer": 1 })
        // Each side's "Title" names THAT side's records (read as the "other side" label). ChipFields show
        // extra fields as disambiguation chips in the picker + the list (3 same-Title books → ISBN tells them apart):
        "SideA": { "RecordSet": "Book",   "IDField": "IDBook",   "DisplayField": "Title", "SearchFields": ["Title","ISBN"], "ChipFields": ["ISBN", {"Field":"PublicationYear","Label":"Year"}], "Title": "Books" },
        "SideB": { "RecordSet": "Author", "IDField": "IDAuthor", "DisplayField": "Name",  "SearchFields": ["Name"],  "Title": "Authors" }
    }
}
```

Side defaults keep it light: `Entity`←`RecordSet`, `IDField`←`ID<Entity>`, `DisplayField`←`Name`, `SearchFields`←`[DisplayField]`. There is **no default sort** (alphabetical-by-display surfaces empty values first as blank rows) — set `Sort` on a side to opt in. **`ChipFields`** (array of `string | {Field, Label?, Template?}`) renders extra fields as chips on every picker option/chip *and* in the editor's current-associations list (the disambiguator when the display name isn't unique); it rides the picker's `EntityTags`. With `RecordSetEscapeText` on, a chip is text as a whole, so markup in its `Label` or `Template` is shown as text. **`TableColumns`** (array of `string | {Key, DisplayName?, Template?, DefaultHidden?}`) are the columns of that side's **matrix** record table (defaults to one `DisplayField` column). `DefaultHidden: true` ships a column off-by-default; the matrix's per-table **Columns** chooser lets the user toggle any column on/off, persisted in localStorage via the `ColumnDataProvider` (the same host-overridable seam the list chooser uses, under a `Matrix_<assoc>_<side>` scope).

### Opt in per recordset

```jsonc
// On the Book recordset config — a tab per association, plus a tabbed read layout:
"ReadLayout": "Split",                              // REQUIRED for tabs (Tab or Split; the read view ignores RecordSetReadTabs when Basic)
"RecordSetReadSplitLeftWidth": "40%",               // Split only: starting width of the record (left) pane
"RecordSetReadTabs":
[
    { "Type": "Association", "Association": "BookAuthor",       "Title": "Authors" },
    { "Type": "Association", "Association": "BookStoreCatalog", "Title": "Stores", "PickerMode": "multi" }
],

// On the BookStore recordset config — surface the bulk screen (the recordset is the anchor side):
"RecordSetBulkAssociations":
[
    { "Association": "BookStoreCatalog", "Title": "Assign Books to Store" }   // Title becomes the screen title
]
```

The `Type: "Association"` tab is a new read-tab type alongside `Manifest` / `AttachedRecord` / `View` (handled in `RecordSet-Read.js` `_structureTabs`). Opting Book→Authors and Author→Books are separate `RecordSetReadTabs` entries on each recordset — that's the "from each side" requirement. `PickerMode` on the tab chooses the add control (`'single'` default vs `'multi'`).

**Layouts.** `"ReadLayout": "Tab"` makes the record its own tab alongside the association tabs. `"ReadLayout": "Split"` keeps the record in a resizable **left pane** and the association tabs **top-right**; it opens to the record alone (a leading **"Full Record"** tab is active, the association pane collapsed) and choosing an association tab toggles its editor into the right pane beside the record — choosing "Full Record" (or re-choosing the active tab) collapses back. `RecordSetReadSplitLeftWidth` (any CSS width, default `50%`) sets the record pane's starting width; `RecordSetReadFullRecordTabTitle` renames the Full Record tab.

**Bulk + matrix screens.** Navigate the single-anchor bulk screen via `/PSRS/<AnchorRecordSet>/Associate/<AssociationHash>[/<AnchorID>]`. Navigate the dual-column cross-link screen via `/PSRS/AssociateMatrix/<AssociationHash>[/<LeftRecordSet>]` (left defaults to `SideA`; name a side to put it on the left). Navigate the bulk-unlink screen via `/PSRS/AssociateUnlink/<AssociationHash>/<AnchorRecordSet>[/<AnchorID>]`. All three are registered singletons (`RSP-RecordSet-Associate`, `RSP-RecordSet-AssociateMatrix`, `RSP-RecordSet-AssociateUnlink`).

### Mechanics + advanced API

All join + display data flows through the shared, cached `pict.EntityProvider` (`createEntity` / `deleteEntity` / `getEntitySet`) — no bespoke REST. The picker culls already-joined ids via a **function-form `BaseFilter`** (`FBL~<otherIDField>~NIN~<ids>`) that re-evaluates on every search, so the cull stays live as associations change. The metacontroller registers `RecordSetAssociationManager` and parses `settings.Associations` in `initialize()`; its methods (for host/advanced use):

| Method | Purpose |
|---|---|
| `addAssociation(hash, def)` / `getAssociation(hash)` | Register / look up an association (defaults normalized). |
| `resolveSides(assocHash, thisRecordSetName)` | `{ association, thisSide, otherSide }` (false if the recordset is neither side). |
| `listAssociatedRecords(assocHash, thisRS, thisID)` | The other-side records currently joined, decorated `{ JoinID, OtherID, Display, OtherRecord, JoinRecord }`. |
| `createJoin(assocHash, thisRS, thisID, otherID)` / `removeJoin(assocHash, joinRecord)` | Create / delete one join row. |
| `buildOtherPickerConfig(assocHash, thisRS, getExcludedIDsFn, overrides)` / `buildAnchorPickerConfig(...)` | `createEntityPicker` configs (the other side culls; the anchor side does not). |

## RecordSet provider data shape

What providers return from `getRecords` / `getDecoratedRecords`:

```js
{
    Records: [ /* the records as the API returns them */ ],
    Facets: { ByField: { /* aggregations */ }, ByRange: { /* range buckets */ } }
}
```

The list and dashboard views put that object under `Records` in one of their own, next to `TotalRecordCount: { Count }`, `Offset`, `PageSize` and `TableCells`. So in `onBeforeRenderList()` the rows are at `Records.Records` and the facets at `Records.Facets`.

Inside a cell's template (`PictDashboard.ValueTemplate`), `Record.Payload` is the record and `Record.Data` is the column (`Key`, `DisplayName` and so on). Use `{~RecordText:D:Record.Payload.FieldName~}` (since 1.28.0) to write a field: as text with `RecordSetEscapeText` on, and as `{~D:Record.Payload.FieldName~}` does without it. `{~D:Record.Data.FieldName~}` renders nothing.

## When you're stuck

1. **`example_applications/bookstore/Bookstore-Application.js`** — exhaustive working configuration. Every filter type, multiple recordsets, dashboards. First place to look.
2. **`RecordsSet-MetaController.js`** — every registration path goes through here. Read `initialize()`, `loadRecordSetConfiguration()`, `generateManifestTableCells()`.
3. **For dashboard rendering questions:** `source/views/dashboard/RecordSet-Dashboard.js` and `RecordSet-Dashboard-RecordListEntry.js` — the latter is the per-row template definition, including the `{~ProcessCell:~}` and `{~TBDA:~}` template tags.
4. **Provider questions:** `source/providers/RecordSet-RecordProvider-Base.js` for the interface, then the MeadowEndpoints subclass for the default implementation.
5. **Don't hand-build TableCells if Descriptors with PictDashboard would do.** The metacontroller generates them on init; mutating after init means calling `generateManifestTableCells(manifest)` again.
6. **Manifest Scope must match the registry key** — both `manifestDefinitions[X]` and the manifest's own `Scope: X`. The MetaController logs an error if they diverge but doesn't fix it.
