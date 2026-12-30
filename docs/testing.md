# Testing

Retold modules use [Mocha](https://mochajs.org/) in TDD style with [Chai](https://www.chaijs.com/) assertions. Each module has its own test suite that runs independently.

## Running Module Tests

From any module directory:

```bash
npm test                  # Run the test suite
npm run coverage          # Run with code coverage (if available)
```

Most modules only need Node.js. The data access modules below also need database servers.

## Database Tests (Meadow)

`npm test` in `modules/meadow/meadow/` runs the tests of every provider, but it does not start their databases. A provider whose database is not running fails, usually with `ECONNREFUSED` or a timeout. That is a missing server, not a broken module.

Docker scripts in `modules/meadow/meadow/scripts/` manage a disposable container for each database. They use non-standard ports, so they won't conflict with local database servers.

### Prerequisites

- [Docker](https://www.docker.com/) installed and running. All images are available for Intel and for Apple Silicon.
- About 9 GB of disk space for all seven images (2.6 GB to download), and about 5 GB of memory for Docker if all of them run at once.
- The optional package `rocksdb`, for the RocksDB tests only. RocksDB runs inside of Node.js and needs no container. In `modules/meadow/meadow/`:

```bash
npm install --no-save rocksdb
```

### Quick Start

From `modules/meadow/meadow/`:

```bash
# Start all seven databases and run the full suite
npm run test-all-providers

# Stop and remove all of them
npm run docker-cleanup
```

The first run downloads the images. The SQL Server script accepts Microsoft's license for you (`ACCEPT_EULA=Y`).

To work on one provider, start only its database and run only its tests:

```bash
npm run test-mysql
npm run test-mssql
npm run test-postgresql
npm run test-oracle
npm run test-mongodb
npm run test-solr
npm run test-dgraph
```

The containers keep running until you stop them, so the next `npm test` can use them again.

### Databases and Ports

| Database | Container Name | Image | Host Port | Standard Port |
|----------|----------------|-------|-----------|---------------|
| MySQL 8.0 | `meadow-mysql-test` | `mysql:8.0` | **33306** | 3306 |
| SQL Server (Azure SQL Edge) | `meadow-mssql-test` | `mcr.microsoft.com/azure-sql-edge:latest` | **31433** | 1433 |
| PostgreSQL 16 | `meadow-postgresql-test` | `postgres:16` | **35432** | 5432 |
| Oracle Database Free 23ai | `meadow-oracle-test` | `gvenzl/oracle-free:23-slim` | **21521** | 1521 |
| MongoDB 7 | `meadow-mongodb-test` | `mongo:7` | **37017** | 27017 |
| Solr 9 | `meadow-solr-test` | `solr:9` | **38983** | 8983 |
| DGraph | `meadow-dgraph-test` | `dgraph/standalone:latest` | **38080**, **39080** | 8080 (HTTP), 9080 (gRPC) |

### Managing Containers

Every database has the same three commands. This is MySQL; the others are called `mssql`, `postgresql`, `oracle`, `mongodb`, `solr` and `dgraph`:

```bash
npm run docker-mysql-start     # Start the container and prepare it for the tests
npm run docker-mysql-stop      # Stop and remove the container
npm run docker-mysql-status    # Check if the container is running
```

Or call the scripts directly:

```bash
./scripts/mysql-test-db.sh start
./scripts/meadow-test-cleanup.sh
```

### What the Scripts Do

1. Start the container. Docker downloads the image the first time.
2. Wait until the database accepts connections.
3. Prepare what the tests expect:
   - **MySQL, SQL Server, PostgreSQL, Oracle:** the `bookstore` schema (Book, Author, BookAuthorJoin, BookPrice, Review) with 20 books and 21 authors, from `bookstore-seed.js`
   - **Solr:** the core `meadow_test` and its fields
   - **DGraph:** the types and predicates of the test table
   - **MongoDB:** nothing, it needs no schema

If the container is already running, `start` leaves it as it is. The tests create their own test table and fill it when they start, so they can run any number of times against the same container.

### Connection Details

The host is `127.0.0.1`, the ports are in the table above.

| Database | User | Password | Database |
|----------|------|----------|----------|
| MySQL | `root` | `123456789` | `bookstore` |
| SQL Server | `sa` | `1234567890abc.` | `bookstore` |
| PostgreSQL | `postgres` | `testpassword` | `bookstore` |
| Oracle | `bookstore` | `Retold1234567890!` | service `FREEPDB1` |
| MongoDB | none | none | `meadow_test` |
| Solr | none | none | core `meadow_test` |
| DGraph | none | none | none |

### Connection Modules

The connection modules (`meadow-connection-mysql` and the others) have tests and containers of their own. From the directory of the module:

```bash
npm run test-docker            # Start its database and run its tests
```

MySQL, SQL Server, PostgreSQL and Oracle are stopped again afterwards. MongoDB, Solr and DGraph keep running until you stop them, for example with `npm run docker-mongodb-stop`. They use other ports than the containers above, except for Oracle: only one of the two Oracle containers can run at a time.

### Cleanup

When you're done testing, remove the containers:

```bash
cd modules/meadow/meadow
npm run docker-cleanup
```

The data in the containers is only for the tests and is gone after that.
