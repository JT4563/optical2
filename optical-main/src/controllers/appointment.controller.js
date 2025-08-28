const express = require("express");
const router = express.Router();

// POST /book - book an appointment
router.post("/book", async (req, res) => {
  // TODO: Implement appointment booking
  res.json({ ok: true, message: "Appointment booked (stub)" });
});

// GET /list - list all appointments
router.get("/list", async (req, res) => {
  // TODO: Return all appointments
  res.json({ ok: true, appointments: [] });
});

module.exports = router;
