const libPictRecordSet = require('pict-section-recordset');
const libPictSectionFormHost = require('pict-section-form-host');
const libPictRouter = require('pict-router');
const libPictSectionModal = require('pict-section-modal');
const libPictSectionNavigation = require('pict-section-navigation');
const libPictSectionTheme = require('pict-section-theme');

const libLoginView = require('./views/PictView-Bookstore-Login.js');
const libShellView = require('./views/PictView-Bookstore-Shell.js');
const libHomeView = require('./views/PictView-Bookstore-Home.js');

class BookstoreApplication extends libPictRecordSet.PictRecordSetApplication
{
	constructor(pFable, pOptions, pServiceHash)
	{
		super(pFable, pOptions, pServiceHash);

		// Routes wait until showApplication(): before the sign-in there is no place to draw a page.
		this.pict.addProvider('PictRouter', { SkipRouteResolveOnAdd: true, DefaultTitle: 'Bookstore' }, libPictRouter);
		// `before` keeps every page closed until the sign-in, `after` lets the menu mark the page that was opened.
		// The router gives them to the routes that come later, so they stand before them.
		this.pict.providers.PictRouter.router.hooks(
			{
				before: (fOpen) => fOpen(this.pict.AppData.Session?.LoggedIn === true),
				after: (pMatch) => this.pict.views['Bookstore-Shell'].markPage(pMatch)
			});
		this.pict.addProvider('Pict-Navigation', { NavigationGraph: this.pict.settings.NavigationGraph }, libPictSectionNavigation);

		this.pict.addView('Pict-Section-Modal', libPictSectionModal.default_configuration, libPictSectionModal);
		// Colors, light and dark mode, and the style: type, spacing, corners. The user's choice is kept in the browser.
		this.pict.addProvider('Theme-Section', { ApplyDefault: 'pict-default', DefaultMode: 'system', Style: 'quiet', Views: ['Button', 'Picker', 'ModeToggle', 'ScaleSelect'] }, libPictSectionTheme);
		this.pict.addView('Bookstore-Login', libLoginView.default_configuration, libLoginView);
		this.pict.addView('Bookstore-Shell', libShellView.default_configuration, libShellView);
		this.pict.addView('Bookstore-Home', libHomeView.default_configuration, libHomeView);
		this.pict.addProvider('Quote-Form', { DestinationAddress: '#PRSP_Container', DataAddress: 'AppData.Quote' }, libPictSectionFormHost);
		this.pict.addProvider('Genres-Chart', { DestinationAddress: '#PRSP_Container', DataAddress: 'AppData.Report' }, libPictSectionFormHost);
	}

	onAfterInitializeAsync(fCallback)
	{
		this.pict.providers.PictRouter.addRoute('/Home', () => this.pict.views['Bookstore-Home'].load(), 'Home');
		this.pict.providers.PictRouter.addRoute('/Quote', () => this.showQuote(), 'Quote');
		this.pict.providers.PictRouter.addRoute('/Genres', () => this.showGenres(), 'Genres');
		this.pict.views['Bookstore-Login'].render();
		return super.onAfterInitializeAsync(fCallback);
	}

	// Called by the login view. Draws the shell, then the page in the address, or Home.
	showApplication()
	{
		this.pict.views['Bookstore-Shell'].render();
		// The address is in the history already. A second entry for it would take away the first press on Back.
		this.pict.providers.PictRouter.navigate(window.location.hash.replace(/^#\/?/, '') || 'Home', { historyAPIMethod: 'replaceState' });
	}

	showQuote()
	{
		this.pict.providers['Quote-Form'].loadForm(require('./Quote-Form.json'));
	}

	showGenres()
	{
		this.pict.EntityProvider.restClient.getJSON('/1.0/Report/BooksByGenre',
			(pError, pResponse, pReport) =>
			{
				if (pError || (pResponse.statusCode !== 200))
				{
					this.pict.views['Pict-Section-Modal'].toast('The report could not be read.', { type: 'error' });
					return;
				}
				this.pict.AppData.Report = pReport;
				this.pict.providers['Genres-Chart'].loadForm(require('./Genres-Chart.json'));
			});
	}

	signOut()
	{
		this.pict.views['Pict-Section-Modal'].confirm('Sign out of the bookstore?', { confirmLabel: 'Sign out' }).then(
			(pConfirmed) =>
			{
				if (pConfirmed)
				{
					// A reload also clears what the last user had on the screen and in AppData.
					this.pict.views['Bookstore-Login'].logout(() => window.location.reload());
				}
			});
	}
}

module.exports = BookstoreApplication;
module.exports.default_configuration =
{
	Name: 'Bookstore',
	Hash: 'Bookstore',
	pict_configuration: require('./Bookstore-Configuration.json')
};
