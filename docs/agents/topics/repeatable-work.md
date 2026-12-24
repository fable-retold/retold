# Work that repeats or takes long

Read this before you write a script that runs every night, an import, or anything that takes longer than a request should. Part of [Building applications with Retold](../../../AGENTS.md).

`ultravisor` runs such work. You describe an operation as steps, and it runs them on request or on a schedule. **Each run leaves a record,** called a manifest: when it ran, what each step did, and what failed. Do not write a loop with `setInterval`, a queue or a job table of your own.

## Start it

`npm install ultravisor`, and a file `.ultravisor.json` in the folder where it runs:

```json
{
	"UltravisorAPIServerPort": 8091,
	"UltravisorFileStorePath": "./files",
	"UltravisorStagingRoot": "./staging"
}
```

```bash
npx ultravisor start
```

`http://localhost:8091` has pages to draw operations, run them and read what happened. **It has no sign-in until you set one up.** Do not let anyone but your own server and your team reach it.

## Add an operation and run it

An operation is a `Graph` of `Nodes` and `Connections`. Do not write one from nothing. The folder `node_modules/ultravisor/operation-library/` has more than twenty, for files, CSV, requests to a server and more. Take the nearest and change it.

```bash
curl -X POST -H 'Content-Type: application/json' -d @node_modules/ultravisor/operation-library/simple-echo.json http://localhost:8091/Operation
```

The answer has the `Hash` of the operation, for example `OPR-0001`. With it you run the operation, look at the runs, and set a time:

```bash
curl http://localhost:8091/Operation/OPR-0001/Execute
curl http://localhost:8091/Manifest
curl -X POST -H 'Content-Type: application/json' -d '{"Hash":"OPR-0001","ScheduleType":"cron","Parameters":"0 2 * * *"}' http://localhost:8091/Schedule/Operation
curl http://localhost:8091/Schedule/Start
```

`0 2 * * *` is every night at two. Each run has a folder in `staging/` with its files, its log and its manifest.

## Run it from your app

`npm install fable-ultravisor-client`. The server of the app starts the operation:

```javascript
const libFable = require('fable');
const libUltravisorClient = require('fable-ultravisor-client');

const _Fable = new libFable({ Product: 'Flow-Example', LogStreams: [{ level: 'warn' }] });
_Fable.serviceManager.addServiceType('UltravisorClient', libUltravisorClient);
_Fable.serviceManager.instantiateServiceProvider('UltravisorClient', { UltravisorURL: process.env.ULTRAVISOR_URL });

_Fable.UltravisorClient.triggerOperation(process.argv[2], { Message: 'Hello from the bookstore' },
	(pError, pResult) => console.log(pError || pResult));
```

```bash
ULTRAVISOR_URL=http://localhost:8091 node run-operation.js OPR-0001
```

The second parameter of `triggerOperation` goes into the state of the operation, and its steps can read it. The result has `Success`, `Status`, `RunHash`, `Errors`, and the output of every step. Keep the `RunHash` in your record: `GET /Manifest/<RunHash>` shows this run again.

The call waits until the operation is done. A user should not wait with it: answer the request first, and let the page ask later. `pict-provider-progress` shows how far a job is.

## Mistakes LLMs make

| Wrong | Right |
|---|---|
| `setInterval` or `node-cron` in the server | A schedule |
| A long import inside a request | An operation |
| One script that does ten things, with `console.log` | Ten steps, each with its result in the manifest |
| A table `JobHistory` | `GET /Manifest` |
| Doing it all again after a mistake in step nine | Read the manifest, and run again from what is there |

## More

- [`ultravisor`](https://www.npmjs.com/package/ultravisor): `docs/features/scheduling.md` and `configuration.md` fit. Some other pages still describe an older format with `Tasks`. Trust the operation library.
- [`fable-ultravisor-client`](https://github.com/fable-retold/fable-ultravisor-client): the README
- [`meadow-integration`](https://github.com/fable-retold/meadow-integration): importing data into tables
