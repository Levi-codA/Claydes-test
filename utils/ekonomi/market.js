const eko = require('./ekonomi');
const Kullanici = require('../../models/Kullanici');
const { ITEMLER } = require('./populerlik');

// ==========================================================
// MARKET KATALOĞU
// Her ürünün kendi numarası vardır (satın alırken `C!satın-al <numara>`).
// Yeni kategori/ürün eklemek için KATEGORILER listesine eklemen yeterli; numaralar otomatik verilir.
// ==========================================================
const KATEGORILER = [
  {
    id: 'kazma', emoji: '⛏️', ad: 'cat_kazma', aciklama: 'cat_kazma_d',
    urunler: () => eko.KAZMALAR.map((k) => ({ tur: 'kazma', id: k.id, ad: k.ad, adEn: k.adEn, emoji: k.emoji, fiyat: k.fiyat, kazma: k })),
  },
  {
    id: 'pop', emoji: '🦋', ad: 'cat_pop', aciklama: 'cat_pop_d',
    urunler: () => Object.entries(ITEMLER).map(([id, i]) => ({ tur: 'pop', id, ad: i.ad, adEn: i.adEn, emoji: i.emoji, fiyat: i.fiyat, puan: i.puan })),
  },
];

// Numaralandırılmış katalog: [{ ...kategori, urunler: [{ no, ... }] }]
function katalog() {
  let no = 0;
  return KATEGORILER.map((k) => ({ ...k, urunler: k.urunler().map((u) => ({ ...u, no: ++no, kategori: k.id })) }));
}

const urunBul = (no) => katalog().flatMap((k) => k.urunler).find((u) => u.no === no) || null;

// Kazma satın alma. Para yetmezse null, yeterse güncel hesabı döner.
async function kazmaAl(userId, kazma) {
  const dusen = await eko.coinDus(userId, kazma.fiyat);
  if (!dusen) return null;
  // Aynı kazmadan varsa kullanım hakkı eklenir, yoksa yeni eklenir
  const guncel = await Kullanici.updateOne({ userId, 'kazmalar.id': kazma.id }, { $inc: { 'kazmalar.$.kalan': kazma.hak } });
  if (guncel.matchedCount === 0) await Kullanici.updateOne({ userId }, { $push: { kazmalar: { id: kazma.id, kalan: kazma.hak } } });
  return dusen;
}

module.exports = { KATEGORILER, katalog, urunBul, kazmaAl };
