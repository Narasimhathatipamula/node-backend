router.post("/:formId", async (req, res) => {
  const { answers } = req.body;

  const form = await Form.findById(req.params.formId);
  if (!form) return res.status(404).json({ message: "Form not found" });

  // Required field validation
  for (let q of form.questions) {
    if (q.required && !answers[q.questionKey]) {
      return res.status(400).json({ error: `${q.label} is required` });
    }
  }

  // Save to Airtable
  const airtableRecord = await axios.post(
    `https://api.airtable.com/v0/${form.airtableBaseId}/${form.airtableTableId}`,
    { fields: answers },
    { headers: { Authorization: `Bearer ${user.accessToken}` } }
  );

  // Save to MongoDB
  const newResp = await Response.create({
    formId: form._id,
    answers,
    airtableRecordId: airtableRecord.data.id
  });

  res.json({ success: true, record: newResp });
});
