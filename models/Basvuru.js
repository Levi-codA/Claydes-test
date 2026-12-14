const db = require('../utils/core/veritabani');

const basvuruSchema = new db.Schema({
    botId: { type: String, required: true },
    sahipId: { type: String, required: true },
    guildId: { type: String, required: true },
    durum: { type: String, default: 'bekliyor' },
    mesajId: String,
    prefix: String,
    botTur: String
}, { versionKey: false });

// Aynı bot farklı sunucularda ayrı ayrı başvurabilsin diye (botId + guildId) birlikte benzersiz
basvuruSchema.index({ botId: 1, guildId: 1 }, { unique: true });

module.exports = db.model('Basvuru', basvuruSchema);
