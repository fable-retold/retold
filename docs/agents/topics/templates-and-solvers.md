# Templates and exact math

Read this before you turn data into HTML or text, and before you calculate. Part of [Building applications with Retold](../../../AGENTS.md).

- **Text and HTML come from templates,** never from `+` or a loop that adds up strings.
- **Numbers that matter come from the solver.** It calculates with decimal numbers of any length. JavaScript says that `0.1 + 0.2` is `0.30000000000000004`; the solver says `0.3`.

## Both together

This is a whole program. It needs `npm install pict`:

```javascript
const libPict = require('pict');

const _Pict = new libPict({ Product: 'Bookstore', LogStreams: [{ level: 'warn' }] });

_Pict.AppData.Order =
{
	Customer: 'Ann',
	Lines: [{ Title: 'Dune', Copies: 2, Price: '9.99' }, { Title: 'Ubik', Copies: 1, Price: '12.50' }]
};
_Pict.TemplateProvider.addTemplate('Order-Line', '<li>{~D:Record.Title~}: {~S:ROUND(Copies * Price, 2):Record~}</li>');
_Pict.TemplateProvider.addTemplate('Order',
	'<h2>{~D:Record.Customer~}</h2><ul>{~TS:Order-Line:Record.Lines~}</ul><p>Copies: {~S:SUM(Lines[].Copies):Record~}</p>');

console.log(_Pict.parseTemplateByHash('Order', _Pict.AppData.Order));
```

It prints:

```html
<h2>Ann</h2><ul><li>Dune: 19.98</li><li>Ubik: 12.5</li></ul><p>Copies: 3</p>
```

In an app you do not call `addTemplate`. Templates belong to a view, in `Templates` of its configuration. See [pages and navigation](pages-and-navigation.md).

## The tags you need most

| Tag | Makes |
|---|---|
| `{~D:Record.Title~}` | The value, **as it is** |
| `{~RecordText:D:Record.Title~}` | The value, with markup made harmless. It needs `pict-section-recordset`. |
| `{~D:Record.Title:No title~}` | The value, or the text after the second colon |
| `{~T:Other-Template:Record.Author~}` | Another template, with other data |
| `{~TS:Row-Template:AppData.Books~}` | The template once for every entry of a list |
| `{~S:ROUND(Copies * Price, 2):Record~}` | The result of a calculation |
| `{~Dollars:Record.Price~}`, `{~Digits:Record.Size~}` | `$1,234.50` and `1,234.50` |
| `{~DateYMD:Record.CreateDate~}` | `2026-12-24` |
| `{~V:My-View~}` | A view inside a view |
| `{~P~}` | The running Pict, for `onclick="{~P~}.views['My-View'].save()"` |

`Record` is what the template got, and `AppData` is the state of the app. **Use `RecordText` for everything a person typed.** Without it, a script in a title runs in the browser of the next reader.

## Calculate in code

It needs `npm install fable`. In a service or view, use `this.fable`:

```javascript
const libFable = require('fable');

const _Fable = new libFable({ Product: 'Price-Example', LogStreams: [{ level: 'warn' }] });
const tmpSolver = _Fable.instantiateServiceProviderIfNotExists('ExpressionParser');

let tmpOrder = { Lines: [{ Copies: '3', Price: '19.99' }, { Copies: '1', Price: '0.10' }], Discount: '10' };
let tmpResult = {};
for (let tmpLine of tmpOrder.Lines)
{
	tmpSolver.solve('Amount = Copies * Price', tmpLine, {}, false, tmpLine);
}
tmpSolver.solve('Subtotal = SUM(Lines[].Amount)', tmpOrder, {}, false, tmpResult);
tmpSolver.solve('Total = ROUND(Subtotal * (1 - (Discount / 100)), 2)', Object.assign({}, tmpOrder, tmpResult), {}, false, tmpResult);

console.log(tmpResult);
console.log(0.1 + 0.2, tmpSolver.solve('0.1 + 0.2'));
```

It prints `{ Subtotal: '60.07', Total: '54.06' }`.

- The parameters of `solve` are the formula, the values it reads, an object that gets details, a manifest or `false`, and the object that gets the result.
- **Results are strings.** They keep every digit that way. Do not turn them into numbers and calculate on in JavaScript.
- `Lines[].Amount` means this value of every line. `SUM`, `MIN`, `MAX`, `MEAN` and `COUNT` take such a list. There are `ROUND`, `ABS`, `IF` and many more.
- For one step in code, there is `this.fable.Math.addPrecise(pLeft, pRight)`, and `subtractPrecise`, `multiplyPrecise`, `dividePrecise`, `roundPrecise`.
- In a form, you write no code for this. Put the formula into `Solvers`: see [lists and forms](lists-and-forms.md).

## Mistakes LLMs make

| Wrong | Right |
|---|---|
| `pBooks.map((pBook) => '<li>' + pBook.Title + '</li>').join('')` | `{~TS:Row-Template:AppData.Books~}` |
| `${pBook.Title}` inside a template | `{~RecordText:D:Record.Title~}` |
| Another template library, or JSX | The tags above |
| `(pPrice * pCopies).toFixed(2)` | `ROUND(Copies * Price, 2)` |
| Another library for decimal numbers | The solver, or `this.fable.Math` |
| Preparing HTML in `onBeforeRender` | Prepare data there. The template makes the HTML. |

## More

- [Pict guide](../../../modules/pict/CLAUDE.md): all tags. How to write a tag of your own is in the README of [`pict-template`](https://github.com/fable-retold/pict-template).
- [`pict`](https://github.com/fable-retold/pict): `docs/solvers/README.md`
- [`fable`](https://github.com/fable-retold/fable): `docs/services/expression-parser.md` and `docs/services/math.md`
