const { EmbedBuilder } = require('discord.js');
const Kullanici = require('../models/Kullanici');
const Istatistik = require('../models/Istatistik');
const eko = require('./ekonomi');
const { hataEmbed, kullaniciBul, kod } = require('./yardimci');

const ITEMLER = {
  gul: { emoji: '🌹', komut: 'gül-gönder', fiyat: 10000, puan: 100, mesaj: 'Bu güzel kokuda ne! Harika bir gül..', alan: 'gulGonderilen', toplamAd: 'Toplam Gül', genelAd: 'gül' },
  tuy: { emoji: '🪶', komut: 'tüy-gönder', fiyat: 50000, puan: 600, mesaj: 'Bu uçuşan şeylerde ne! bir tüy..', alan: 'tuyGonderilen', toplamAd: 'Toplam Tüy', genelAd: 'tüy' },
};

async function gonder(client, message, args, config, tur) {
  const tr = config.t;
  const item = ITEMLER[tur];

  const hedef = await kullaniciBul(client, args[0]);
  if (!hedef) return message.reply({ embeds: [hataEmbed(tr('err_mention', { usage: `${config.prefix}${item.komut} @kişi [not]` }))] });
  if (hedef.id === message.author.id) return message.reply({ embeds: [hataEmbed(tr('err_self'))] });
  if (hedef.bot) return message.reply({ embeds: [hataEmbed(tr('err_bot'))] });

  const not = kod(args.slice(1).join(' '), 150);

  const dusen = await eko.coinDus(message.author.id, item.fiyat);
  if (!dusen) {
    const k = await eko.hesapGetir(message.author.id);
    return message.reply({ embeds: [hataEmbed(tr('err_money', { coin: eko.sayi(k.coin) }) + `\n(${item.emoji} ${eko.sayi(item.fiyat)} 🪙)`)] });
  }

  await Kullanici.findOneAndUpdate({ userId: hedef.id }, { $inc: { populerlik: item.puan } }, { upsert: true, setDefaultsOnInsert: true });
  const gonderen = await Kullanici.findOneAndUpdate({ userId: message.author.id }, { $inc: { [item.alan]: 1 } }, { returnDocument: 'after' });
  const genel = await Istatistik.findOneAndUpdate({ anahtar: tur }, { $inc: { deger: 1 } }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });

  const embed = new EmbedBuilder()
    .setColor('#3498DB')
    .setAuthor({ name: `${client.user.username} | Popülerlik`, iconURL: client.user.displayAvatarURL() })
    .setDescription(
      `${item.emoji} • ${item.mesaj}\n🤖 • ${hedef} adlı kullanıcıya **${item.puan}** popülerlik ekledim!\n` +
      `📝 • \`${config.prefix}hesap-bilgi\` yazarak hesabına bakabilirsin`
    )
    .addFields(
      { name: `• ${tr('lbl_sender')}`, value: `${message.author}`, inline: false },
      { name: `${item.emoji} • ${item.toplamAd}`, value: `${gonderen ? gonderen[item.alan] : 1}`, inline: false },
      { name: `• ${tr('lbl_receiver')}`, value: `${hedef}`, inline: false },
      { name: `✏️ • ${tr('lbl_note')}`, value: not || tr('no_note'), inline: false }
    )
    .setFooter({ text: `${client.user.username} genelinde toplam ${genel.deger} ${item.genelAd} gönderildi!` });
  return message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
}

module.exports = { ITEMLER, gonder };
