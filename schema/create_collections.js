// Run with mongosh against the selected database. Never drops data.
{
 const oid={bsonType:"objectId"}, date={bsonType:"date"};
 const str=(maxLength=200)=>({bsonType:"string",minLength:1,maxLength,pattern:"\\S"});
 const num=(minimum=0,maximum=2147483647)=>({bsonType:"int",minimum,maximum});
 const money={bsonType:"decimal",minimum:0};
 const obj=(properties,optional=[])=>({bsonType:"object",properties,additionalProperties:false,
   required:Object.keys(properties).filter(k=>!optional.includes(k))});
 const arr=(items,minItems,maxItems)=>({bsonType:"array",items,minItems,maxItems});
 const rating=num(1,5);
 const models={
  reviews:obj({_id:oid,bookId:oid,customerId:oid,rating,text:str(2000),createdAt:date}),
  authors:obj({_id:oid,name:str(),bio:str(3000),country:str(),birthYear:num(1,new Date().getUTCFullYear()),updatedAt:date},["bio","country","birthYear"]),
  books:obj({_id:oid,isbn:{bsonType:"string",pattern:"^[0-9]{13}$"},title:str(300),
   authors:arr(obj({_id:oid,name:str()}),1,5),description:str(2000),genres:arr(str(),1,5),
   language:{enum:["en","ru","kk"]},publishedYear:num(1450,new Date().getUTCFullYear()+1),
   price:money,stock:num(),ratingAvg:{bsonType:"double",minimum:0,maximum:5},ratingCount:num(),
   recentReviews:arr(obj({reviewId:oid,customerName:str(),rating,text:str(160),createdAt:date}),0,5),updatedAt:date},["description"]),
  customers:obj({_id:oid,email:{bsonType:"string",pattern:"^[^ @]+@[^ @]+[.][^ @]+$"},fullName:str(),
   phone:{bsonType:"string",pattern:"^[+][0-9]{7,15}$"},registeredAt:date,
   addresses:arr(obj({label:str(40),city:str(100),street:str(),postalCode:{bsonType:"string",pattern:"^[0-9]{6}$"}}),0,5)},["phone"]),
  orders:obj({_id:oid,orderNumber:str(),customerId:oid,
   items:arr(obj({bookId:oid,title:str(300),price:money,quantity:num(1)}),1,20),
   total:money,status:{enum:["pending","shipped","delivered","cancelled"]},createdAt:date})
 };
 for(const [name,model] of Object.entries(models)){
   const options={validator:{$jsonSchema:model},validationLevel:"strict",validationAction:"error"};
   if(db.getCollectionNames().includes(name)) assert(db.runCommand({collMod:name,...options}).ok);
   else db.createCollection(name,options);
 }
 db.books.createIndex({isbn:1},{unique:true});
 db.books.createIndex({title:"text","authors.name":"text"},{default_language:"none",language_override:"searchLanguage"});
 db.books.createIndex({"authors._id":1,publishedYear:-1});
 db.customers.createIndex({email:1},{unique:true});
 db.orders.createIndex({orderNumber:1},{unique:true});
 db.orders.createIndex({customerId:1,createdAt:-1});
 db.orders.createIndex({status:1,createdAt:1});
 db.reviews.createIndex({bookId:1,createdAt:-1,_id:-1});
 db.reviews.createIndex({customerId:1});
 print("Applied five strict/error validators and indexes to "+db.getName());
}
