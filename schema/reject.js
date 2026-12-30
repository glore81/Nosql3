try {
  db.reviews.insertOne({bookId:db.books.findOne()._id,customerId:db.customers.findOne()._id,
    rating:NumberInt(6),text:"Test",createdAt:new Date()})
  throw Error("Invalid rating accepted")
} catch(e) {
  if(e.code!==121) throw e
  print(e.code+" "+e.message)
}
