const libCrypto = require('crypto');
const libFable = require('fable');
const libMeadowConnectionSQLite = require('meadow-connection-sqlite');
const libOratorAuthentication = require('orator-authentication');
const libRetoldDataService = require('retold-data-service');

const libBookEndpoints = require('./Book-Endpoints.js');

const _PublicRoutes = ['/1.0/Authenticate', '/1.0/CheckSession', '/1.0/Deauthenticate'];

const hashPassword = (pPassword, pSalt) => `${pSalt}:${libCrypto.scryptSync(pPassword, pSalt, 64).toString('hex')}`;

class BookstoreDataService extends libRetoldDataService
{
	// This runs before the web server listens, so no endpoint is ever open without the guard.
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

	// Answer with the user record, or with null for a wrong name or password.
	authenticateUser(pLoginID, pPassword, fCallback)
	{
		const tmpDAL = this.fable.DAL;
		tmpDAL.User.doRead(tmpDAL.User.query.addFilter('LoginID', pLoginID),
			(pError, pQuery, pUser) =>
			{
				if (pError || !pUser)
				{
					return fCallback(pError, null);
				}
				tmpDAL.UserPassword.doRead(tmpDAL.UserPassword.query.addFilter('IDUser', pUser.IDUser),
					(pPasswordError, pPasswordQuery, pStored) =>
					{
						if (pPasswordError || !pStored)
						{
							return fCallback(pPasswordError, null);
						}
						let tmpStored = Buffer.from(pStored.PasswordHash);
						let tmpGiven = Buffer.from(hashPassword(String(pPassword), pStored.PasswordHash.split(':')[0]));
						let tmpMatch = (tmpStored.length === tmpGiven.length) && libCrypto.timingSafeEqual(tmpStored, tmpGiven);
						return fCallback(null, tmpMatch ? pUser : null);
					});
			});
	}

	// This runs for every request. The meadow endpoints read pRequest.UserSession, for CreatingIDUser and in hooks.
	guardRequest(pRequest, pResponse, fNext)
	{
		let tmpRoute = String(pRequest.getRoute().path);
		if (!tmpRoute.startsWith('/1.0/') || _PublicRoutes.some((pRoute) => tmpRoute.startsWith(pRoute)))
		{
			return fNext();
		}
		// The cookie of a signed-in user or, when they are switched on, a bearer token.
		return this.fable.OratorAuthentication.resolveSessionForRequest(pRequest,
			(pError, pSession) =>
			{
				if (pError || !pSession)
				{
					pResponse.send(401, { Error: 'Please sign in.' });
					return fNext(false);
				}
				// Nobody reads the passwords through the API, and nobody changes a user with it.
				let tmpIsRead = (pRequest.method === 'GET') || tmpRoute.endsWith('s/Query');
				if (tmpRoute.startsWith('/1.0/UserPassword') || (tmpRoute.startsWith('/1.0/User') && !tmpIsRead))
				{
					pResponse.send(403, { Error: 'Not allowed.' });
					return fNext(false);
				}
				pRequest.UserSession = Object.assign({ LoggedIn: true, UserID: pSession.UserRecord.IDUser }, pSession);
				return fNext();
			});
	}

	onAfterInitialize(fCallback)
	{
		libBookEndpoints.connect(this.fable);
		this.fable.Orator.addStaticRoute(`${__dirname}/../dist/`, 'index.html');
		return this.createFirstUser(fCallback);
	}

	createFirstUser(fCallback)
	{
		const tmpDAL = this.fable.DAL;
		tmpDAL.User.doCount(tmpDAL.User.query,
			(pError, pQuery, pCount) =>
			{
				if (pError || (pCount > 0) || !process.env.BOOKSTORE_PASSWORD)
				{
					return fCallback(pError);
				}
				tmpDAL.User.doCreate(tmpDAL.User.query.addRecord({ LoginID: 'admin', FullName: 'Administrator' }),
					(pUserError, pCreateQuery, pReadQuery, pUser) =>
					{
						if (pUserError)
						{
							return fCallback(pUserError);
						}
						let tmpHash = hashPassword(process.env.BOOKSTORE_PASSWORD, libCrypto.randomBytes(16).toString('hex'));
						tmpDAL.UserPassword.doCreate(tmpDAL.UserPassword.query.addRecord({ IDUser: pUser.IDUser, PasswordHash: tmpHash }),
							(pPasswordError) => fCallback(pPasswordError));
					});
			});
	}
}

const _Fable = new libFable(
	{
		Product: 'Bookstore',
		APIServerPort: parseInt(process.env.PORT, 10) || 8080,
		SQLite: { SQLiteFilePath: process.env.BOOKSTORE_DATABASE || './bookstore.sqlite' }
	});
_Fable.serviceManager.addServiceType('MeadowSQLiteProvider', libMeadowConnectionSQLite);
_Fable.serviceManager.instantiateServiceProvider('MeadowSQLiteProvider');
_Fable.serviceManager.addServiceType('RetoldDataService', BookstoreDataService);
_Fable.serviceManager.instantiateServiceProvider('RetoldDataService',
	{ StorageProvider: 'SQLite', FullMeadowSchemaPath: `${__dirname}/../model/`, FullMeadowSchemaFilename: 'MeadowModel-Extended.json' });

let tmpStartup = _Fable.newAnticipate();
tmpStartup.anticipate((fNext) => _Fable.MeadowSQLiteProvider.connectAsync(fNext));
tmpStartup.anticipate((fNext) => _Fable.MeadowSQLiteProvider.createTables(require('../model/MeadowModel-Extended.json'), fNext));
tmpStartup.anticipate((fNext) => _Fable.RetoldDataService.initializeService(fNext));
tmpStartup.wait(
	(pError) =>
	{
		if (pError)
		{
			_Fable.log.fatal(`The bookstore did not start: ${pError}`);
			process.exit(1);
		}
	});
