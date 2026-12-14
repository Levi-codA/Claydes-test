const db = require('../utils/core/veritabani');

const cekilisSchema = new db.Schema({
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

module.exports = db.model('Cekilis', cekilisSchema);
