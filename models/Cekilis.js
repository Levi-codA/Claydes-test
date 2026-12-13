const mongoose = require('mongoose');

const cekilisSchema = new mongoose.Schema({
  guildId: String,
  channelId: String,
  messageId: { type: String, index: true },
  baslatanId: String,
  odul: String,
  kazananSayisi: Number,
  bitis: Date,
  katilanlar: [String],
  dil: String,
}, { versionKey: false });

module.exports = mongoose.model('Cekilis', cekilisSchema);
