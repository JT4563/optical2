// const twilio = require('twilio');
// const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);

async function sendWhatsAppMessage(to, body) {
  console.log(`Pretend sending WhatsApp message to ${to}: ${body}`);
}

module.exports = { sendWhatsAppMessage };
