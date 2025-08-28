// Simple shop-based sequence generator placeholder.
// For production: implement atomic counters (separate table) per shop.
function nextInvoiceSeq(shopCode) {
  const ts = Date.now() % 1000000;
  return `${shopCode}-${ts}`;
}

module.exports = { nextInvoiceSeq };
