const db = require('../utils/core/veritabani');

const oyunSchema = new db.Schema({
    guildId: { type: String, required: true },
    channelId: { type: String, required: true, unique: true },
    type: { type: String, enum: ['sayi', 'kelime'], required: true },
    sayi: {
        mevcutSayi: { type: Number, default: 1 },
        sonKullaniciId: String
    },
    kelime: {
        sonKelime: String,
        sonKullaniciId: String,
        sayac: { type: Number, default: 0 },                 // toplam türetilen kelime sayısı
        kullanilanKelimeler: [{ type: String }]               // sadece son 1000 kelime tutulur
    }
}, { versionKey: false });

module.exports = db.model('Oyun', oyunSchema);
