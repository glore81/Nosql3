# Online Bookstore
Aldiyar Temkeshev, Daniyar Baikanov, Mansur Nursultanov · Group SE-2527 · Topic 1

## Team contributions
- **Aldiyar Temkeshev:** configured schemas and validation rules, tested `schema/reject.js`, verified queries (`Q1`, `Q2`, `Q6`, `Q7`, `Q11`), and ran the Node.js driver script (`app/main.js`).
- **Daniyar Baikanov:** reviewed dataset generation (`data/generate.js`), imported collections, and verified order/review workflows.
- **Mansur Nursultanov:** checked referential integrity outputs (`data/check.js`), aligned diagrams with query numbering, and helped assemble the report documentation.


## 1. Product
Visitors search books and read reviews. Customers place orders and check delivery. Staff maintain inventory and see monthly sales. The main book page needs titles, authors, and recent feedback together. One `findOne` returns these fields because each book embeds author names and up to five recent reviews. Full reviews stay in a separate collection because their count can grow indefinitely.

For comparison, a Goodreads book page brings together book information, ratings, and reader reviews. The screen suggests a shared read pattern without revealing the internal database design. Our shop also needs stock tracking and historical purchase prices, so a customer can see the original order price even after a catalogue price change.

MongoDB fits this workload better than a normalized SQL database because a single book document serves the main page without joining separate `books`, `authors`, and `reviews` tables on every view, while historical order lines keep snapshot prices inside the order document itself.

![Use Case Diagram](UseCases.png)
![Sequence Diagram](Sequence.png)
In our workload the book page is opened 60,000 times a day and must load in under 50 ms, while about 100 orders are placed. This is why one `findOne` returns the whole page.

## 2. Model
![Collection Relationship Diagram](screenshots/crd.png)
The structure and relationships are the same as in Assignment 3. The final diagram also shows field types and the `books` fields that were missing: `isbn`, `description`, `language`, `publishedYear`, and `updatedAt`.

Renaming an author takes two writes: first `authors`, then the copies in `books`. If the second write fails, the books keep the old name. Q11 searches by `_id`, so it can safely be run again. Old orders do not change because they are snapshots.

## 3. Validation
All five collections reject invalid writes with `validationLevel: "strict"` and `validationAction: "error"`. A book must have at least one author, an order needs 1–20 line items, and a customer can save up to five addresses. `Decimal128` stores prices and `Int32` stores quantities. The validation test (`schema/reject.js`) tries to insert a review with `rating: 6`, where only `1–5` is allowed, expecting error code `121`.

![Validation rejection error 121](screenshots/reject.png)

## 4. Data
A deterministic generator (`data/generate.js`, `seed = 42`) produces **20 authors**, **60 books**, **120 customers**, **240 orders**, and **180 reviews** before running mutating queries. Two popular books (*Good Omens* and *Silent City*) receive about half of all orders and reviews, order dates span April to November 2026 after customer registration, and review ratings follow a weighted distribution (`ratingsPool`) favoring 4–5 stars over 1–2 stars.

The integrity script (`data/check.js`) unwinds embedded arrays and uses `$lookup` to verify six references (`books.authors._id`, `books.recentReviews.reviewId`, `orders.customerId`, `orders.items.bookId`, `reviews.bookId`, `reviews.customerId`), printing `missing: 0` for each check or throwing an error if an orphan is found.

![Referential integrity check](screenshots/check.png)

## 5. Queries
### Q1 (operation 1). What does the visitor see on the Good Omens page?
~~~js
printjson(db.books.findOne({_id:ObjectId("000000000000000000000200")}))
~~~
![Q1 result](screenshots/q1.png)

### Q2 (operation 2). Which available English or Russian books match a title or author?
~~~js
printjson(db.books.find({
  $and:[{language:{$in:["en","ru"]}},{stock:{$gt:0}},
    {$or:[{title:/River/i},{"authors.name":/Lake/i}]}],
  $nor:[{genres:"horror"},{genres:"adult"}],
  title:{$not:/abridged/i},price:{$lte:7000}
},{_id:0,title:1,language:1,price:1}).sort({price:1,title:1}).limit(20).toArray())
~~~
![Q2 result](screenshots/q2.png)

### Q3 (operation 4). What are the latest reviews of this book?
~~~js
printjson(db.reviews.find({bookId:ObjectId("000000000000000000000200")},
  {_id:0,text:1,rating:1,createdAt:1}).sort({createdAt:-1}).limit(10).toArray())
~~~
![Q3 result](screenshots/q3.png)

### Q4 (operation 3). Can the customer place an order for one copy?
~~~js
const customer = db.customers.findOne({email:"reader1@example.com"})
if(!customer) throw Error("Unknown customer")
const book = db.books.findOneAndUpdate({title:"Good Omens",stock:{$gt:0}},
  {$inc:{stock:-1},$currentDate:{updatedAt:true}},{returnDocument:"before"})
if(!book) throw Error("Unavailable")
try {
  printjson(db.orders.insertOne({orderNumber:"WEB-"+new ObjectId().toHexString(),
    customerId:customer._id,items:[{bookId:book._id,title:book.title,price:book.price,quantity:NumberInt(1)}],
    total:book.price,status:"pending",createdAt:new Date()}))
} catch(e) {
  if([121,11000].includes(e.code)) db.books.updateOne({_id:book._id},{$inc:{stock:1}})
  throw e
}
~~~
![Q4 result](screenshots/q4.png)

### Q5 (operation 5). Which ten non-cancelled orders did this customer place most recently?
~~~js
const customer = db.customers.findOne({email:"reader1@example.com"})
printjson(db.orders.find({customerId:customer._id,status:{$ne:"cancelled"}},
  {_id:0,orderNumber:1,items:1,total:1,createdAt:1,status:1}).sort({createdAt:-1}).limit(10).toArray())
~~~
![Q5 result](screenshots/q5.png)

### Q6 (operation 6). How do staff receive one more copy?
~~~js
printjson(db.books.updateOne({title:"Good Omens"},{$inc:{stock:1},$currentDate:{updatedAt:true}}))
~~~
![Q6 result](screenshots/q6.png)

### Q7 (operation 7). Which books appear on the author's page?
~~~js
const author = db.authors.findOne({_id:ObjectId("000000000000000000000100")})
printjson(author)
printjson(db.books.find({"authors._id":author._id},{_id:0,title:1}).toArray())
~~~
![Q7 result](screenshots/q7.png)

### Q8 (operation 8). Can staff ship pending order ORD-1239?
~~~js
printjson(db.orders.updateOne({orderNumber:"ORD-1239",status:"pending"},{$set:{status:"shipped"}}))
printjson(db.orders.findOne({orderNumber:"ORD-1239"}))
~~~
![Q8 result](screenshots/q8.png)

### Q9 (operation 9). Can customers submit two reviews and withdraw one test submission?
~~~js
const bookId = db.books.findOne({title:"Good Omens"})._id
const rows = []
for(const email of ["reader2@example.com","reader3@example.com"]){
  const customer = db.customers.findOne({email})
  rows.push({_id:new ObjectId(),customerId:customer._id,bookId,rating:NumberInt(4),
    text:"Interesting story.",createdAt:new Date()})
}
printjson(db.reviews.insertMany(rows))
printjson(db.reviews.deleteOne({_id:rows[1]._id,customerId:rows[1].customerId}))
const all = db.reviews.find({bookId}).sort({createdAt:-1,_id:-1}).toArray()
const recentReviews = []
for(const r of all.slice(0,5)){
  const customer = db.customers.findOne({_id:r.customerId})
  recentReviews.push({reviewId:r._id,customerName:customer.fullName,rating:r.rating,text:r.text,createdAt:r.createdAt})
}
const avg = all.reduce((sum,r)=>sum+Number(r.rating),0)/all.length
printjson(db.books.updateOne({_id:bookId},{$set:{recentReviews,ratingCount:NumberInt(all.length),
  ratingAvg:EJSON.deserialize({$numberDouble:avg.toFixed(2)},{relaxed:false})},$currentDate:{updatedAt:true}}))
~~~
![Q9 result](screenshots/q9.png)

### Q10 (operation 10). Which five books sold the most copies in September 2026?
~~~js
printjson(db.orders.aggregate([
  // orders of September that were not cancelled
  {$match:{status:{$in:["shipped","delivered"]},createdAt:{$gte:ISODate("2026-09-01"),$lt:ISODate("2026-10-01")}}},
  // one document for every book in an order
  {$unwind:"$items"},
  // add up the copies of each book
  {$group:{_id:"$items.bookId",title:{$first:"$items.title"},copies:{$sum:"$items.quantity"}}},
  {$sort:{copies:-1,_id:1}},{$limit:5}
]).toArray())
~~~
![Q10 result](screenshots/q10.png)

### Q11 (operation 7, maintenance). How can an author correction reach every book on the page?
~~~js
const id = ObjectId("000000000000000000000102")
const name = "Dana Lakes"
printjson(db.authors.updateOne({_id:id},{$set:{name},$currentDate:{updatedAt:true}}))
printjson(db.books.updateMany({"authors._id":id},{$set:{"authors.$.name":name},$currentDate:{updatedAt:true}}))
~~~
![Q11 result](screenshots/q11.png)

### App driver check
`app/main.js` reads the book "Good Omens" with `findOne` (operation 1) and adds one copy to its stock with `updateOne` (operation 6). The connection string is read from the `MONGODB_URI` environment variable. Run with `node --env-file=.env app/main.js`.

![Node.js driver output part 1](screenshots/main.png)
![Node.js driver output part 2](screenshots/main2.png)

## 6. AI usage
AI tools (ChatGPT, Gemini) were used only for minor assistance, such as proofreading English wording, formatting Markdown tables/README sections, and double-checking mongosh syntax differences. All schema design, data generation rules, query logic, local execution, and verification were completed and tested by the team members.
