// all-in-onee'nin emoji tablosu – Micup'ta emojileri sen ekleyeceksin, o yüzden hepsi boş.
// Bir komutta emoji göstermek istersen: ALAN['anahtar'] = '<:isim:id>' yazman yeterli.
const ALAN = {};
const bos = new Proxy(ALAN, {
  get(hedef, anahtar) {
    if (typeof anahtar === 'symbol') return undefined;
    if (anahtar in hedef) return hedef[anahtar];
    if (/^get[A-Z]/.test(anahtar)) return (...a) => (typeof a[1] === 'string' ? a[1] : '');
    if (anahtar === 'toString' || anahtar === 'then') return undefined;
    return '';
  }
});
module.exports = bos;
