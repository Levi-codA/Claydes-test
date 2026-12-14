const db = require('../utils/core/veritabani');

const rolMenuSchema = new db.Schema({
    guildId: { type: String, required: true },
    channelId: { type: String, required: true },
    messageId: { type: String, required: true, unique: true },
    type: { type: String, enum: ['buton', 'emoji'], required: true },
    rollers: [{
        rolId: { type: String, required: true },
        emoji: { type: String, required: true },
        label: String
    }]
}, { versionKey: false });

module.exports = db.model('RolMenu', rolMenuSchema);
