const express = require('express');
const router = express.Router();

const appointmentRouter = require('./appointment.routes');
const authRouter = require('./auth.routes');
const barcodeRouter = require('./barcode.routes');
const inventoryRouter = require('./inventory.routes');
const invoiceRouter = require('./invoice.routes');
const loyaltyRouter = require('./loyalty.routes');
const prescriptionRouter = require('./prescription.routes');
const slipRouter = require('./slip.routes');

router.use('/appointments', appointmentRouter);
router.use('/auth', authRouter);
router.use('/barcode', barcodeRouter);
router.use('/inventory', inventoryRouter);
router.use('/invoices', invoiceRouter);
router.use('/loyalty', loyaltyRouter);
router.use('/prescriptions', prescriptionRouter);
router.use('/slips', slipRouter);

module.exports = router;
