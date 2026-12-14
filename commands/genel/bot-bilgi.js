// all-in-onee 'Bilgi/bot-bilgi' komutu – Micup uyarlaması (kod aio/Bilgi/bot-bilgi.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Bilgi/bot-bilgi.js'), null, 'bot-bilgi');
