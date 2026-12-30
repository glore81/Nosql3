printjson(db.orders.aggregate([
  {$match:{status:{$in:["shipped","delivered"]},createdAt:{$gte:ISODate("2026-09-01"),$lt:ISODate("2026-10-01")}}},
  {$unwind:"$items"},
  {$group:{_id:"$items.bookId",title:{$first:"$items.title"},copies:{$sum:"$items.quantity"}}},
  {$sort:{copies:-1,_id:1}},{$limit:5}
]).toArray())
