const express = require('express');
const router = express.Router();
const { createInvoice, sendWhatsApp } = require('../controllers/invoice.controller');

router.post('/', createInvoice);
router.post('/:id/send-whatsapp', sendWhatsApp);

module.exports = router;
