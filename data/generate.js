const fs = require("fs")
const id = n => ({ $oid: String(n).padStart(24,"0") })
const date = day => ({ $date: new Date(Date.UTC(2026,0,1+day)).toISOString() })
const money = n => ({ $numberDecimal: n.toFixed(2) })
let seed = 42
function random(n) {
  seed = seed * 16807 % 2147483647
  return Math.floor(seed / 2147483647 * n)
}
const first = "Amina Mira Dana Aida Nina Ali Omar Ivan Max Leo Sara Lana Kai Alan Elena".split(" ")
const last = "Lake Stone Bell Park Wood Reed Page Hill Fox West Green Field".split(" ")
const name = i => first[i%15]+" "+last[Math.floor(i/15)]
const authors = [], books = [], customers = [], orders = [], reviews = []
for(let i=0;i<20;i++){
  authors.push({_id:id(100+i),name:name(i),updatedAt:date(0)})
}
authors[0].name = "Terry Pratchett"
authors[1].name = "Neil Gaiman"
for(let i=0;i<60;i++){
  const author = authors[i%20]
  const title = ["Silent","Blue","Lost","Hidden","Winter","Golden"][Math.floor(i/10)]+" "+
    "River City Road Garden Star Island Bridge Moon Valley Forest".split(" ")[i%10]
  let isbn = String(978000000000+i)
  let sum = 0
  for(let j=0;j<12;j++) sum += Number(isbn[j])*(j%2 ? 3 : 1)
  isbn += (10-sum%10)%10
  books.push({_id:id(200+i),isbn,title:i===0?"Good Omens":title,
    authors:[{_id:author._id,name:author.name}],genres:[["fantasy","mystery","fiction"][i%3]],
    language:"en",publishedYear:2000+random(26),price:money(2500+random(60)*100),
    stock:10+random(80),ratingAvg:{$numberDouble:"0.0"},ratingCount:0,recentReviews:[],updatedAt:date(0)})
}
books[0].authors.push({_id:authors[1]._id,name:authors[1].name})
for(let i=0;i<120;i++){
  const city = ["Astana","Almaty","Karaganda"][i%3]
  const postalCode = ["010000","050000","100000"][i%3]
  customers.push({_id:id(1000+i),fullName:name(i+30),email:"reader"+i+"@example.com",
    registeredAt:date(random(80)),addresses:i%10===0?[]:[
      {label:"Home",city,street:"Abay "+(i+1),postalCode}]})
}
function pickBook(){
  return books[random(100)<50 ? random(2) : 2+random(58)]
}
for(let i=0;i<240;i++){
  const book = pickBook()
  const quantity = 1+random(3)
  const items = [{bookId:book._id,title:book.title,price:book.price,quantity}]
  orders.push({_id:id(2000+i),orderNumber:"ORD-"+(1000+i),customerId:customers[i<120?i:random(120)]._id,
    items,total:money(Number(book.price.$numberDecimal)*quantity),
    status:i===239?"pending":["delivered","delivered","shipped","cancelled"][random(4)],createdAt:date(90+i)})
}
const ratingsPool = [1, 2, 2, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 5]
for(let i=0;i<180;i++){
  const b = pickBook()
  const c = customers[random(120)]
  const rating = ratingsPool[random(ratingsPool.length)]
  const text = ["Hard to follow.","Slow opening.","An enjoyable read.","Strong ending.","Loved the characters."][rating-1]
  const review = {_id:id(3000+i),bookId:b._id,customerId:c._id,rating,text,createdAt:date(100+i)}
  reviews.push(review)
  b.recentReviews.unshift({reviewId:review._id,customerName:c.fullName,rating,text,createdAt:review.createdAt})
  b.recentReviews = b.recentReviews.slice(0,5)
  b.updatedAt = review.createdAt
}
for(const b of books){
  const rows = reviews.filter(r=>r.bookId===b._id)
  b.ratingCount = rows.length
  if(rows.length) b.ratingAvg = {$numberDouble:(rows.reduce((s,r)=>s+r.rating,0)/rows.length).toFixed(2)}
}
for(const [key,rows] of Object.entries({authors,books,customers,orders,reviews})){
  fs.writeFileSync("data/"+key+".json",JSON.stringify(rows,null,2))
  console.log(key,rows.length)
}
