# Themes and style

Read this before you write CSS, choose a color or add a dark mode. Part of [Building applications with Retold](../../../AGENTS.md).

`pict-section-theme` brings finished themes, light and dark mode, styles, and the button to choose them. All modules take their colors from the theme, and so do your views. The example is the app in [`docs/agents/bookstore/`](../bookstore/).

## Set it up

```javascript
// source/Bookstore-Application.js
		this.pict.addProvider('Theme-Section', { ApplyDefault: 'pict-default', DefaultMode: 'system', Style: 'quiet', Views: ['Button', 'Picker', 'ModeToggle', 'ScaleSelect'] }, libPictSectionTheme);
```

`system` follows the setting of the computer. The user's choice stays in the browser. The window behind the button needs the other three views: if you leave them out, their rows are empty. The choice of a style comes by itself.

The shell has a place for the button, `<span id="Theme-Button"></span>`, and draws it there after its own render:

```javascript
// source/views/PictView-Bookstore-Shell.js
		this.pict.views['Theme-Button'].render();
		this.pict.CSSMap.injectCSS();
```

## Styles

A theme brings the colors. A **style** brings the rest of the look: type, spacing, corners, and how the page is divided. With the option `Style`, the app looks finished before you write any CSS. There are four, and each goes with every theme: `quiet` (calm and roomy), `journal` (like a printed page), `compact` (much on one screen) and `soft` (round and friendly).

The user can choose another one in the window behind the button. `Styles: ['quiet', 'compact']` offers only these two. Without `Style` there are no styles.

For your own views there are **building blocks**: classes that follow the style and the theme. Look here before you write CSS:

| You need | Class |
|---|---|
| The frame of the app | `pict-ui-bar` on top, and below it `pict-ui-work` with `pict-ui-side` and `pict-ui-main` |
| A title, small text | `pict-ui-title`, `pict-ui-small` |
| An entry of a list | `pict-ui-item` with `pict-ui-item-name` and `pict-ui-item-detail` |
| A button | `pict-ui-button`, and with it `pict-ui-button--primary`, `--quiet`, `--danger` or `--icon` |
| A field | `pict-ui-field` |
| A card, a small mark, a text for an empty list | `pict-ui-panel`, `pict-ui-tag`, `pict-ui-empty` |

```javascript
// source/views/PictView-Bookstore-Home.js
<div class="pict-ui-side-head">
	<h1 class="pict-ui-title">New books</h1>
	<button class="pict-ui-button" type="button" onclick="{~P~}.views['Bookstore-Home'].load()">{~I:Refresh~} Refresh</button>
</div>
```

The shell is made of them too. On a phone the menu and the page take turns: `data-show` on `pict-ui-work` says which of the two is there, and `showMenu()` in the shell changes it. [The page about styles](https://github.com/fable-retold/pict-section-theme/blob/main/docs/styles.md) has all building blocks, and shows how to make a style of your own.

Some parts of other modules do not follow the style: the sign-in form, the menu, and the buttons of the record pages have a look of their own. Do not write CSS against that. The fix belongs in the modules.

## Your own CSS

CSS belongs to the view, in `CSS` of its configuration. Write only what no building block does. Colors, spacing and corners are variables, so your part follows what the user chose:

```javascript
// source/views/PictView-Bookstore-Shell.js
		:where(.pict-form-section :is(input:not([type=checkbox]), select, textarea)) { box-sizing: border-box; min-height: var(--theme-size-control);
			padding: var(--theme-spacing-unit) var(--theme-field-padding); border: solid var(--theme-field-line); border-width: var(--theme-field-width);
			border-radius: var(--theme-radius-field); background: var(--theme-field-background); color: inherit; }
```

This gives the fields of all forms the look of `pict-ui-field`. `:where` keeps the rule weak, so a module can still style its own fields. The rules for `.pict-form-vertical-input` in the same file line the fields up. To change a building block in one place, put a class of your own next to it, like `bookstore-side` in the shell.

The style colors the background, the text and the links of the page. An app without a style has to do that itself: background and text color of `body` together, and a color for links. Otherwise the modules turn dark and the page behind them stays white, also on the sign-in page.

You find the names of all variables in the browser: look at the style of `<html>`. The [README of `pict-section-theme`](https://github.com/fable-retold/pict-section-theme) lists the ones to use, and shows how to add a top bar, a logo and the colors of a brand.

## Mistakes LLMs make

| Wrong | Right |
|---|---|
| `color: #333` | `color: var(--theme-color-text-primary, #333)` |
| An own `dark` class or a switch in `localStorage` | `DefaultMode` and the button |
| A CSS framework, or CSS of your own for buttons and lists | The building blocks `pict-ui-...` |
| `padding: 12px`, `border-radius: 8px` | `calc(var(--theme-spacing-unit) * 3)`, `var(--theme-radius-control)` |
| `style="..."` in templates | A class, and `CSS` in the view |
| Overriding the CSS of a module to change its colors | A theme of your own |

## More

- [Style and theme](../../../modules/pict/CLAUDE-pict-rendering-style-vs-theme.md): what belongs into which
- [`pict-provider-theme`](https://github.com/fable-retold/pict-provider-theme): making a theme
