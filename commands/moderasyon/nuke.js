// all-in-onee 'Moderasyon/nuke' komutu – Micup uyarlaması (kod aio/Moderasyon/nuke.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Moderasyon/nuke.js'), null, 'nuke');
