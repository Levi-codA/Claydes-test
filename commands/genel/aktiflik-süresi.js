// all-in-onee 'Bilgi/aktiflik-süresi' komutu – Micup uyarlaması (kod aio/Bilgi/aktiflik-süresi.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Bilgi/aktiflik-süresi.js'), null, 'aktiflik-süresi');
