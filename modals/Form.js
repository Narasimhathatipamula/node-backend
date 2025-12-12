const mongoose = require("mongoose");

const allowedTypes = ["short_text", "long_text", "single_select", "multi_select", "attachment"];

const QuestionSchema = new mongoose.Schema({
  questionKey: { type: String, required: true },
  airtableFieldId: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, enum: allowedTypes, required: true },
  required: { type: Boolean, default: false },
  conditionalRules: { type: Object, default: null }
});

const FormSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  airtableBaseId: { type: String, required: true },
  airtableTableId: { type: String, required: true },
  questions: [QuestionSchema]
}, { timestamps: true });

FormSchema.index({ owner: 1 }); // Optional, fast queries by owner
FormSchema.index({ airtableBaseId: 1, airtableTableId: 1 }); // Optional

module.exports = mongoose.model("Form", FormSchema);
