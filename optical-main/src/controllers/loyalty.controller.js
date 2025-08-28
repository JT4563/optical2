const express = require("express");
const router = express.Router();

// POST /visit - record a patient visit and update points
router.post("/visit", async (req, res) => {
  // TODO: Implement visit recording and points update
  res.json({ ok: true, message: "Visit recorded, points updated (stub)" });
});

// GET /points/:patientId - get points for a patient
router.get("/points/:patientId", async (req, res) => {
  // TODO: Return points for patient
  res.json({ ok: true, points: 0 });
});

// POST /rules - set/update loyalty rules
router.post("/rules", async (req, res) => {
  // TODO: Implement rules update
  res.json({ ok: true, message: "Rules updated (stub)" });
});

module.exports = router;
