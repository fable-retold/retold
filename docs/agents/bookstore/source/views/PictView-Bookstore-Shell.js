const libPictView = require('pict-view');

const _ViewConfiguration =
{
	ViewIdentifier: 'Bookstore-Shell',
	DefaultRenderable: 'Bookstore-Shell-Display',
	DefaultDestinationAddress: '#Bookstore-App',
	AutoRender: false,
	CSS: /*css*/`
		.bookstore-shell { display: flex; flex-direction: column; height: 100dvh; }
		.bookstore-side { padding: 0; }
		.bookstore-page { flex: 1; overflow: auto; padding: calc(var(--theme-spacing-unit) * 4) calc(var(--theme-spacing-unit) * 6); }
		.bookstore-menu { display: none; }
		@media (max-width: 640px) { .bookstore-menu { display: inline-flex; } .bookstore-user { display: none; } }
	`,
	Templates:
	[
		{
			Hash: 'Bookstore-Shell-Template',
			Template: /*html*/`
<div class="bookstore-shell" onclick="event.target.closest('a') && {~P~}.views['Bookstore-Shell'].showMenu(false)">
	<header class="pict-ui-bar">
		<button class="pict-ui-button pict-ui-button--quiet pict-ui-button--icon bookstore-menu" type="button" aria-label="Menu" aria-expanded="false"
			onclick="{~P~}.views['Bookstore-Shell'].showMenu(this.getAttribute('aria-expanded') === 'false')">{~I:Menu~}</button>
		<a class="pict-ui-wordmark" href="#/Home">Bookstore</a>
		<span class="pict-ui-space"></span>
		<span class="pict-ui-small bookstore-user">{~RecordText:D:AppData.Session.UserRecord.FullName~}</span>
		<span id="Theme-Button"></span>
		<button class="pict-ui-button pict-ui-button--quiet" type="button" onclick="{~P~}.PictApplication.signOut()">Sign out</button>
	</header>
	<div class="pict-ui-work" data-show="main">
		<nav class="pict-ui-side bookstore-side" id="Bookstore-Navigation"></nav>
		<!-- Every page is drawn in the inner div. The record pages of pict-section-recordset expect this name. -->
		<main class="pict-ui-main"><div class="bookstore-page" id="PRSP_Container"></div></main>
	</div>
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

	// The router calls this after every page. A record, or a list with a search, has no entry of its own: it marks the list of its table.
	markPage(pMatch)
	{
		let tmpNavigation = this.pict.providers['Pict-Navigation'];
		if (!tmpNavigation.setActiveByRoute('/' + pMatch.url) && pMatch.data?.RecordSet)
		{
			tmpNavigation.setActiveByRoute('/PSRS/' + pMatch.data.RecordSet + '/List');
		}
		this.pict.views['Navigation-Sidebar-Docked']?.syncActive();
	}

	// On a phone the menu and the page take turns. Every link leads back to the page.
	showMenu(pIsShown)
	{
		this.pict.ContentAssignment.setAttribute('.bookstore-shell > .pict-ui-work', 'data-show', pIsShown ? 'side' : 'main');
		this.pict.ContentAssignment.setAttribute('.bookstore-menu', 'aria-expanded', pIsShown ? 'true' : 'false');
	}
}

module.exports = BookstoreShellView;
module.exports.default_configuration = _ViewConfiguration;
