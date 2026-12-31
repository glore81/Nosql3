// Q8 (operation 8). Can staff ship pending order ORD-1239?
printjson(db.orders.updateOne({orderNumber:"ORD-1239",status:"pending"},{$set:{status:"shipped"}}))
printjson(db.orders.findOne({orderNumber:"ORD-1239"}))
