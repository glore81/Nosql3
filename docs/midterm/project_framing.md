# Project framing: online bookstore

## Why MongoDB fits our workload

The most important operation is opening a book page. We expect about 60,000 book
views per day and only about 50 new reviews per day. This means about 1,200 page
views for every new review, so we prepare the data for reading.

A book page shows the title, price, stock, author names, rating and five latest reviews.

| | Relational design | Our MongoDB design |
|---|---|---|
| Tables or collections read | `books`, `book_authors`, `authors`, `reviews`, `customers` | `books` |
| Author names | JOIN through `book_authors` | copied into `books.authors` |
| Rating | AVG and COUNT over reviews | saved in `ratingAvg` and `ratingCount` |
| Latest reviews | JOIN, sort, take five | saved in `books.recentReviews` |
| Queries for one page | JOINs or several queries | one `findOne` by `_id` |

**Embedding `authors`.** A book has at most five authors, and we need their names on
every page. We keep the author ID and copy only the name. The biography stays in
`authors`, because the book page does not show it.

**Embedding `recentReviews`.** A popular book can have thousands of reviews, but the
page needs only five. The full history stays in `reviews`. The array never has more
than five items, so the book document stays small.

**What we pay for it.**

- If an author is renamed, we must update the name in all their books.
- A new review changes two collections: `reviews` and `books`.
- MongoDB does not check foreign keys, so the application must check IDs.

These writes are rare, so the price is acceptable. A relational database could also
serve this load with indexes and a cache. We choose documents because the page
matches one document and does not need that extra work.

## Existing bookstores

| Shown on the book page | Goodreads | Amazon Books | Our store |
|---|---|---|---|
| Title and authors | yes | yes | `title`, `authors` |
| Average rating and count | yes | yes | `ratingAvg`, `ratingCount` |
| Some reviews on the page | yes | yes | `recentReviews`, five newest |
| Price and stock | not its own, it links to shops | yes | `price`, `stock` |
| Main purpose | reviews and reading lists | selling | selling |

**Goodreads** is made for readers. Its page is about ratings, reviews and genres.
Our rating block and review list follow the same idea, but we also need live price
and stock.

**Amazon** is closer to our store, because the page also sells the book. Its rating
is [not a simple average](https://aboutamazon.com/news/retail/amazon-customer-reviews-star-ratings):
Amazon uses a model that gives more weight to some reviews, for example verified
purchases. We use a simple average, because it is easy to calculate and explain.

**What we learned.** Both sites show a summary and only a few reviews first, and the
full list opens separately. Our model does the same: a summary in `books` and the full
history in `reviews`. We do not know how these companies store their data. We compare
only what the user sees.
