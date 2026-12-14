// all-in-onee 'Moderasyon/ban' komutu – Micup uyarlaması (kod aio/Moderasyon/ban.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Moderasyon/ban.js'), null, 'ban');
