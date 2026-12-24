const libPictView = require('pict-view');

const _ViewConfiguration =
{
	ViewIdentifier: 'Bookstore-Shell',
	DefaultRenderable: 'Bookstore-Shell-Display',
	DefaultDestinationAddress: '#Bookstore-App',
	AutoRender: false,
	CSS: /*css*/`
		body { margin: 0; font-family: system-ui, sans-serif;
			background: var(--theme-color-background-primary, #fff); color: var(--theme-color-text-primary, #222); }
		.bookstore-shell { display: grid; grid-template-columns: 16em 1fr; min-height: 100vh; }
		.bookstore-side { padding: 1em; border-right: 1px solid var(--theme-color-border-default, #ccc); }
		.bookstore-main { padding: 1em 2em; }
		:where(.bookstore-main) a { color: var(--theme-color-brand-primary, #2563eb); }
		.pict-form-vertical-input { display: grid; grid-template-columns: 8em minmax(0, 24em); align-items: center; margin: 0.6em 0; }
		.pict-form-vertical-input > span:empty { display: none; }
		.pict-form-vertical-input > input { font: inherit; padding: 0.4em 0.6em; border-radius: 4px; border: 1px solid var(--theme-color-border-default, #ccc);
			background: var(--theme-color-background-panel, #fff); color: inherit; }
		.pict-form-vertical-input > input[type=checkbox] { justify-self: start; }
	`,
	Templates:
	[
		{
			Hash: 'Bookstore-Shell-Template',
			Template: /*html*/`
<div class="bookstore-shell">
	<nav class="bookstore-side">
		<p>{~RecordText:D:AppData.Session.UserRecord.FullName~}
			<button type="button" onclick="{~P~}.PictApplication.signOut()">Sign out</button>
			<span id="Theme-Button"></span></p>
		<div id="Bookstore-Navigation"></div>
	</nav>
	<!-- Every page is drawn in here. The record pages of pict-section-recordset expect this name. -->
	<main class="bookstore-main" id="PRSP_Container"></main>
</div>`
		}
	],
	Renderables:
	[
		{ RenderableHash: 'Bookstore-Shell-Display', TemplateHash: 'Bookstore-Shell-Template', DestinationAddress: '#Bookstore-App', RenderMethod: 'replace' }
	]
};

class BookstoreShellView extends libPictView
{
	onAfterRender(pRenderable, pAddress, pRecord, pContent)
	{
		this.pict.providers['Pict-Navigation'].renderSidebarDocked('#Bookstore-Navigation');
		this.pict.views['Theme-Button'].render();
		this.pict.CSSMap.injectCSS();
		return super.onAfterRender(pRenderable, pAddress, pRecord, pContent);
	}
}

module.exports = BookstoreShellView;
module.exports.default_configuration = _ViewConfiguration;
