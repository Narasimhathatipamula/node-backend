const express = require('express');
const router = express.Router();
const Response = require('../modals/Response');
const Form = require('../modals/Form');

router.post('/airtable', async (req, res) => {
  try {
    const event = req.body;
    // Event schema may vary — accept multiple shapes
    // Airtable's new webhook system commonly sends: { type: "record.updated", recordId: "...", fields: {...}, tableId, baseId }
    const type = event.type || event.eventType || '';
    const recordId = event.recordId || event.record?.id || event.recordId;
    const fields = event.fields || event.record?.fields || {};

    if (!recordId) return res.status(400).send('No record id');

    if (type.includes('updated') || type.includes('record.updated')) {
      // find response by airtableRecordId and update answers (map fields back to questionKeys requires form mapping)
      const resp = await Response.findOne({ airtableRecordId: recordId });
      if (!resp) {
        // optional: create local response if you want to track Airtable-originated records
        return res.status(200).send('no local record');
      }

      // We attempt to map Airtable field ids/names to your questionKeys:
      const form = await Form.findById(resp.formId);
      const newAnswers = { ...resp.answers };
      for (const q of form.questions) {
        // if Airtable webhook sends fields keyed by field name, try both
        if (fields.hasOwnProperty(q.airtableFieldId)) newAnswers[q.questionKey] = fields[q.airtableFieldId];
        if (fields.hasOwnProperty(q.label)) newAnswers[q.questionKey] = fields[q.label];
      }
      resp.answers = newAnswers;
      resp.status = 'active';
      await resp.save();
      return res.status(200).send('updated');
    }

    if (type.includes('deleted') || type.includes('record.deleted')) {
      await Response.findOneAndUpdate({ airtableRecordId: recordId }, { status: 'deletedInAirtable' });
      return res.status(200).send('marked deleted');
    }

    res.status(200).send('ignored');
  } catch (err) {
    console.error('webhook error', err);
    res.status(500).send('error');
  }
});

module.exports = router;
