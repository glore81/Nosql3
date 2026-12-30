// Q7 (operation 7). Which books appear on the author's page?
const author = db.authors.findOne({_id:ObjectId("000000000000000000000100")})
printjson(author)
printjson(db.books.find({"authors._id":author._id},{_id:0,title:1}).toArray())
