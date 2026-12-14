// all-in-onee 'Moderasyon/kick' komutu – Micup uyarlaması (kod aio/Moderasyon/kick.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Moderasyon/kick.js'), null, 'kick');
