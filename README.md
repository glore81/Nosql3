# Online Bookstore · Midterm

**Course:** Advanced Databases (NoSQL) 

**Group:** SE-2527

**Team:** Aldiyar Temkeshev, Daniyar Baikanov, Mansur Nursultanov  

**Topic:** Topic 1 — Online Bookstore

This repository implements a working MongoDB database for an online bookstore based on the revised data model from Assignment 3, including strict `$jsonSchema` validation, deterministic synthetic data generation and import, referential integrity checks, 11 workload and maintenance queries, and a Node.js driver script.

## Prerequisites

Target tools (run in Windows PowerShell from the repository root):

* **MongoDB Community Server:** 8.0 (running locally)
* **MongoDB Database Tools:** 100.10+ (`mongoimport`)
* **MongoDB Shell (`mongosh`):** 2.5+
* **Node.js:** 22 LTS (with `npm` 10)
* **MongoDB Node.js driver:** 6.13.0 (installed in `app/`)

## Repository Structure

```text
Nosql3-main/
├── README.md                  # Rebuild and run instructions
├── .env.example               # Placeholder connection string
├── .gitignore                 # Excludes .env and node_modules/
├── docs/
│   ├── a3/                    # Original ERD and CRD from Assignment 3
│   └── midterm/               # Final CRD, UML diagrams, report PDF, slides
├── data/
│   ├── generate.js            # Deterministic synthetic data generator (seed = 42, skewed demand & ratings)
│   ├── load.js                # insertMany loader for customers, orders, reviews
│   ├── check.js               # $lookup referential integrity checker
│   ├── *.json                 # Generated Extended JSON datasets
│   └── samples/               # Sample documents from Assignment 3
├── schema/
│   ├── create_collections.js  # Collections, strict $jsonSchema validators, indexes
│   └── reject.js              # Validation test (expects error code 121)
├── queries/
│   └── midterm/               # q01_book.js … q11_rename.js
└── app/
    ├── main.js                # Node.js driver demo (one read, one write)
    └── package.json           # Dependencies (mongodb 6.13.0)
```

## Rebuild and Run (from an empty database)

Run all commands in PowerShell from the repository root (`Nosql3-main`). Loading data twice into the same database causes duplicate key errors. Keep `.env` private and never commit it.

```powershell
# 1. Configure environment and install Node.js driver
Copy-Item .env.example .env
npm.cmd install --prefix app

# 2. Create collections, strict/error $jsonSchema validators, and indexes
mongosh bookstore --file schema/create_collections.js

# 3. Generate deterministic Extended JSON datasets
node data/generate.js

# 4. Import data (mongoimport for authors & books; insertMany for customers, orders & reviews)
mongoimport --db bookstore --collection authors --file data/authors.json --jsonArray --stopOnError
mongoimport --db bookstore --collection books --file data/books.json --jsonArray --stopOnError
mongosh bookstore --file data/load.js

# 5. Verify referential integrity (6 checks, all must report missing: 0)
mongosh bookstore --file data/check.js

# 6. Test schema validator rejection (expects error code 121 for invalid rating 6)
mongosh bookstore --file schema/reject.js

# 7. Run all midterm queries in order
Get-ChildItem queries/midterm/*.js | Sort-Object Name | ForEach-Object {
  Write-Output $_.Name
  mongosh bookstore --file $_.FullName
  if ($LASTEXITCODE) { throw $_.Name }
}

# 8. Run the Node.js application driver script (read + write)
node --env-file=.env app/main.js

# 9. Re-verify referential integrity after write operations
mongosh bookstore --file data/check.js
```

To run a single query (for example, to take a screenshot):

```powershell
mongosh bookstore --file queries/midterm/q05_history.js
```

To drop the database and rebuild cleanly for another demonstration:

```powershell
mongosh bookstore --eval "db.dropDatabase()"
```

Then repeat steps 2–9 above.

## Expected Results & Notes

* **Seed counts:** 20 `authors`, 60 `books`, 120 `customers`, 240 `orders`, 180 `reviews`.
* **Data distribution:** `data/generate.js` uses a fixed seed (`42`), concentrates ~50% of orders and reviews on two popular books (*Good Omens* and *Silent City*), spreads order dates from April to November 2026, and weights review ratings toward higher scores (`ratingsPool`).
* **Integrity checks (`data/check.js`):** checks 6 references (`books.authors._id`, `books.recentReviews.reviewId`, `orders.customerId`, `orders.items.bookId`, `reviews.bookId`, `reviews.customerId`); each prints `missing: 0` or throws an error if an orphan is found.
* **Validation test (`schema/reject.js`):** attempts to insert a review with `rating: 6` (outside the allowed `1–5` range) and expects error code `121`.
* **Mutating scripts:** `q04_order.js`, `q06_stock.js`, `q08_ship.js`, `q09_reviews.js`, `q11_rename.js`, and `app/main.js` modify data. `q08_ship.js` transitions `ORD-1239` from `pending` to `shipped` only once.
* **Extended Reference consistency:** `q11_rename.js` updates an author name in `authors` and propagates the change to `books.authors.$.name`. In production, multi-collection checkout (`q04_order.js`) and propagation writes should run inside a replica-set transaction.
* **Database name:** no script drops data automatically. If you change the database name from `bookstore`, update it in both the commands above and `.env`.
