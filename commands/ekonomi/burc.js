const Kullanici = require('../../models/Kullanici');
const eko = require('../../utils/ekonomi');
const { uyariEmbed, basariEmbed, normalize } = require('../../utils/yardimci');

module.exports.run = async (client, message, args, config) => {
  const girdi = normalize(args.join(' ').trim());
  if (['sifirla'].includes(girdi)) {
    await Kullanici.findOneAndUpdate({ userId: message.author.id }, { $set: { burc: null } }, { upsert: true, setDefaultsOnInsert: true });
    return message.reply({ embeds: [basariEmbed('✅ Burç bilgin kaldırıldı.')], allowedMentions: { repliedUser: false } });
  }
  const burc = eko.BURCLAR.find((b) => normalize(b) === girdi);
  if (!burc) return message.reply({ embeds: [uyariEmbed(`⚠️ Kullanım: \`${config.prefix}burç <burcun>\`\n**Burçlar:** ${eko.BURCLAR.join(', ')}`)] });

  await Kullanici.findOneAndUpdate({ userId: message.author.id }, { $set: { burc } }, { upsert: true, setDefaultsOnInsert: true });
  message.reply({ embeds: [basariEmbed(`✅ Burcun **${burc}** olarak ayarlandı!`)], allowedMentions: { repliedUser: false } });
};
