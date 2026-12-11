const Kullanici = require('../../models/Kullanici');
const eko = require('../../utils/ekonomi');
const { hataEmbed, uyariEmbed, basariEmbed, normalize } = require('../../utils/yardimci');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const girdi = args[0];
  const tanim = eko.KAZMALAR[parseInt(girdi, 10) - 1] || eko.KAZMALAR.find((t) => t.id === normalize(girdi || ''));
  if (!tanim) return message.reply({ embeds: [uyariEmbed(`⚠️ Kullanım: \`${config.prefix}kazma-al <numara>\` (liste: \`${config.prefix}kazmalar\`)`)] });

  const dusen = await eko.coinDus(message.author.id, tanim.fiyat);
  if (!dusen) {
    const k = await eko.hesapGetir(message.author.id);
    return message.reply({ embeds: [hataEmbed(tr('err_money', { coin: eko.sayi(k.coin) }))] });
  }

  // Aynı kazmadan varsa kullanım hakkı eklenir, yoksa yeni eklenir
  const guncel = await Kullanici.updateOne({ userId: message.author.id, 'kazmalar.id': tanim.id }, { $inc: { 'kazmalar.$.kalan': tanim.hak } });
  if (guncel.matchedCount === 0) await Kullanici.updateOne({ userId: message.author.id }, { $push: { kazmalar: { id: tanim.id, kalan: tanim.hak } } });

  message.reply({ embeds: [basariEmbed(`✅ **${tanim.emoji} ${tanim.ad}** satın alındı! (**${tanim.hak}** kullanım hakkı)\nKalan paran: **${eko.sayi(dusen.coin)}** 🪙\n⛏️ \`${config.prefix}maden-kaz\``)], allowedMentions: { repliedUser: false } });
};
