const { EmbedBuilder } = require('discord.js');
const Kullanici = require('../../models/Kullanici');
const eko = require('../../utils/ekonomi');
const { normalize } = require('../../utils/yardimci');

const TURLER = {
  coin: { alan: 'coin', baslik: '🪙 En Zenginler', yaz: (k) => `${eko.sayi(k.coin)} 🪙` },
  seviye: { alan: 'seviye', baslik: '⬆️ En Yüksek Seviyeler', yaz: (k) => `Seviye ${k.seviye}` },
  populerlik: { alan: 'populerlik', baslik: '🦋 En Popülerler', yaz: (k) => `${eko.sayi(k.populerlik)} 🦋` },
};

module.exports.run = async (client, message, args, config) => {
  const girdi = normalize(args[0] || 'coin');
  const tur = TURLER[girdi === 'populer' ? 'populerlik' : girdi] || TURLER.coin;

  const ilk = await Kullanici.find({ [tur.alan]: { $gt: tur.alan === 'seviye' ? 1 : 0 } }).sort({ [tur.alan]: -1, xp: -1 }).limit(10);
  if (ilk.length === 0) return message.reply('📭 Henüz sıralamada kimse yok.');

  const madalya = ['🥇', '🥈', '🥉'];
  const satirlar = await Promise.all(ilk.map(async (k, i) => {
    const u = await client.users.fetch(k.userId).catch(() => null);
    return `${madalya[i] || `**${i + 1}.**`} ${u ? u.username : `\`${k.userId}\``} — ${tur.yaz(k)}`;
  }));

  const embed = new EmbedBuilder()
    .setColor('#F1C40F')
    .setTitle(tur.baslik)
    .setDescription(satirlar.join('\n'))
    .setFooter({ text: `${config.prefix}liderlik <coin | seviye | popülerlik>` });
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
