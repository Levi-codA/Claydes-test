// all-in-onee 'Moderasyon/yavaşmod' komutu – Micup uyarlaması (kod aio/Moderasyon/yavaşmod.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Moderasyon/yavaşmod.js'), null, 'yavaşmod');
