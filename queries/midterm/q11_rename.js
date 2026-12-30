// Q11 (operation 7, maintenance). How can an author correction reach every book on the page?
const id = ObjectId("000000000000000000000102")
const name = "Dana Lakes"
printjson(db.authors.updateOne({_id:id},{$set:{name},$currentDate:{updatedAt:true}}))
printjson(db.books.updateMany({"authors._id":id},{$set:{"authors.$.name":name},$currentDate:{updatedAt:true}}))
