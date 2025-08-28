require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const barcodeRouter = require("./controllers/barcode.controller");
const invoiceRouter = require("./controllers/invoice.controller");

const app = express();
// Allow requests from frontend (Vite dev server)
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(bodyParser.json({ limit: "10mb" }));

// Simple endpoint for frontend-backend connectivity check
app.get("/api/v1/ping", (req, res) => {
  res.json({ ok: true, message: "Backend is reachable" });
});

app.use("/api/v1/barcode", barcodeRouter);
app.use("/api/v1/invoices", invoiceRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Staff Portal backend listening on port ${PORT}`);
});
