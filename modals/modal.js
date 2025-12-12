const mongoose = require("mongoose");


const UserSchema = new mongoose.Schema({
  ownerId: String,
  airtableBaseId: String,
  airtableTableId: String,
  questions: Array
});

module.exports = mongoose.model("User", UserSchema);
