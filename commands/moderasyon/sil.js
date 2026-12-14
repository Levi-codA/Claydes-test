// all-in-onee 'Moderasyon/temizle' komutu – Micup uyarlaması (kod aio/Moderasyon/temizle.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Moderasyon/temizle.js'), null, 'sil');
