# Sakila → SQLite Analytics ETL

## 1. Prerequisites

- Node.js ≥ 18
- MySQL with **sakila** database
- SQLite3 (optional, for inspection)

Install deps:

```bash
npm install
```

## 2. Configuration

### 2.1 MySQL (src/datasource-mysql.ts)

```typescript
export const mysqlSource = new DataSource({
  type: "mysql",
  host: "localhost",
  port: 3306,
  username: "YOUR_USER",
  password: "YOUR_PASSWORD",
  database: "sakila",
});
```

### 2.2 SQLite (src/datasource-sqlite.ts)

```typescript
export const sqliteAnalytics = new DataSource({
  type: "sqlite",
  database: "analytics.db",
  // entities: [...]
});
```

## 3. CLI Commands

### 3.1 Init
```bash
npx ts-node src/cli.ts init
```
* Connects MySQL + SQLite
* Creates analytics tables and indexes (analytics.db)

### 3.2 Full load

```bash
npx ts-node src/cli.ts full-load
```

* Truncates all analytics tables
* Loads all data from Sakila into:
	* dim_*, fact_*, bridge_*, dim_date
	* Initializes sync_state with max last_update

### 3.3 Incremental
```bash
npx ts-node src/cli.ts incremental
```

* Reads sync_state
* Loads only new/changed rows from MySQL (using last_update / dates)
* Updates/inserts into dims and facts
* Advances sync_state timestamps

### 3.4 Validate

```bash
npx ts-node src/cli.ts validate
```
* Compares MySQL vs SQLite:
  * Total rentals/payments
  * Rentals per store
  * payment amounts per store
