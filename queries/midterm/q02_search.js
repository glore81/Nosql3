// Q2 (operation 2). Which available English or Russian books match a title or author?
printjson(db.books.find({
  $and:[{language:{$in:["en","ru"]}},{stock:{$gt:0}},
    {$or:[{title:/River/i},{"authors.name":/Lake/i}]}],
  $nor:[{genres:"horror"},{genres:"adult"}],
  title:{$not:/abridged/i},price:{$lte:7000}
},{_id:0,title:1, language: 1,price:1}).sort({price:1,title:1}).limit(20).toArray())
