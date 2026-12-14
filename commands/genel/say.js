// all-in-onee 'Bilgi/say' komutu – Micup uyarlaması (kod aio/Bilgi/say.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Bilgi/say.js'), null, 'say');
