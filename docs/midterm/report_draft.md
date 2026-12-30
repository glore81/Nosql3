# Online Bookstore
Aldiyar Temkeshev, Daniyar Baikanov, Mansur Nursultanov · Group [fill in] · Topic [A3 number]

## 1. Product
Visitors search books and read reviews. Customers place orders and check delivery. Staff maintain inventory and see monthly sales. The main book page needs titles, authors and recent feedback together. One findOne returns these fields because each book embeds author names and up to five reviews. Full reviews stay separate because their count can grow indefinitely.

For comparison, a Goodreads book page brings together book information, ratings and reader reviews. The screen suggests a shared read pattern without revealing the internal database design. Our shop also needs stock and historical purchase prices. A customer can see the original order price after a catalogue price change.

Insert use_case.webp and sequence.webp. Check the main operation against A3.

## 2. Model
Insert the diagram from CRD.md. Compare it with the team's A3 diagram and record actual feedback and changes here. Updating an author requires two writes. If the second fails, copied names become stale. Rerun Q11 with the same ID and name and verify Q07 for the corrected ID. Historical order snapshots stay unchanged.

## 3. Validation
All five collections reject invalid writes with strict/error. A book must have an author, an order needs 1–20 lines and a customer can save up to five addresses. Decimal128 stores prices and Int32 stores quantities. The test tries rating 6 where only 1–5 is allowed. Insert the actual shell error from schema/reject.js.

## 4. Data
A fixed seed produces 20 authors, 60 books, 120 customers, 240 orders and 180 reviews before CRUD. Two books receive about half the selections. Customer registration precedes orders, which span April to November 2026. IDs link each line to its book. The reference script unwinds embedded arrays and uses lookup to find missing records. Record the actual six counts.

## 5. Queries
### Q1 (operation 1). What does the visitor see on the Good Omens page?
~~~js
printjson(db.books.findOne({_id:ObjectId("000000000000000000000200")}))
~~~
Result screenshot [insert after running]
### Q2 (operation 2). Which available English or Russian books match a title or author?
~~~js
printjson(db.books.find({
  $and:[{language:{$in:["en","ru"]}},{stock:{$gt:0}},
    {$or:[{title:/River/i},{"authors.name":/Lake/i}]}],
  $nor:[{genres:"horror"},{genres:"adult"}],
  title:{$not:/abridged/i},price:{$lte:7000}
},{_id:0,title:1,price:1}).sort({price:1,title:1}).limit(10).toArray())
~~~
Result screenshot [insert after running]
### Q3 (operation 3). What are the latest reviews of this book?
~~~js
printjson(db.reviews.find({bookId:ObjectId("000000000000000000000200")},
  {_id:0,text:1,rating:1,createdAt:1}).sort({createdAt:-1}).limit(10).toArray())
~~~
Result screenshot [insert after running]
### Q4 (operation 4). Can the customer place an order for one copy?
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
Result screenshot [insert after running]
### Q5 (operation 5). Which ten non-cancelled orders did this customer place most recently?
~~~js
const customer = db.customers.findOne({email:"reader1@example.com"})
printjson(db.orders.find({customerId:customer._id,status:{$ne:"cancelled"}},
  {_id:0,orderNumber:1,items:1,total:1,createdAt:1,status:1}).sort({createdAt:-1}).limit(10).toArray())
~~~
Result screenshot [insert after running]
### Q6 (operation 6). How do staff receive one more copy?
~~~js
printjson(db.books.updateOne({title:"Good Omens"},{$inc:{stock:1},$currentDate:{updatedAt:true}}))
~~~
Result screenshot [insert after running]
### Q7 (operation 7). Which books appear on the author's page?
~~~js
const author = db.authors.findOne({_id:ObjectId("000000000000000000000100")})
printjson(author)
printjson(db.books.find({"authors._id":author._id},{_id:0,title:1}).toArray())
~~~
Result screenshot [insert after running]
### Q8 (operation 8). Can staff ship pending order ORD-1239?
~~~js
printjson(db.orders.updateOne({orderNumber:"ORD-1239",status:"pending"},{$set:{status:"shipped"}}))
printjson(db.orders.findOne({orderNumber:"ORD-1239"}))
~~~
Result screenshot [insert after running]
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
Result screenshot [insert after running]
### Q10 (operation 10). Which five books sold the most copies in September 2026?
~~~js
printjson(db.orders.aggregate([
  {$match:{status:{$in:["shipped","delivered"]},createdAt:{$gte:ISODate("2026-09-01"),$lt:ISODate("2026-10-01")}}},
  {$unwind:"$items"},
  {$group:{_id:"$items.bookId",title:{$first:"$items.title"},copies:{$sum:"$items.quantity"}}},
  {$sort:{copies:-1,_id:1}},{$limit:5}
]).toArray())
~~~
Result screenshot [insert after running]
### Q11 (operation 7, maintenance). How can an author correction reach every book on the page?
~~~js
const id = ObjectId("000000000000000000000102")
const name = "Dana Lakes"
printjson(db.authors.updateOne({_id:id},{$set:{name},$currentDate:{updatedAt:true}}))
printjson(db.books.updateMany({"authors._id":id},{$set:{"authors.$.name":name},$currentDate:{updatedAt:true}}))
~~~
Result screenshot [insert after running]
## 6. AI usage
ChatGPT helped draft scripts, example data and explanations. Add the actual changes and tests performed by each student.
