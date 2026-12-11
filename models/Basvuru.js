const mongoose = require('mongoose');

const basvuruSchema = new mongoose.Schema({
    botId: { type: String, required: true },
    sahipId: { type: String, required: true },
    guildId: { type: String, required: true },
    durum: { type: String, default: 'bekliyor' },
    mesajId: { type: String, default: null }
}, { timestamps: true });

// Aynı bot farklı sunucularda ayrı ayrı başvurabilsin diye (botId + guildId) birlikte benzersiz
basvuruSchema.index({ botId: 1, guildId: 1 }, { unique: true });

module.exports = mongoose.model('Basvuru', basvuruSchema);
