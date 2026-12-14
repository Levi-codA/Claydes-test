const db = require('../utils/core/veritabani');

// Bot geneli sayaçlar (örn. toplam gönderilen gül sayısı)
const istatistikSchema = new db.Schema({
  anahtar: { type: String, required: true, unique: true },
  deger: { type: Number, default: 0 },
}, { versionKey: false });

module.exports = db.model('Istatistik', istatistikSchema);
