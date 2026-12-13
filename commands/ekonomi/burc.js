const Kullanici = require('../../models/Kullanici');
const eko = require('../../utils/ekonomi/ekonomi');
const { uyariEmbed, basariEmbed, normalize } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const girdi = normalize(args.join(' ').trim());
  if (['sifirla', 'reset'].includes(girdi)) {
    await Kullanici.findOneAndUpdate({ userId: message.author.id }, { $set: { burc: null } }, { upsert: true, setDefaultsOnInsert: true });
    return message.reply({ embeds: [basariEmbed(tr('ekn_burc_removed'))], allowedMentions: { repliedUser: false } });
  }
  const burc = eko.BURCLAR.find((b, i) => normalize(b) === girdi || normalize(eko.BURCLAR_EN[i]) === girdi);
  if (!burc) return message.reply({ embeds: [uyariEmbed(tr('ekn_burc_usage', { p: config.prefix, liste: eko.BURCLAR.map((b) => eko.burcAdi(b, config.dil)).join(', ') }))] });

  await Kullanici.findOneAndUpdate({ userId: message.author.id }, { $set: { burc } }, { upsert: true, setDefaultsOnInsert: true });
  message.reply({ embeds: [basariEmbed(tr('ekn_burc_set', { burc: eko.burcAdi(burc, config.dil) }))], allowedMentions: { repliedUser: false } });
};
