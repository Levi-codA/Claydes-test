const { EmbedBuilder, version } = require('discord.js');

function sureYaz(ms) {
  const toplamDakika = Math.floor((ms || 0) / 1000 / 60);
  const gun = Math.floor(toplamDakika / 1440);
  const saat = Math.floor((toplamDakika % 1440) / 60);
  const dakika = toplamDakika % 60;
  return [gun && `${gun} gün`, saat && `${saat} saat`, `${dakika} dakika`].filter(Boolean).join(' ');
}

module.exports.run = async (client, message) => {
  const kullanici = client.guilds.cache.reduce((a, g) => a + (g.memberCount || 0), 0);

  const embed = new EmbedBuilder()
    .setColor('#5865F2')
    .setAuthor({ name: `${client.user.username} — Bot Bilgileri`, iconURL: client.user.displayAvatarURL() })
    .setThumbnail(client.user.displayAvatarURL({ size: 256 }))
    .addFields(
      { name: '📊 Sunucu Sayısı', value: `\`${client.guilds.cache.size}\``, inline: true },
      { name: '👥 Kullanıcı Sayısı', value: `\`${kullanici.toLocaleString('tr-TR')}\``, inline: true },
      { name: '⌨️ discord.js Sürümü', value: `\`v${version}\``, inline: true },
      { name: '⏱️ Çalışma Süresi', value: `\`${sureYaz(client.uptime)}\``, inline: true }
    )
    .setFooter({ text: client.user.username, iconURL: client.user.displayAvatarURL() })
    .setTimestamp();

  message.reply({ embeds: [embed] });
};
