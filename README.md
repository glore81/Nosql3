# Online Bookstore · Midterm

Use PowerShell in this directory. Target tools: MongoDB Community 8.0 running locally, Database Tools 100.10+, mongosh 2.5+, Node.js 22 LTS, npm 10, mongodb driver 6.13.0. Use an empty practice database. Loading twice causes duplicate keys. Keep .env private.

~~~powershell
Copy-Item .env.example .env
npm.cmd install --prefix app
mongosh bookstore --file schema/create_collections.js
node data/generate.js
mongoimport --db bookstore --collection authors --file data/authors.json --jsonArray --stopOnError
mongoimport --db bookstore --collection books --file data/books.json --jsonArray --stopOnError
mongosh bookstore --file data/load.js
mongosh bookstore --file data/check.js
mongosh bookstore --file schema/reject.js
Get-ChildItem queries/midterm/*.js | Sort-Object Name | ForEach-Object { Write-Output $_.Name; mongosh bookstore --file $_.FullName; if ($LASTEXITCODE) {throw $_.Name} }
node --env-file=.env app/main.js
mongosh bookstore --file data/check.js
~~~

Run one file for a screenshot with e.g. `mongosh bookstore --file queries/midterm/q05_history.js`. Capture writes on their first run. Q08 ships a specific order once. Q04, Q06, Q09 and the app change data. Rebuild in a fresh database for another demonstration. Change the DB in all commands and .env together. No script drops data.

Expected seed counts: 20 authors, 60 books, 120 customers, 240 orders, 180 reviews. Six reference checks should each print zero. The rejection test expects code 121. These are expectations, not recorded MongoDB results.

Lecture 1: document database choice. Lecture 2: collections and CRUD. Lecture 3: embedding, references and BSON. Lecture 4: local server and shell. Lecture 5: import, selectors and projection. The brief also requires validators, driver, UML and integrity checks.

Use the supplied A3 repository's docs/a3 and data/samples unchanged. Confirm workload numbering and feedback with the team. The supplied sequence uses one read for the main page. The book contains at most five review previews. Q04 reserves stock atomically for one book but does not guarantee atomicity across collections. For a failed or uncertain write reconcile orders and stock before retrying. Production checkout should use a replica-set transaction.
