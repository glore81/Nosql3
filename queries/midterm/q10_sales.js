// Q10 (operation 10). Which five books sold the most copies in September 2026?
printjson(db.orders.aggregate([
  // orders of September that were not cancelled
  {$match:{status:{$in:["shipped","delivered"]},createdAt:{$gte:ISODate("2026-09-01"),$lt:ISODate("2026-10-01")}}},
  // one document for every book in an order
  {$unwind:"$items"},
  // add up the copies of each book
  {$group:{_id:"$items.bookId",title:{$first:"$items.title"},copies:{$sum:"$items.quantity"}}},
  {$sort:{copies:-1,_id:1}},{$limit:5}
]).toArray())
