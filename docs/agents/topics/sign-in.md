# Sign-in, sessions, cookies and tokens

Read this before you touch anything about who the user is. Part of [Building applications with Retold](../../../AGENTS.md).

**Use** `orator-authentication` on the server and `pict-section-login` in the browser. Together they do the form, the check, the session, the cookie, sign-out and staying signed in after a reload. You write two things: how a password is checked, and what happens after the sign-in.

The example is the app in [`docs/agents/bookstore/`](../bookstore/). [Start a new app](../../../AGENTS.md#start-a-new-app) says how to run it.

## On the server

The data service sets up the sign-in before it listens, so no endpoint is ever open without the guard.

```javascript
// server/Server.js
	onBeforeInitialize(fCallback)
	{
		this.fable.serviceManager.addServiceType('OratorAuthentication', libOratorAuthentication);
		this.fable.serviceManager.instantiateServiceProvider('OratorAuthentication',
			{ CookieSecure: (process.env.COOKIE_SECURE === 'true'), MaskSessionIDs: true });
		this.fable.OratorAuthentication.setAuthenticator(this.authenticateUser.bind(this));
		this.fable.Orator.initialize(
			(pError) =>
			{
				if (pError)
				{
					return fCallback(pError);
				}
				this.fable.Orator.serviceServer.use(this.guardRequest.bind(this));
				this.fable.OratorAuthentication.connectRoutes();
				return fCallback();
			});
	}
```

- `setAuthenticator` takes your check: `(pLoginID, pPassword, fCallback)`. Answer `fCallback(null, pUser)`, or `fCallback(null, null)` for a wrong name or password. See `authenticateUser()` in the file. **Without it, every name and password is accepted.**
- `connectRoutes` makes `/1.0/Authenticate`, `/1.0/CheckSession` and `/1.0/Deauthenticate`. The login view calls them.
- **Signing in protects nothing by itself.** `guardRequest()` does. It runs for every request, refuses all of `/1.0/` without a session, and lets only the three sign-in routes through:

```javascript
// server/Server.js
		return this.fable.OratorAuthentication.resolveSessionForRequest(pRequest,
			(pError, pSession) =>
			{
				if (pError || !pSession)
				{
					pResponse.send(401, { Error: 'Please sign in.' });
					return fNext(false);
				}
```

- The guard puts the session into `pRequest.UserSession`. The meadow endpoints read it from there: they fill in `CreatingIDUser` and `UpdatingIDUser`, and give it to your hooks as `pRequestState.SessionData`.
- The user record goes to the browser. Keep the password hash out of it. The example has the hashes in a table of their own, `UserPassword`, and the guard refuses every request for it.

## In the browser

Extend the login view, and say what happens after the sign-in. That is all of it:

```javascript
// source/views/PictView-Bookstore-Login.js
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
```

- The form is drawn into `<div id="Pict-Login-Container"></div>`. The page must have it.
- After the sign-in, the user is at `AppData.Session.UserRecord`.
- To sign out, call `logout()` of the view and reload the page, as `signOut()` does in `source/Bookstore-Application.js`. The reload also clears what the last user had on the screen.

## Settings you may need

Give them to `instantiateServiceProvider('OratorAuthentication', { ... })`.

| Setting | Default | When to change it |
|---|---|---|
| `CookieSecure` | `false` | Set `true` when the app is served over HTTPS. Leave it `false` on `http://localhost`: Safari drops the cookie there, and the sign-in seems to do nothing. |
| `SessionTTL` | 24 hours | How long a session lives, in milliseconds. |
| `SlidingSession` | `false` | `true` counts the time from the last request instead of from the sign-in. |
| `CookieName` | `SessionID` | Two apps on one host name, also on two ports, share cookies. Give each its own name. |
| `MaskSessionIDs` | `false` | Set `true` in a new app. A session ID in a log lets the reader act as that user. |
| `OAuthProviders` | none | Sign-in with Google, Microsoft and others. Set `ShowOAuthProviders` on the login view too. |

Sessions live in the memory of the server. A restart signs everybody out, and two servers do not share them. With PostgreSQL, `orator-session-store` keeps people signed in through a restart, for one server: see its README. If you need anything else, ask the human. Do not build a session store on your own.

## Tokens, for scripts and services

A script has no cookie. Switch on bearer tokens with `EnableBearerTokens: true` next to the other settings, and say which tokens are good:

```javascript
// Add to onBeforeInitialize() in server/Server.js
		this.fable.OratorAuthentication.setTokenAuthenticator(
			(pToken, fTokenCallback) =>
			{
				let tmpKnown = (process.env.IMPORT_TOKEN || '').length > 20 && (pToken === process.env.IMPORT_TOKEN);
				return fTokenCallback(null, tmpKnown ? { IDUser: 0, LoginID: 'import' } : null);
			});
```

The caller sends `Authorization: Bearer <token>`. The guard needs no change, because `resolveSessionForRequest` knows both. `getSessionForRequest` knows only the cookie, until the guard has run. For more than one token, keep a hash of each in a table and look it up here.

## Mistakes LLMs make

| Wrong | Right |
|---|---|
| Writing a login page, a login endpoint or a cookie | The two modules |
| `document.cookie`, or a token in `localStorage` | The session cookie. The browser sends it, and scripts cannot read it. |
| Checking the session in every endpoint | One guard for all of `/1.0/` |
| A list of the endpoints to protect | A list of the few that are public. A new endpoint is then protected from the start. |
| Comparing `pRequest.url` | `pRequest.getRoute().path`. An address like `/1.0/%55sers` gets past a check of the text. |
| Hiding a button, and calling that security | The server refuses. Hiding is only polite. |
| `GET /1.0/Authenticate/name/password` | `POST /1.0/Authenticate`. An address ends up in logs. |
| A fix for a cookie problem in the app | Look at `CookieSecure` and `CookieName` first |

## More

- [`orator-authentication`](https://github.com/fable-retold/orator-authentication): `docs/configuration.md`, `docs/session-management.md`, `docs/oauth-overview.md`
- [`pict-section-login`](https://github.com/fable-retold/pict-section-login): `docs/configuration.md`, `docs/router-integration.md`, `example_applications/`
