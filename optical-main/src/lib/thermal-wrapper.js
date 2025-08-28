const { ThermalPrinter, PrinterTypes } = require('node-thermal-printer');
const fs = require('fs');

// iface example: 'tcp://192.168.0.100:9100' or 'usb' based strings
async function printBufferToThermal(pngBuffer, interfaceStr) {
  const printer = new ThermalPrinter({
    type: PrinterTypes.EPSON,
    interface: interfaceStr
  });

  try {
    const isConnected = await printer.isPrinterConnected();
    // print image buffer. node-thermal-printer accepts images via path or buffer
    // write to temp file and print
    const tmpPath = '/tmp/barcode_print.png';
    fs.writeFileSync(tmpPath, pngBuffer);
    await printer.printImage(tmpPath);
    printer.newLine();
    await printer.cut();
    const res = await printer.execute();
    // remove temp file
    try { fs.unlinkSync(tmpPath); } catch(e) {}
    return res;
  } catch (err) {
    console.error('Thermal print error', err);
    throw err;
  }
}

module.exports = { printBufferToThermal };
