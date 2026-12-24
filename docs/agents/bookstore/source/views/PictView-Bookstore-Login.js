const libPictSectionLogin = require('pict-section-login');

class BookstoreLoginView extends libPictSectionLogin
{
	onLoginSuccess(pSession)
	{
		super.onLoginSuccess(pSession);
		this.pict.PictApplication.showApplication();
	}

	// Runs once at the start: a valid cookie skips the sign-in form.
	onSessionChecked(pSession)
	{
		super.onSessionChecked(pSession);
		if (pSession && pSession.LoggedIn)
		{
			this.pict.PictApplication.showApplication();
		}
	}
}

module.exports = BookstoreLoginView;
module.exports.default_configuration = { ViewIdentifier: 'Bookstore-Login' };
