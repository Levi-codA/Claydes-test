const mongoose = require('mongoose');

// Global ekonomi hesabı (tüm sunucularda aynı hesap kullanılır)
const kullaniciSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  coin: { type: Number, default: 0 },
  xp: { type: Number, default: 0 },
  seviye: { type: Number, default: 1 },
  populerlik: { type: Number, default: 0 },
  ulke: { type: String, default: null },
  burc: { type: String, default: null },
  premiumBitis: { type: Date, default: null },
  kazmalar: [{ id: String, kalan: Number, _id: false }],
  gulGonderilen: { type: Number, default: 0 },
  tuyGonderilen: { type: Number, default: 0 },
  sonGunluk: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('Kullanici', kullaniciSchema);
