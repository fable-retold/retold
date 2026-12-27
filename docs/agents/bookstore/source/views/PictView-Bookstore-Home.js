const libPictView = require('pict-view');

const _ViewConfiguration =
{
	ViewIdentifier: 'Bookstore-Home',
	DefaultRenderable: 'Bookstore-Home-Display',
	DefaultDestinationAddress: '#PRSP_Container',
	AutoRender: false,
	Templates:
	[
		{
			Hash: 'Bookstore-Home-Template',
			Template: /*html*/`
<div class="pict-ui-side-head">
	<h1 class="pict-ui-title">New books</h1>
	<button class="pict-ui-button" type="button" onclick="{~P~}.views['Bookstore-Home'].load()">{~I:Refresh~} Refresh</button>
</div>
{~TS:Bookstore-Home-Row:AppData.Home.Books~}
{~TS:Bookstore-Home-Empty:AppData.Home.EmptySlot~}`
		},
		{
			Hash: 'Bookstore-Home-Row',
			Template: /*html*/`
<a class="pict-ui-item" href="#/PSRS/Book/View/{~D:Record.GUIDBook~}">
	<span class="pict-ui-item-name"><span>{~RecordText:D:Record.Title~}</span></span>
	<span class="pict-ui-item-detail">{~RecordText:D:Record.Genre~} {~D:Record.PublicationYear~}</span>
</a>`
		},
		{ Hash: 'Bookstore-Home-Empty', Template: /*html*/`<p class="pict-ui-empty">There are no books yet.</p>` }
	],
	Renderables:
	[
		{ RenderableHash: 'Bookstore-Home-Display', TemplateHash: 'Bookstore-Home-Template', DestinationAddress: '#PRSP_Container', RenderMethod: 'replace' }
	]
};

class BookstoreHomeView extends libPictView
{
	// The route calls this: get the data, put it into AppData, render.
	load()
	{
		this.pict.EntityProvider.getEntitySetPage('Book', 'FSF~CreateDate~DESC~0', 0, 5,
			(pError, pBooks) =>
			{
				if (pError)
				{
					this.pict.views['Pict-Section-Modal'].toast('The books could not be read.', { type: 'error' });
				}
				let tmpBooks = Array.isArray(pBooks) ? pBooks : [];
				this.pict.AppData.Home = { Books: tmpBooks, EmptySlot: (tmpBooks.length > 0) ? [] : [{}] };
				this.render();
			});
	}
}

module.exports = BookstoreHomeView;
module.exports.default_configuration = _ViewConfiguration;
