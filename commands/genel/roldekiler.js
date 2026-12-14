// all-in-onee 'Kullanıcı/roldekiler' komutu – Micup uyarlaması (kod aio/Kullanıcı/roldekiler.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Kullanıcı/roldekiler.js'), null, 'roldekiler');
