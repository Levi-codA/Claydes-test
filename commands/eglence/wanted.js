// all-in-onee 'Eğlence/wanted' komutu – Micup uyarlaması (kod aio/Eğlence/wanted.js içinde)
const { sar } = require('../../utils/aio/uyum');
module.exports.run = sar(require('../../aio/Eğlence/wanted.js'), null, 'wanted');
