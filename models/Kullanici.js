const mongoose = require('mongoose');

// Global ekonomi hesabı (tüm sunucularda aynı hesap kullanılır).
// Yer kazanmak için: tarih damgası (timestamps) ve __v alanı yok, boş/null alanlar kaydedilmez.
const kullaniciSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  coin: { type: Number, default: 0 },
  xp: { type: Number, default: 0 },
  seviye: { type: Number, default: 1 },
  populerlik: { type: Number, default: undefined },
  premiumBitis: Date,
  kazmalar: [{ id: String, kalan: Number, _id: false }],
  gulGonderilen: { type: Number, default: undefined },
  tuyGonderilen: { type: Number, default: undefined },
  hediye: { type: Object, default: undefined }, // diğer popülerlik hediyelerinin sayaçları
  sonGunluk: Date,
  // Oy (vote) sistemi
  oySayisi: { type: Number, default: undefined },
  oySeri: { type: Number, default: undefined },
  sonOy: Date,
}, { versionKey: false });

module.exports = mongoose.model('Kullanici', kullaniciSchema);
