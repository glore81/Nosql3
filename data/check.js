for(const [from,field,to] of [
  ["books","authors._id","authors"],["books","recentReviews.reviewId","reviews"],
  ["orders","customerId","customers"],["orders","items.bookId","books"],
  ["reviews","bookId","books"],["reviews","customerId","customers"]
]){
  const steps = []
  if(field.includes(".")) steps.push({$unwind:"$"+field.split(".")[0]})
  steps.push({$lookup:{from:to,localField:field,foreignField:"_id",as:"found"}})
  steps.push({$match:{found:{$size:0}}})
  const errors = db.getCollection(from).aggregate(steps).toArray()
  print(from+"."+field+" missing: "+errors.length)
  if(errors.length !== 0) throw new Error(from+"."+field+" has "+errors.length+" missing references")
}
