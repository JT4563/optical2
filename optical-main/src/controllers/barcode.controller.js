const express = require('express');
const router = express.Router();
const { generateAndSaveBarcode, generatePngBuffer } = require('../services/barcode.service');
const { printBufferToThermal } = require('../lib/thermal-wrapper');
const { prisma } = require('../prisma');

// Generate code and register Barcode row (no image stored)
router.post('/generate', async (req, res) => {
  try {
    const { productId, format } = req.body;
    if (!productId) return res.status(400).json({ error: 'productId required' });

    const result = await generateAndSaveBarcode(productId, format || 'CODE128');
    return res.json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
});

// Print barcode label immediately to thermal printer
router.post('/print', async (req, res) => {
  try {
    const { productId, format, printerInterface } = req.body;
    if (!productId) return res.status(400).json({ error: 'productId required' });

    // create/get code
    const { code } = await generateAndSaveBarcode(productId, format || 'CODE128');

    // generate PNG buffer sized for 60mm x 10mm
    const png = await generatePngBuffer(code, format || 'code128');

    // printerInterface optional; fallback to env interface
    const iface = printerInterface || process.env.PRINTER_INTERFACE_TCP;
    if (!iface) {
      return res.status(500).json({ error: 'No printerInterface configured. Set PRINTER_INTERFACE_TCP or pass printerInterface' });
    }

    await printBufferToThermal(png, iface);
    return res.json({ ok: true, code });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
