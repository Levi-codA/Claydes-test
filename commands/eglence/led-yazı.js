// all-in-onee 'Eğlence/led-yazı' komutu – Micup uyarlaması (kod aio/Eğlence/led-yazı.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Eğlence/led-yazı.js'), null, 'led-yazı');
