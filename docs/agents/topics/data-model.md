# Tables and the database

Read this before you add a table or a column, or read data on the server. Part of [Building applications with Retold](../../../AGENTS.md).

The tables are described in one text file. `stricture` compiles it, `meadow` reads and writes the data, and a `meadow-connection-...` module talks to the database. Endpoints, lists and record pages come from the same description.

The example is the app in [`docs/agents/bookstore/`](../bookstore/). [Start a new app](../../../AGENTS.md#start-a-new-app) says how to run it.

## Describe a table

```text
// model/BookStore.mddl
!Book
@IDBook
%GUIDBook
&CreateDate
#CreatingIDUser -> IDUser
&UpdateDate
#UpdatingIDUser -> IDUser
^Deleted
&DeleteDate
#DeletingIDUser -> IDUser
$Title 200
$Genre 128
#PublicationYear
^StaffPick
```

| Line | Column |
|---|---|
| `!Book` | Begins the table. An empty line ends it. |
| `@IDBook` | The number of the record. Every table has one: `ID` and the table's name. |
| `%GUIDBook` | The GUID. The record pages use it in their address, so give it to every table that has some. |
| `$Title 200` | Text up to 200 characters |
| `*Notes` | Long text |
| `#PublicationYear` | A whole number, up to about two billion |
| `.Price 10,2` | A decimal number. Use it for money and for very large numbers. |
| `&PrintedDate` | Date and time |
| `^InPrint` | Yes or no |
| `{Settings` | JSON |
| `#IDAuthor -> IDAuthor` | Points to a record of another table |

Copy the lines from `&CreateDate` to `#DeletingIDUser` into each table. Meadow fills them in by itself. `^Deleted` makes a delete a mark instead of a loss.

After a change run `npm run model`. It writes the compiled files into `model/`. Never edit those.

## Read and write on the server

In the browser use the endpoints. In code on the server, use the data layer, `this.fable.DAL.<Table>`:

```javascript
// server/Book-Endpoints.js
	const tmpDAL = pFable.DAL.Book;
	tmpDAL.doReads(tmpDAL.query.setDistinct(true).setDataElements(['Genre']),
```

- `tmpDAL.query` is a new, empty query each time. Add to it: `addFilter('Genre', 'SF')`, `addFilter('PublicationYear', 1980, '>')`, `addSort({ Column: 'Title', Direction: 'Ascending' })`, `setCap(50)`, `setBegin(0)`, `addRecord({ ... })`.
- `doReads`, `doRead`, `doCount`, `doUpdate` and `doDelete` run it. The callback gets `(pError, pQuery, pResult)`.
- **`doCreate` is different:** `(pError, pCreateQuery, pReadQuery, pRecord)`. The record comes fourth.
- To do several things and go on when all are done, use `this.fable.newAnticipate()`, as `readBooksByGenre` does in the example.

## Choose the database

Develop on the same database that production uses. SQLite and PostgreSQL treat decimal numbers and big numbers differently, and such mistakes only show after the deploy. The example has SQLite so that it starts with nothing installed. For PostgreSQL, install `meadow-connection-postgresql` and change three things in `server/Server.js`:

```javascript
		PostgreSQL:
		{
			Server: process.env.DATABASE_HOST || '127.0.0.1',
			Port: parseInt(process.env.DATABASE_PORT, 10) || 5432,
			User: process.env.DATABASE_USER || 'postgres',
			Password: process.env.DATABASE_PASSWORD,
			Database: 'bookstore'
		}
```

This takes the place of the `SQLite` block. Then register `MeadowPostgreSQLProvider` instead of `MeadowSQLiteProvider`, everywhere it is named, and set `StorageProvider: 'PostgreSQL'`. Nothing else changes. The modules for MySQL, Microsoft SQL Server and MongoDB work alike.

## Change a table that has data

At each start, `createTables()` makes the tables that are missing. **It never changes a table that exists.** If you add a column to the model only, the next insert fails with `column ... does not exist`. Let `meadow-migrationmanager` write the change:

```bash
npx meadow-migration add-schema "old old.mddl"
npx meadow-migration add-schema "new model/BookStore.mddl"
npx meadow-migration compile old
npx meadow-migration compile new
npx meadow-migration diff "old new"
npx meadow-migration generate-script -t PostgreSQL "old new" -o add-price.sql
```

`old.mddl` is the file as the database knows it, for example from the last release. Two names after a command go into quotes together, as above. For a new `.Price 10,2` the script is one line:

```sql
ALTER TABLE "Book" ADD COLUMN "Price" NUMERIC(10,2);
```

Read the script and **give it to the human**, who makes a backup and runs it. Never run it on a database that others use. The old records have `null` in the new column. The tool can also connect to a database, but it keeps the password in a plain file: add `.meadow-migration-*.json` to `.gitignore`.

## Mistakes LLMs make

| Wrong | Right |
|---|---|
| `CREATE TABLE` or `ALTER TABLE` in the code of the app | The model, and a script from `meadow-migrationmanager` |
| Another ORM, or SQL from strings | `this.fable.DAL` |
| `#Price` or `$Price 20` for money | `.Price 10,2` |
| `#SizeInBytes` | `.SizeInBytes 20,0`: whole numbers end at two billion |
| Editing the compiled JSON | The `.mddl` file, then `npm run model` |
| An own `Active` column to hide what was deleted | `^Deleted` |
| `(pError, pQuery, pRecord)` for `doCreate` | Four parameters |

## More

- [Meadow guide](../../../modules/meadow/CLAUDE.md): the layers, indexes, and changes on a live database
- [`stricture`](https://github.com/fable-retold/stricture), [`meadow`](https://github.com/fable-retold/meadow), [`meadow-migrationmanager`](https://github.com/fable-retold/meadow-migrationmanager): README and `docs/`
- [`meadow-integration`](https://github.com/fable-retold/meadow-integration): importing CSV and JSON files into tables
