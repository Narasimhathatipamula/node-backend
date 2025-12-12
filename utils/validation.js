// expects form (mongoose doc) and answers { questionKey: value }
function validateSubmission(form, answers) {
  if (!form || !Array.isArray(form.questions)) return { ok: false, error: 'Invalid form' };

  for (const q of form.questions) {
    const val = answers?.[q.questionKey];

    // required check (only for visible questions; if you have server-side visibility, apply that)
    if (q.required) {
      if (q.type === 'attachment') {
        if (!Array.isArray(val) || val.length === 0) return { ok: false, error: `${q.label} is required` };
      } else if (val === undefined || val === null || val === '') {
        return { ok: false, error: `${q.label} is required` };
      }
    }

    // Type-specific validation
    if (val != null) {
      if (q.type === 'single_select') {
        // Ensure val is one of q.options
        if (!Array.isArray(q.options) || !q.options.includes(val)) {
          return { ok: false, error: `${q.label}: invalid option "${val}"` };
        }
      }

      if (q.type === 'multi_select') {
        if (!Array.isArray(val)) return { ok: false, error: `${q.label} must be an array` };
        const invalid = val.find(v => !q.options?.includes(v));
        if (invalid) return { ok: false, error: `${q.label}: invalid option "${invalid}"` };
      }

      // attachments: expect array of { url } or plain strings (URLs)
      if (q.type === 'attachment') {
        if (!Array.isArray(val)) return { ok: false, error: `${q.label} attachments must be an array` };
        // optionally validate URL shape here
      }
    }
  }

  return { ok: true };
}

module.exports = { validateSubmission };
