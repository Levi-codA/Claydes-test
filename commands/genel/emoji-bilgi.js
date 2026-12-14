// all-in-onee 'Kullanıcı/emoji-bilgi' komutu – Micup uyarlaması (kod aio/Kullanıcı/emoji-bilgi.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Kullanıcı/emoji-bilgi.js'), null, 'emoji-bilgi');
