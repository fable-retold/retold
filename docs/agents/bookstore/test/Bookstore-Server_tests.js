// Starts the real server with an empty database of its own, and asks it over HTTP, as a browser does.
const libAssert = require('assert');
const libChildProcess = require('child_process');
const libFS = require('fs');
const libOS = require('os');
const libPath = require('path');

const _Port = 18765;
const _Folder = libFS.mkdtempSync(libPath.join(libOS.tmpdir(), 'bookstore-test-'));

let _Server = null;
let _Cookie = '';

const ask = async (pMethod, pRoute, pBody) =>
{
	let tmpResponse = await fetch(`http://localhost:${_Port}/1.0/${pRoute}`,
		{ method: pMethod, headers: { 'Content-Type': 'application/json', Cookie: _Cookie }, body: pBody && JSON.stringify(pBody) });
	return { Status: tmpResponse.status, Cookie: tmpResponse.headers.get('set-cookie'), Body: await tmpResponse.json() };
};

suite('Bookstore server', function ()
{
	this.timeout(20000);

	suiteSetup(async () =>
	{
		_Server = libChildProcess.spawn(process.execPath, [libPath.join(__dirname, '../server/Server.js')],
			{ stdio: 'ignore', env: Object.assign({}, process.env,
				{ PORT: _Port, BOOKSTORE_DATABASE: libPath.join(_Folder, 'test.sqlite'), BOOKSTORE_PASSWORD: 'only-for-tests' }) });
		// The first user is made last, so the server is ready when the sign-in works.
		for (let i = 0; (i < 100) && !_Cookie; i++)
		{
			await new Promise((fResolve) => setTimeout(fResolve, 100));
			let tmpAnswer = await ask('POST', 'Authenticate', { UserName: 'admin', Password: 'only-for-tests' }).catch(() => null);
			_Cookie = (tmpAnswer && tmpAnswer.Body.LoggedIn) ? tmpAnswer.Cookie.split(';')[0] : '';
		}
		libAssert.ok(_Cookie, 'The server did not start. Did you run "npm run model"?');
	});

	suiteTeardown(() =>
	{
		_Server.kill();
		libFS.rmSync(_Folder, { recursive: true, force: true });
	});

	test('Nobody gets in without a sign-in', async () =>
	{
		let tmpCookie = _Cookie;
		_Cookie = '';
		let tmpAnswers = [await ask('GET', 'Books/0/10'), await ask('GET', 'Report/BooksByGenre')];
		_Cookie = tmpCookie;
		libAssert.deepStrictEqual(tmpAnswers.map((pAnswer) => pAnswer.Status), [401, 401]);
	});

	test('A book needs a title', async () =>
	{
		let tmpAnswer = await ask('POST', 'Book', { Title: ' ', Genre: 'SF' });
		libAssert.strictEqual(tmpAnswer.Status, 400);
		libAssert.strictEqual(tmpAnswer.Body.Error, 'A book needs a title.');
	});

	test('An update cannot take the title away', async () =>
	{
		let tmpBook = (await ask('POST', 'Book', { Title: 'Dune', Genre: 'SF' })).Body;
		libAssert.strictEqual((await ask('PUT', 'Book', { IDBook: tmpBook.IDBook, Title: '' })).Status, 400);
		libAssert.strictEqual((await ask('GET', `Book/${tmpBook.IDBook}`)).Body.Title, 'Dune');
	});

	test('The report counts the books of each genre', async () =>
	{
		await ask('POST', 'Book', { Title: 'Emma', Genre: 'Novel' });
		let tmpGenres = (await ask('GET', 'Report/BooksByGenre')).Body.Genres;
		libAssert.deepStrictEqual(tmpGenres.find((pGenre) => pGenre.Genre === 'Novel'), { Genre: 'Novel', Books: 1 });
	});
});
