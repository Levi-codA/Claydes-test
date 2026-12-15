// Ship / öp / sarıl / yumruk-at / okşa komutlarının çevirileri (sadece tr ve en)
const veri = require('./dil.json');
const t = (dil, anahtar, v = {}) => String((veri[dil] || veri.tr)[anahtar] ?? veri.tr[anahtar] ?? anahtar).replace(/\{(\w+)\}/g, (m, k) => (v[k] ?? m));
module.exports = { t };
