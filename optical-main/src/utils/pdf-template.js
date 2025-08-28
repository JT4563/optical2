function generateInvoiceHtml(invoice) {
  // Simple invoice HTML - you can enhance styling
  const itemsRows = invoice.items.map((it, idx) => `
    <tr>
      <td>${idx+1}</td>
      <td>${it.productId}</td>
      <td>${it.qty}</td>
      <td>${it.rate}</td>
      <td>${it.total}</td>
    </tr>
  `).join('\n');

  return `
  <!doctype html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <style>
      body { font-family: Arial, sans-serif; margin: 20px; }
      table { width: 100%; border-collapse: collapse; margin-top: 10px;}
      th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
      th { background: #f4f4f4; }
      .totals { margin-top: 10px; float: right; width: 300px; }
    </style>
  </head>
  <body>
    <h2>Invoice: ${invoice.invoiceNo}</h2>
    <div>Shop: ${invoice.shop ? invoice.shop.name : ''}</div>
    <div>Customer: ${invoice.customerName || ''} ${invoice.customerPhone || ''}</div>
    <table>
      <thead>
        <tr><th>#</th><th>Product</th><th>Qty</th><th>Rate</th><th>Total</th></tr>
      </thead>
      <tbody>
        ${itemsRows}
      </tbody>
    </table>
    <div class="totals">
      <div>Subtotal: ${invoice.subtotal}</div>
      <div>GST: ${invoice.gst}</div>
      <div><strong>Total: ${invoice.total}</strong></div>
    </div>
  </body>
  </html>
  `;
}

module.exports = { generateInvoiceHtml };
