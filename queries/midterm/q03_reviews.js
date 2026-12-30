// Q3 (operation 3). What are the latest reviews of this book?
printjson(db.reviews.find({bookId:ObjectId("000000000000000000000200")},
  {_id:0,text:1,rating:1,createdAt:1}).sort({createdAt:-1}).limit(10).toArray())
