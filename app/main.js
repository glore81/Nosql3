const {MongoClient} = require("mongodb")
async function main(){
  const client = new MongoClient(process.env.MONGODB_URI)
  try {
    await client.connect()
    const books = client.db().collection("books")
    const book = await books.findOne({title:"Good Omens"})
    if(!book) throw Error("Import books first")
    console.log(book)
    console.log(await books.updateOne({_id:book._id},{$inc:{stock:1},$currentDate:{updatedAt:true}}))
  } finally {
    await client.close()
  }
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
