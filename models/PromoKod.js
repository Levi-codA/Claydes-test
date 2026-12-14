const db = require('../utils/core/veritabani');

// Tek kullanımlık promosyon kodları. Kod kullanılınca kayıt silinir (veritabanında yer kaplamaz).
const promoSchema = new db.Schema({
  kod: { type: String, required: true, unique: true },
  coin: { type: Number, required: true },
}, { versionKey: false });

module.exports = db.model('PromoKod', promoSchema);
