const express = require("express");

const Router = express.Router();

const {getDetails, postDetails, putDetails, deleteDetails} = require('../controllers/controllers')


Router.get("/airtable", getDetails);

Router.post("/airtable/new", postDetails);

Router.put("/airtable/:id", putDetails);

Router.delete("/airtable/:id", deleteDetails);


Router.get("/:formId/responses", async (req, res) => {
  const Response = require("../models/Response");
  const responses = await Response.find({ formId: req.params.formId });
  res.json(responses.map(r => ({
    id: r._id,
    createdAt: r.createdAt,
    status: r.deletedInAirtable ? "Deleted" : "Active",
    answers: r.answers
  })));
});

Router.post("/webhooks/airtable", async (req, res) => {
  const { type, record } = req.body; 
  const Response = require("../models/Response");

  if (type === "update") {
    await Response.findOneAndUpdate({ airtableRecordId: record.id }, { answers: record.fields });
  } else if (type === "delete") {
    await Response.findOneAndUpdate({ airtableRecordId: record.id }, { deletedInAirtable: true });
  }

  res.sendStatus(200);
});




module.exports = Router;







// const express = require("express");
// const { getDetails, postDetails, putDetails, deleteDetails } = require('../controllers/controllers');
// const Response = require("../modals/Response");

// const router = express.Router();

// // Airtable CRUD routes
// router.get("/airtable", getDetails);
// router.post("/airtable/new", postDetails);
// router.put("/airtable/:id", putDetails);
// router.delete("/airtable/:id", deleteDetails);

// // Form responses listing
// router.get("/:formId/responses", async (req, res) => {
//   try {
//     const responses = await Response.find({ formId: req.params.formId });
//     res.json(responses.map(r => ({
//       id: r._id,
//       createdAt: r.createdAt,
//       status: r.deletedInAirtable ? "Deleted" : "Active",
//       answers: r.answers
//     })));
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Failed to fetch responses" });
//   }
// });

// // Airtable webhook handler
// router.post("/webhooks/airtable", async (req, res) => {
//   try {
//     const event = req.body;
//     if (!event) return res.status(400).send("Invalid payload");

//     const recordId = event.recordId || event.record?.id;
//     if (!recordId) return res.status(400).send("No record ID provided");

//     if (event.type?.includes("updated")) {
//       await Response.findOneAndUpdate(
//         { airtableRecordId: recordId },
//         { answers: event.fields },
//         { new: true }
//       );
//     } else if (event.type?.includes("deleted")) {
//       await Response.findOneAndUpdate(
//         { airtableRecordId: recordId },
//         { deletedInAirtable: true },
//         { new: true }
//       );
//     }

//     res.sendStatus(200);
//   } catch (err) {
//     console.error("Webhook error:", err);
//     res.sendStatus(500);
//   }
// });

// module.exports = router;
