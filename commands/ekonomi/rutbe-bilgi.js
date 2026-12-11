const { EmbedBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi');
const { uyariEmbed } = require('../../utils/yardimci');

module.exports.run = async (client, message, args, config) => {
  const n = parseInt(args[0], 10);
  const r = eko.RUTBELER[n - 1];
  if (!r) return message.reply({ embeds: [uyariEmbed(`⚠️ Kullanım: \`${config.prefix}rütbe-bilgi <1-${eko.RUTBELER.length}>\``)] });

  const k = await eko.hesapGetir(message.author.id);
  const embed = new EmbedBuilder()
    .setColor('#3498DB')
    .setAuthor({ name: `${client.user.username} | Rütbe Bilgisi`, iconURL: client.user.displayAvatarURL() })
    .setDescription(`${r.emoji} **${eko.rutbeAdi(r, client.user.username)}**`)
    .addFields(
      { name: '⬆️ Gereken Seviye', value: `${r.seviye}`, inline: true },
      { name: '🎁 Rütbe Ödülü', value: r.seviye > 1 ? `${eko.sayi(eko.rutbeOdulu(r))} 🪙` : '—', inline: true },
      { name: '📌 Durumun', value: k.seviye >= r.seviye ? '✅ Bu rütbeye ulaştın' : `🔒 ${r.seviye - k.seviye} seviye kaldı`, inline: true }
    );
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
