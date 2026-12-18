/**
* Upgrade handling on the operation broadcaster.
*
* The broadcaster is the only 'upgrade' listener on the manager's http server. Node stops timing a
* socket once it hands it to the 'upgrade' event, so an upgrade on a path the broadcaster does not
* serve has to be closed by the broadcaster: left alone it stays open for good, and a client reset
* on it is an uncaught ECONNRESET that stops the process.
*
* The server is built the way Manager-Server-Setup.js builds it (an orator-serviceserver-restify
* server, the broadcaster attached to the http server under it), on port 0, driven by raw sockets.
*
* @license MIT
*/

const Chai = require('chai');
const Expect = Chai.expect;

const libNet = require('net');
const libCrypto = require('crypto');

const libFable = require('fable');
const libOratorServiceServerRestify = require('orator-serviceserver-restify');
const libOperationBroadcaster = require('../web/server/Manager-OperationBroadcaster.js');

const WS_PATH = libOperationBroadcaster.WS_PATH;
const WEBSOCKET_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const PROMPT_MS = 1000;

function upgradeRequest(pPath, pKey)
{
	return 'GET ' + pPath + ' HTTP/1.1\r\n'
		+ 'Host: 127.0.0.1\r\n'
		+ 'Upgrade: websocket\r\n'
		+ 'Connection: Upgrade\r\n'
		+ 'Sec-WebSocket-Key: ' + pKey + '\r\n'
		+ 'Sec-WebSocket-Version: 13\r\n'
		+ '\r\n';
}

/**
 * Send one upgrade request on a raw socket. Calls back once the server closes the socket, once
 * the response head has arrived (when pUntilHead is set), or after PROMPT_MS, whichever is first:
 * { Closed, Head, Socket }. The socket is destroyed unless the caller asked for the head.
 */
function sendUpgrade(pPort, pPath, pUntilHead, fCallback)
{
	let tmpKey = libCrypto.randomBytes(16).toString('base64');
	let tmpData = '';
	let tmpFinished = false;
	let tmpTimer = null;
	let tmpSocket = libNet.createConnection(pPort, '127.0.0.1', () => { tmpSocket.write(upgradeRequest(pPath, tmpKey)); });

	let fFinish = (pClosed) =>
	{
		if (tmpFinished)
		{
			return;
		}
		tmpFinished = true;
		clearTimeout(tmpTimer);
		let tmpHeadEnd = tmpData.indexOf('\r\n\r\n');
		let tmpResult = { Closed: pClosed, Head: (tmpHeadEnd < 0) ? tmpData : tmpData.substring(0, tmpHeadEnd), Key: tmpKey, Socket: tmpSocket };
		if (!pUntilHead || pClosed)
		{
			tmpSocket.destroy();
		}
		return fCallback(tmpResult);
	};

	tmpTimer = setTimeout(() => fFinish(false), PROMPT_MS);
	tmpSocket.on('data', (pChunk) =>
		{
			tmpData += pChunk.toString('latin1');
			if (pUntilHead && (tmpData.indexOf('\r\n\r\n') >= 0))
			{
				fFinish(false);
			}
		});
	tmpSocket.on('close', () => fFinish(true));
	tmpSocket.on('error', () => { /* a reset from the server shows up as close */ });
}

function expectWebSocketOpens(pPort, fDone)
{
	sendUpgrade(pPort, WS_PATH, true, (pResult) =>
		{
			pResult.Socket.destroy();
			let tmpAccept = libCrypto.createHash('sha1').update(pResult.Key + WEBSOCKET_GUID).digest('base64');
			Expect(pResult.Closed).to.equal(false);
			Expect(pResult.Head.split('\r\n')[0]).to.equal('HTTP/1.1 101 Switching Protocols');
			Expect(pResult.Head).to.contain('Sec-WebSocket-Accept: ' + tmpAccept);
			return fDone();
		});
}

suite
(
	'Operation Broadcaster upgrade handling',
	() =>
	{
		let _Fable = null;
		let _Broadcaster = null;
		let _Port = 0;

		suiteSetup((fDone) =>
			{
				_Fable = new libFable({ Product: 'RetoldManagerUpgradeTest', LogStreams: [] });
				_Fable.serviceManager.addServiceType('OratorServiceServer', libOratorServiceServerRestify);
				let tmpServiceServer = _Fable.serviceManager.instantiateServiceProvider('OratorServiceServer');
				_Broadcaster = new libOperationBroadcaster(_Fable, {}, 'UpgradeTestBroadcaster');
				tmpServiceServer.server.listen(0, '127.0.0.1', () =>
					{
						_Broadcaster.attachTo(tmpServiceServer.server.server);
						_Port = tmpServiceServer.server.server.address().port;
						return fDone();
					});
			});

		suiteTeardown((fDone) =>
			{
				_Broadcaster.shutdown();
				_Fable.OratorServiceServer.server.close(() => fDone());
			});

		test('the operation WebSocket path still opens', (fDone) =>
			{
				expectWebSocketOpens(_Port, fDone);
			});

		test('an upgrade on a path the broadcaster does not serve is closed promptly', (fDone) =>
			{
				let tmpStart = Date.now();
				sendUpgrade(_Port, '/api/manager/modules', false, (pResult) =>
					{
						Expect(pResult.Closed, 'the server should close the socket').to.equal(true);
						Expect(Date.now() - tmpStart).to.be.below(PROMPT_MS);
						return fDone();
					});
			});

		test('a client reset on an upgrade socket does not stop the process', (fDone) =>
			{
				// Reset while the server holds each socket: one on the served path and one on a path
				// it does not serve. Before the fix the second one was an uncaught ECONNRESET, which
				// mocha reports as a failure of this test.
				let tmpSockets = [ WS_PATH, '/elsewhere' ].map((pPath) =>
					{
						let tmpSocket = libNet.createConnection(_Port, '127.0.0.1', () => { tmpSocket.write(upgradeRequest(pPath, libCrypto.randomBytes(16).toString('base64'))); });
						tmpSocket.on('error', () => { /* expected after the reset */ });
						return tmpSocket;
					});
				setTimeout(() =>
					{
						tmpSockets.forEach((pSocket) => { if (!pSocket.destroyed) { pSocket.resetAndDestroy(); } });
						setTimeout(() => expectWebSocketOpens(_Port, fDone), 200);
					}, 200);
			});
	}
);
