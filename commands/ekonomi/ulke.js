const Kullanici = require('../../models/Kullanici');
const { uyariEmbed, basariEmbed, kod } = require('../../utils/yardimci');

module.exports.run = async (client, message, args, config) => {
  const ulke = kod(args.join(' ').trim(), 30);
  if (!ulke) return message.reply({ embeds: [uyariEmbed(`⚠️ Kullanım: \`${config.prefix}ülke <ülke adı>\` (kaldırmak için \`sıfırla\`)`)] });
  const sifirla = ['sıfırla', 'sifirla'].includes(ulke.toLowerCase());
  await Kullanici.findOneAndUpdate({ userId: message.author.id }, { $set: { ulke: sifirla ? null : ulke } }, { upsert: true, setDefaultsOnInsert: true });
  message.reply({ embeds: [basariEmbed(sifirla ? '✅ Ülke bilgin kaldırıldı.' : `✅ Ülken **${ulke}** olarak ayarlandı!`)], allowedMentions: { repliedUser: false } });
};
