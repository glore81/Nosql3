for(const name of ["customers","orders","reviews"]){
  const rows = EJSON.parse(require("fs").readFileSync("data/"+name+".json","utf8"),{relaxed:false})
  printjson(db.getCollection(name).insertMany(rows))
}
