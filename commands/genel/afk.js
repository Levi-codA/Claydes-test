// all-in-onee 'Kullanıcı/afk' komutu – Micup uyarlaması (kod aio/Kullanıcı/afk.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Kullanıcı/afk.js'), null, 'afk');
