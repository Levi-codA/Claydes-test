const mongoose = require('mongoose');

const rolMenuSchema = new mongoose.Schema({
    guildId: { type: String, required: true },
    channelId: { type: String, required: true },
    messageId: { type: String, required: true, unique: true },
    type: { type: String, enum: ['buton', 'emoji'], required: true },
    rollers: [{
        rolId: { type: String, required: true },
        emoji: { type: String, required: true },
        label: { type: String, default: null }
    }]
});

module.exports = mongoose.model('RolMenu', rolMenuSchema);