const express = require("express");
const router = express.Router();

// POST /scan - upload/scan prescription and extract fields
router.post("/scan", async (req, res) => {
  // TODO: Implement AI prescription scan
  res.json({ ok: true, extracted: { name: "", power: "", coating: "" } });
});

module.exports = router;
