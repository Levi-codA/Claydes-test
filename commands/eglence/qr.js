// all-in-onee 'Eğlence/qr' komutu – Micup uyarlaması (kod aio/Eğlence/qr.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Eğlence/qr.js'), null, 'qr');
