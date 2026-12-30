// Q5 (operation 5). Which ten non-cancelled orders did this customer place most recently?
const customer = db.customers.findOne({email:"reader1@example.com"})
printjson(db.orders.find({customerId:customer._id,status:{$ne:"cancelled"}},
  {_id:0,orderNumber:1,items:1,total:1,createdAt:1,status:1}).sort({createdAt:-1}).limit(10).toArray())
