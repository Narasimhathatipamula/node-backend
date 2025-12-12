const express = require('express');
const axios = require('axios');
const router = express.Router();
const Form = require('../modals/Form');
const Response = require('../modals/Response');
const User = require('../modals/User');
const { validateSubmission } = require('../utils/validation');

// route: POST /forms/:formId/submit
router.post('/:formId/submit', async (req, res) => {
  try {
    const { formId } = req.params;
    const answers = req.body.answers || {};

    const form = await Form.findById(formId);
    if (!form) return res.status(404).json({ error: 'Form not found' });

    // Validate submitted answers against form schema
    const validation = validateSubmission(form, answers);
    if (!validation.ok) return res.status(400).json({ error: validation.error });

    // Map answers to Airtable fields
    const airtableFields = {};
    for (const q of form.questions) {
      if (answers[q.questionKey] === undefined) continue;
      const val = answers[q.questionKey];

      if (q.type === 'attachment') {
        // Airtable expects attachments as [{url: 'https://...'}]
        // Accept either array of strings or array of {url}
        airtableFields[q.airtableFieldId] = (Array.isArray(val) ? val : [val]).map(v => {
          if (typeof v === 'string') return { url: v };
          if (v && v.url) return { url: v.url };
          return null;
        }).filter(Boolean);
      } else {
        // For select types Airtable expects string or array (multi)
        airtableFields[q.airtableFieldId] = val;
      }
    }

    // Find form owner to get Airtable token
    const owner = await User.findById(form.owner);
    if (!owner || !owner.accessToken) {
      return res.status(500).json({ error: 'Form owner Airtable token missing' });
    }

    // Save to Airtable
    const airtableUrl = `https://api.airtable.com/v0/${form.airtableBaseId}/${encodeURIComponent(form.airtableTableId)}`;
    // Airtable accepts { fields: {...} } to create a record
    const airtableResp = await axios.post(airtableUrl, { fields: airtableFields }, {
      headers: { Authorization: `Bearer ${owner.accessToken}`, 'Content-Type': 'application/json' }
    });

    // airtableResp.data.id OR airtableResp.data.records[0].id depending on API shape
    const airtableRecordId = airtableResp.data.id || (airtableResp.data.records && airtableResp.data.records[0] && airtableResp.data.records[0].id) || null;

    // Save local response
    const respDoc = await Response.create({
      formId: form._id,
      airtableRecordId,
      answers,
      status: 'active'
    });

    return res.json({ ok: true, responseId: respDoc._id, airtableRecordId });
  } catch (err) {
    // handle 429 / rate-limit or Airtable specific errors
    if (err.response && err.response.status === 429) {
      return res.status(429).json({ error: 'Airtable rate limited, try again later' });
    }
    console.error('submit error', err.response?.data || err.message || err);
    return res.status(500).json({ error: 'Submission failed' });
  }
});


// GET /forms/:formId/responses
router.get('/:formId/responses', async (req, res) => {
  try {
    const list = await Response.find({ formId: req.params.formId }).sort({ createdAt: -1 }).limit(500);
    const out = list.map(r => ({
      id: r._id,
      createdAt: r.createdAt,
      status: r.status,
      answersPreview: previewAnswers(r.answers)
    }));
    res.json(out);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch responses' });
  }
});

function previewAnswers(answers) {
  // return compact preview (first few keys/values)
  if (!answers || typeof answers !== 'object') return {};
  const keys = Object.keys(answers).slice(0, 5);
  const preview = {};
  for (const k of keys) preview[k] = answers[k];
  return preview;
}


module.exports = router;
