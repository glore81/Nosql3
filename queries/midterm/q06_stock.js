// Q6 (operation 6). How do staff receive one more copy?
printjson(db.books.updateOne({title:"Good Omens"},{$inc:{stock:1},$currentDate:{updatedAt:true}}))
