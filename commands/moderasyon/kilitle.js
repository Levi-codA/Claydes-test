// all-in-onee 'Moderasyon/kanal-kilitle' komutu – Micup uyarlaması (kod aio/Moderasyon/kanal-kilitle.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Moderasyon/kanal-kilitle.js'), null, 'kilitle');
