const { EmbedBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi');
const { kullaniciBul } = require('../../utils/yardimci');

module.exports.run = async (client, message, args, config) => {
  const hedef = (await kullaniciBul(client, args[0])) || message.author;
  const k = await eko.hesapGetir(hedef.id);
  const gerekli = eko.xpGerekli(k.seviye);
  const doluluk = Math.min(10, Math.floor((k.xp / gerekli) * 10));
  const cubuk = '🟦'.repeat(doluluk) + '⬛'.repeat(10 - doluluk);
  const rutbe = eko.rutbeBul(k.seviye);

  const embed = new EmbedBuilder()
    .setColor('#9B59B6')
    .setAuthor({ name: `${hedef.username} — Seviye Kartı`, iconURL: hedef.displayAvatarURL() })
    .setThumbnail(hedef.displayAvatarURL({ size: 256 }))
    .addFields(
      { name: '⬆️ Seviye', value: `${k.seviye}`, inline: true },
      { name: `${rutbe.emoji} Rütbe`, value: eko.rutbeAdi(rutbe, client.user.username), inline: true },
      { name: '🪙 Coin', value: eko.sayi(k.coin), inline: true },
      { name: `🔮 XP  (${eko.sayi(k.xp)} / ${eko.sayi(gerekli)})`, value: `${cubuk}  %${Math.floor((k.xp / gerekli) * 100)}` }
    );
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
