// all-in-onee 'Kullanıcı/avatar' komutu – Micup uyarlaması (kod aio/Kullanıcı/avatar.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Kullanıcı/avatar.js'), null, 'avatar');
