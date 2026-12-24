# Themes and style

Read this before you write CSS, choose a color or add a dark mode. Part of [Building applications with Retold](../../../AGENTS.md).

`pict-section-theme` brings finished themes, light and dark mode, and the button to choose them. All modules take their colors from the theme, and so do your views. The example is the app in [`docs/agents/bookstore/`](../bookstore/).

## Set it up

```javascript
// source/Bookstore-Application.js
		this.pict.addProvider('Theme-Section', { ApplyDefault: 'pict-default', DefaultMode: 'system', Views: ['Button', 'Picker', 'ModeToggle', 'ScaleSelect'] }, libPictSectionTheme);
```

`system` follows the setting of the computer. The user's choice stays in the browser. The window behind the button needs the other three views: if you leave them out, it is empty.

The shell has a place for the button, `<span id="Theme-Button"></span>`, and draws it there after its own render:

```javascript
// source/views/PictView-Bookstore-Shell.js
		this.pict.views['Theme-Button'].render();
		this.pict.CSSMap.injectCSS();
```

## Use the colors

CSS belongs to the view, in `CSS` of its configuration. Every color is a variable, with a plain color for the case that there is no theme:

```javascript
// source/views/PictView-Bookstore-Shell.js
		body { margin: 0; font-family: system-ui, sans-serif;
			background: var(--theme-color-background-primary, #fff); color: var(--theme-color-text-primary, #222); }
```

Set the background and the text color of `body` together, as above. Otherwise the modules turn dark and the page behind them stays white, also on the sign-in page. Links need a color too, or they are dark blue on black:

```javascript
// source/views/PictView-Bookstore-Shell.js
		:where(.bookstore-main) a { color: var(--theme-color-brand-primary, #2563eb); }
```

`:where` keeps the rule weak, so a module can still color its own links. The rules for `.pict-form-vertical-input` in the same file line up the fields of all forms.

You find the names of all variables in the browser: look at the style of `<html>`. The [README of `pict-section-theme`](https://github.com/fable-retold/pict-section-theme) lists the ones to use, and shows how to add a top bar, a logo and the colors of a brand.

## Mistakes LLMs make

| Wrong | Right |
|---|---|
| `color: #333` | `color: var(--theme-color-text-primary, #333)` |
| An own `dark` class or a switch in `localStorage` | `DefaultMode` and the button |
| A CSS framework for buttons and forms | The modules bring their style |
| `style="..."` in templates | A class, and `CSS` in the view |
| Overriding the CSS of a module to change its colors | A theme of your own |

## More

- [Style and theme](../../../modules/pict/CLAUDE-pict-rendering-style-vs-theme.md): what belongs into which
- [`pict-provider-theme`](https://github.com/fable-retold/pict-provider-theme): making a theme
