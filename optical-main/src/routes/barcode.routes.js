const express = require('express');
const router = express.Router();
const { generateBarcode, printBarcode } = require('../controllers/barcode.controller');

router.post('/generate', generateBarcode);
router.post('/print', printBarcode);

module.exports = router;
