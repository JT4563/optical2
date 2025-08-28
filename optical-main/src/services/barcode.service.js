const bwip = require('bwip-js');
const { prisma } = require('../prisma');

// canonical code generation using asku if available
function makeCanonicalCode(product) {
  if (product.asku) return product.asku;
  // fallback: ASKU-PROD-<last6>
  return `ASKU-${product.sku || product.id.slice(-6).toUpperCase()}`;
}

async function generateAndSaveBarcode(productId, format = 'CODE128') {
  const product = await prisma.product.findUnique({ where: { id: productId }});
  if (!product) throw new Error('Product not found');

  const code = makeCanonicalCode(product);

  // upsert barcode record (only string, no image)
  const barcode = await prisma.barcode.upsert({
    where: { code },
    update: {},
    create: { code, format: format.toUpperCase(), productId: product.id }
  });

  return { code };
}

// Generate PNG buffer using bwip-js (in-memory)
async function generatePngBuffer(code, format='code128') {
  // bwip-js rendering options
  // We'll render with scale to get crisp image; printer will scale to label width
  const png = await bwip.toBuffer({
    bcid: format,       // Barcode type
    text: code,
    scale: 3,
    includetext: false,
    rotate: 'N',
    paddingwidth: 0,
    paddingheight: 0
  });
  return png;
}

module.exports = { generateAndSaveBarcode, generatePngBuffer };
