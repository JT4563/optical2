const express = require('express');
const router = express.Router();
const { createInvoiceTransactional, generateInvoicePdfBuffer, sendInvoiceViaWhatsApp } = require('../services/invoice.service');

// Create invoice (decrements stock atomically)
router.post('/', async (req, res) => {
  try {
    const payload = req.body; // shopId, createdBy, customerName, items: [{asku, qty, rate}]
    const invoice = await createInvoiceTransactional(payload);
    return res.json({ ok: true, invoice });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
});

// Send invoice via WhatsApp (generate PDF in-memory, upload to S3, send)
router.post('/:id/send-whatsapp', async (req, res) => {
  try {
    const { id } = req.params;
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ error: 'phone required' });

    const result = await sendInvoiceViaWhatsApp(id, phone);
    return res.json({ ok: true, result });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
