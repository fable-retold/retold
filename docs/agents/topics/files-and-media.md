# Files, pictures and conversion

Read this before you store, hand out or convert a file. Part of [Building applications with Retold](../../../AGENTS.md).

| You need | Use |
|---|---|
| To hand out files that are on the disk, only to those who may have them | `orator-file-service` |
| Large uploads that can go on after a break | `orator-file-service`, `addUploadRoute()` |
| The upload field in the browser | `pict-section-upload` |
| To show any file in the browser: picture, video, PDF, code | `pict-section-fileview` |
| A store for files together with data about them | `parime` |
| Smaller pictures, other formats | `retold-sharp` in code, `orator-conversion` as endpoints |
| The files of the app itself, such as the bundle | `addStaticRoute()`, already in the [example app](../bookstore/) |

Never put files into a column of the database, and never build the path of a file from what the user sent.

## Hand out a file

`npm install fable orator orator-serviceserver-restify orator-file-service`. This is a whole server. In an app with `retold-data-service`, Orator runs already: register `OratorFileService` and call `addFileRoute()` in `onAfterInitialize()`.

```javascript
const libPath = require('path');
const libFable = require('fable');
const libOrator = require('orator');
const libOratorServiceServerRestify = require('orator-serviceserver-restify');
const libOratorFileService = require('orator-file-service');

const _Fable = new libFable({ Product: 'File-Example', APIServerPort: parseInt(process.env.PORT, 10) || 8080 });
_Fable.serviceManager.addServiceType('OratorServiceServer', libOratorServiceServerRestify);
_Fable.serviceManager.instantiateServiceProvider('OratorServiceServer');
_Fable.serviceManager.addServiceType('Orator', libOrator);
_Fable.serviceManager.instantiateServiceProvider('Orator');
_Fable.serviceManager.addServiceType('OratorFileService', libOratorFileService);
_Fable.serviceManager.instantiateServiceProvider('OratorFileService');

// Says for each request which file it is, and whether this user may have it.
const resolveChapter = (pRequest, fCallback) =>
{
	let tmpIDBook = parseInt(pRequest.params.IDBook, 10);
	if (!tmpIDBook)
	{
		return fCallback(null, { Allowed: false });
	}
	return fCallback(null, { Allowed: true, AbsolutePath: libPath.join(__dirname, 'shop-files', `${tmpIDBook}.txt`) });
};

_Fable.Orator.initialize(
	() =>
	{
		_Fable.OratorFileService.addFileRoute({ Route: '/1.0/Book/:IDBook/Chapter', Resolver: resolveChapter });
		_Fable.Orator.startService(() => _Fable.log.info('Ready'));
	});
```

The resolver is the only place that decides. Read the record, check whether this user may have the file (`pRequest.UserSession`, see [sign-in](sign-in.md)), and answer with the path. The module does the rest: the type, a missing file, and parts of a file, so that a video can jump.

## A store for files and data about them

`parime` is a server of its own. It keeps files, a record for each file, the size, a checksum and the history of the record:

```javascript
const libFable = require('fable');
const libParime = require('parime');

const _Fable = new libFable({ Product: 'Lake', APIServerPort: 8090, ParimeBinaryStorageRoot: './lake/' });
_Fable.addServiceType('ParimeServer', libParime);
_Fable.instantiateServiceProvider('ParimeServer').initialize((pError) => { if (pError) { console.error(pError); } });
```

```bash
curl -X PUT --data-binary @cover.png http://localhost:8090/1.0/Combined/covers/dune/File
curl -X PUT -H 'Content-Type: application/json' -d '{"Title":"Dune"}' http://localhost:8090/1.0/Combined/covers/dune/Record
curl http://localhost:8090/1.0/Combined/covers/dune/File
```

**`parime` has no sign-in.** Let only your own server reach it. Your server checks the user, then reads the file and passes it on. The file comes back without its type, so keep the type in the record.

## Pictures

`npm install retold-sharp`:

```javascript
const libSharp = require('retold-sharp');

// Makes a picture at most 320 pixels wide, turned the right way up. Answers with a Promise.
const makeThumbnail = (pSource, pTarget) => libSharp(pSource).rotate().resize({ width: 320, withoutEnlargement: true }).jpeg({ quality: 80 }).toFile(pTarget);

makeThumbnail(process.argv[2], process.argv[3]).then((pInformation) => console.log(pInformation.width, pInformation.height, pInformation.format));
```

`retold-sharp` is the library `sharp`, in a version that all modules share. Do not install `sharp` next to it. Run many or large pictures as [repeatable work](repeatable-work.md), not inside a request.

## Conversion as endpoints

`npm install orator-conversion`. It has endpoints for JPG to PNG, PNG to JPG, and a page of a PDF to a picture. You can add your own:

```javascript
_Fable.serviceManager.addServiceType('OratorFileTranslation', libOratorConversion);
_Fable.serviceManager.instantiateServiceProvider('OratorFileTranslation');

_Fable.OratorFileTranslation.addConverter('text/upper-case',
	(pInput, pRequest, fCallback) => fCallback(null, Buffer.from(pInput.toString('utf8').toUpperCase()), 'text/plain'));

_Fable.Orator.startService(() => _Fable.OratorFileTranslation.connectRoutes());
```

Send the file as the body: `curl -X POST --data-binary @a.png http://localhost:8080/conversion/1.0/image/png-to-jpg -o a.jpg`. The converter above answers at `/conversion/1.0/text/upper-case`. The PDF endpoints need the program `pdftoppm` on the server.

These endpoints do not start with `/1.0/`, so the guard of the example app does not cover them. Set `RoutePrefix: '/1.0/conversion'` in the options, and test without a session that they refuse.

## Mistakes LLMs make

| Wrong | Right |
|---|---|
| `fs.createReadStream(...).pipe(pResponse)` | `orator-file-service` |
| `path.join(folder, pRequest.params.name)` | Read the record by its ID, and take the path from there |
| Base64 in a JSON column | A file, and its path or key in the record |
| `multer`, `express.static` | The modules above |
| An `<img>` with the full picture in a list | A small one, made once with `retold-sharp` |

## More

- [`orator-file-service`](https://github.com/fable-retold/orator-file-service), [`parime`](https://github.com/fable-retold/parime), [`orator-conversion`](https://github.com/fable-retold/orator-conversion), [`retold-sharp`](https://github.com/fable-retold/retold-sharp), [`pict-section-upload`](https://github.com/fable-retold/pict-section-upload), [`pict-section-fileview`](https://github.com/fable-retold/pict-section-fileview): the README of each
