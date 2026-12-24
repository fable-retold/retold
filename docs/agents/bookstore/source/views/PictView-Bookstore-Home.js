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
<h1>New books</h1>
<ul>{~TS:Bookstore-Home-Row:AppData.Home.Books~}</ul>
{~TS:Bookstore-Home-Empty:AppData.Home.EmptySlot~}
<button type="button" onclick="{~P~}.views['Bookstore-Home'].load()">{~I:Refresh~} Refresh</button>`
		},
		{ Hash: 'Bookstore-Home-Row', Template: /*html*/`<li>{~RecordText:D:Record.Title~} ({~D:Record.PublicationYear~})</li>` },
		{ Hash: 'Bookstore-Home-Empty', Template: /*html*/`<p>There are no books yet.</p>` }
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
