// all-in-onee 'Bilgi/sunucu-bilgi' komutu – Micup uyarlaması (kod aio/Bilgi/sunucu-bilgi.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Bilgi/sunucu-bilgi.js'), null, 'sunucu-bilgi');
