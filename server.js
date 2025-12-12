const express = require("express");
const cors = require('cors');


const app = express();


const connactedDB = require("./confing/db");

const Router = require("./routes/route")

app.use(express.json())
app.use("/api/v1/Users", Router);
app.use(cors());

connactedDB()

app.listen(3000, (req, res)=> {
    console.log("This port listen to 3000")
})



// HIsNp2ifqCgpvEwk

