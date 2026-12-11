const mongoose = require('mongoose');

const oyunSchema = new mongoose.Schema({
    guildId: { type: String, required: true },
    channelId: { type: String, required: true, unique: true },
    type: { type: String, enum: ['sayi', 'kelime'], required: true },
    sayi: {
        mevcutSayi: { type: Number, default: 1 },
        sonKullaniciId: { type: String, default: null }
    },
    kelime: {
        sonKelime: { type: String, default: null },
        sonKullaniciId: { type: String, default: null },
        kullanilanKelimeler: [{ type: String }]
    }
});

module.exports = mongoose.model('Oyun', oyunSchema);