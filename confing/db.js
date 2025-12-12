const mongoose = require("mongoose");

const connactedDB = async ()=>{
    try{
        await mongoose.connect("mongodb+srv://narashima:HIsNp2ifqCgpvEwk@cluster0.3wz4eev.mongodb.net/?appName=Cluster0my-db");
        console.log("Database connected")
    }catch(err){
        console.log(err)
    }

    
}

module.exports = connactedDB;