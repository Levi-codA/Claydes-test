const { EmbedBuilder } = require('discord.js');
const { logGonder } = require('../utils/log');
const { kod } = require('../utils/yardimci');

module.exports = {
  name: 'messageDelete',
  async execute(client, message) {
    if (!message.guild) return;
    if (message.author && message.author.bot) return; // Bot mesajlarını yoksay (Hayalet ping için)

    const yazar = message.author;
    const embed = new EmbedBuilder()
      .setColor('#ED4245')
      .setAuthor({ name: '🗑️ Mesaj Silindi', iconURL: message.guild.iconURL() || client.user.displayAvatarURL() })
      .setDescription(
        `**${yazar ? kod(yazar.tag, 100) : 'Bilinmeyen Kullanıcı'}** tarafından **${message.channel}** kanalına gönderilen bir mesaj silindi.\n\n` +
        `> **Silinen Mesaj:**\n\`\`\`${kod(message.content, 1500) || 'Mesaj içeriği önbellekte yok (Resim/Dosya veya eski mesaj olabilir)'}\`\`\``
      )
      .addFields(
        { name: '👤 Kullanıcı', value: `${yazar ? yazar : 'Bilinmiyor'}\n(\`${yazar ? yazar.id : 'ID Yok'}\`)`, inline: true },
        { name: '📌 Kanal', value: `${message.channel}\n(\`${message.channel.id}\`)`, inline: true }
      )
      .setFooter({ text: `Mesaj ID: ${message.id}`, iconURL: client.user.displayAvatarURL() })
      .setTimestamp();

    if (yazar) embed.setThumbnail(yazar.displayAvatarURL());
    await logGonder(message.guild, embed);
  },
};
