const { prisma } = require('../prisma');
const { generateInvoiceHtml } = require('../utils/pdf-template');
const puppeteer = require('puppeteer');
const AWS = require('aws-sdk');
const { sendWhatsAppWithMedia } = require('./whatsapp.service');

// AWS config (uses env)
const s3 = new AWS.S3();

function formatInvoiceNo(shopCode) {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth()+1).padStart(2,'0');
  const seq = Math.floor(Math.random()*900000 + 100000); // replace with atomic counter per shop
  return `INV-${shopCode}-${y}${m}-${seq}`;
}

// Create invoice + decrement stock in a single transactional block
async function createInvoiceTransactional(payload) {
  const { shopId, createdBy, customerName, customerPhone, items } = payload;
  if (!Array.isArray(items) || items.length === 0) throw new Error('items required');

  // Resolve product IDs & quantities
  const resolved = [];
  for (const it of items) {
    const product = await prisma.product.findUnique({ where: { asku: it.asku }});
    if (!product) throw new Error('Product with ASKU ' + it.asku + ' not found');
    resolved.push({ product, qty: it.qty, rate: it.rate || product.defaultPrice });
  }

  // transactional operation (sequential inside callback)
  const result = await prisma.$transaction(async (tx) => {
    // decrement inventory (atomic check)
    for (const r of resolved) {
      const update = await tx.inventory.updateMany({
        where: { shopId, productId: r.product.id, quantity: { gte: r.qty } },
        data: { quantity: { decrement: r.qty } }
      });
      if (update.count === 0) {
        throw new Error('Insufficient stock for product ' + r.product.sku);
      }
      // create stock movement
      await tx.stockMovement.create({
        data: {
          inventoryId: (await tx.inventory.findUnique({ where: { shopId_productId: { shopId, productId: r.product.id } }})).id,
          type: 'STOCK_OUT',
          quantity: r.qty,
          unitPrice: r.rate,
          createdById: createdBy
        }
      });
    }

    // invoice totals
    let subtotal = 0;
    const itemCreates = resolved.map(r => {
      const total = (Number(r.rate) * r.qty);
      subtotal += total;
      return {
        productId: r.product.id,
        qty: r.qty,
        rate: r.rate,
        discount: 0,
        total
      };
    });

    const gst = +(subtotal * 0.18).toFixed(2);
    const total = +(subtotal + gst).toFixed(2);

    const shop = await tx.shop.findUnique({ where: { id: shopId }});

    const invoice = await tx.invoice.create({
      data: {
        invoiceNo: formatInvoiceNo(shop.code || shopId.slice(-4)),
        shopId,
        createdById: createdBy,
        customerName,
        customerPhone,
        purchaseDate: new Date(),
        subtotal,
        gst,
        total,
        items: { create: itemCreates }
      },
      include: { items: true }
    });

    // audit log
    await tx.auditLog.create({ data: { userId: createdBy, action: 'CREATE_INVOICE', target: invoice.id, meta: { subtotal, total } }});

    return invoice;
  });

  return result;
}

// generate invoice PDF buffer in-memory (Puppeteer)
async function generateInvoicePdfBuffer(invoice) {
  const html = generateInvoiceHtml(invoice);
  const browser = await puppeteer.launch({ args: ['--no-sandbox','--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });
  await browser.close();
  return pdfBuffer;
}

// send invoice via WhatsApp: generate PDF in-memory -> upload to S3 presigned URL -> send using Twilio
async function sendInvoiceViaWhatsApp(invoiceId, phone) {
  const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId }, include: { items: true, shop: true }});
  if (!invoice) throw new Error('Invoice not found');

  const pdfBuffer = await generateInvoicePdfBuffer(invoice);

  // upload to S3 (temporary object)
  const key = `temp/invoice-${invoiceId}-${Date.now()}.pdf`;
  await s3.putObject({
    Bucket: process.env.S3_BUCKET,
    Key: key,
    Body: pdfBuffer,
    ContentType: 'application/pdf',
    ACL: 'private'
  }).promise();

  // generate presigned GET URL (expires in 600 seconds)
  const url = s3.getSignedUrl('getObject', { Bucket: process.env.S3_BUCKET, Key: key, Expires: 600 });

  // send via Twilio WhatsApp
  const twilioRes = await sendWhatsAppWithMedia(phone, url, `Your invoice ${invoice.invoiceNo}`);

  // log
  await prisma.auditLog.create({ data: { userId: null, action: 'SENT_INVOICE_WA', target: invoiceId, meta: { phone } }});

  // Optionally delete the object right away (or rely on expiration)
  // await s3.deleteObject({ Bucket: process.env.S3_BUCKET, Key: key }).promise();

  return { twilioRes, url };
}

module.exports = { createInvoiceTransactional, generateInvoicePdfBuffer, sendInvoiceViaWhatsApp: sendInvoiceViaWhatsApp };
