const Kullanici = require('../../models/Kullanici');
const { uyariEmbed, basariEmbed, kod } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const ulke = kod(args.join(' ').trim(), 30);
  if (!ulke) return message.reply({ embeds: [uyariEmbed(tr('ekn_ulke_usage', { p: config.prefix }))] });
  const sifirla = ['sıfırla', 'sifirla', 'reset'].includes(ulke.toLowerCase());
  await Kullanici.findOneAndUpdate({ userId: message.author.id }, { $set: { ulke: sifirla ? null : ulke } }, { upsert: true, setDefaultsOnInsert: true });
  message.reply({ embeds: [basariEmbed(sifirla ? tr('ekn_ulke_removed') : tr('ekn_ulke_set', { ulke }))], allowedMentions: { repliedUser: false } });
};
