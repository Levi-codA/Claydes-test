// all-in-onee 'Bilgi/owner' komutu – Micup uyarlaması (kod aio/Bilgi/owner.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Bilgi/owner.js'), null, 'owner');
