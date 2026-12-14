// all-in-onee 'Moderasyon/timeout' komutu – Micup uyarlaması (kod aio/Moderasyon/timeout.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Moderasyon/timeout.js'), null, 'timeout');
