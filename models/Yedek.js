const mongoose = require('mongoose');

const yedekSchema = new mongoose.Schema({
  kod: { type: String, required: true, unique: true },
  ownerId: { type: String, required: true, index: true },
  guildId: { type: String, required: true },
  guildAdi: { type: String, default: '' },
  gorunum: { type: String, enum: ['private', 'public'], default: 'private' },
  veri: { type: mongoose.Schema.Types.Mixed, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Yedek', yedekSchema);
