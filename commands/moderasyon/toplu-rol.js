// all-in-onee 'Moderasyon/toplu-rol' komutu – Micup uyarlaması (kod aio/Moderasyon/toplu-rol.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Moderasyon/toplu-rol.js'), null, 'toplu-rol');
