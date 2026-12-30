printjson(db.orders.updateOne({orderNumber:"ORD-1239",status:"pending"},{$set:{status:"shipped"}}))
printjson(db.orders.findOne({orderNumber:"ORD-1239"}))
