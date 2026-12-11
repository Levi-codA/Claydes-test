const mongoose = require('mongoose');

const seviyeSchema = new mongoose.Schema({
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 0 }
});

seviyeSchema.index({ guildId: 1, userId: 1 }, { unique: true });
module.exports = mongoose.model('Seviye', seviyeSchema);