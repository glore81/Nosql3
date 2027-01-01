// Q4 (operation 3). Can the customer place an order for one copy?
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
