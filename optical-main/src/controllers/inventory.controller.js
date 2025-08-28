const express = require("express");
const router = express.Router();

// POST /stock-in
router.post("/stock-in", async (req, res) => {
  // TODO: Implement stock in logic (barcode/manual)
  res.json({ ok: true, message: "Stock in (stub)" });
});

// POST /stock-out
router.post("/stock-out", async (req, res) => {
  // TODO: Implement stock out logic (sale)
  res.json({ ok: true, message: "Stock out (stub)" });
});

// GET /list
router.get("/list", async (req, res) => {
  // TODO: Return inventory list
  res.json({ ok: true, inventory: [] });
});

module.exports = router;
