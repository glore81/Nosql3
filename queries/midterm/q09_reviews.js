// Q9 (operation 9). Can customers submit two reviews and withdraw one test submission?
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
