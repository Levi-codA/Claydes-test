const { EmbedBuilder } = require('discord.js');
const { logGonder } = require('../utils/log');
const { kod } = require('../utils/yardimci');

module.exports = {
  name: 'messageUpdate',
  async execute(client, oldMessage, newMessage) {
    try {
      if (newMessage.partial) newMessage = await newMessage.fetch();
    } catch { return; }

    if (!newMessage.guild || !newMessage.content) return;
    if (oldMessage.content === newMessage.content) return;
    if (!newMessage.author || newMessage.author.bot) return;

    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setAuthor({ name: '✏️ Mesaj Düzenlendi', iconURL: newMessage.guild.iconURL() || client.user.displayAvatarURL() })
      .setThumbnail(newMessage.author.displayAvatarURL())
      .setDescription(
        `**${kod(newMessage.author.tag, 100)}** tarafından **${newMessage.channel}** kanalındaki bir mesaj düzenlendi.\n\n` +
        `> **Eski Hali:**\n\`\`\`${kod(oldMessage.content, 900) || 'Önbellekte yok'}\`\`\`\n` +
        `> **Yeni Hali:**\n\`\`\`${kod(newMessage.content, 900)}\`\`\``
      )
      .addFields(
        { name: '👤 Kullanıcı', value: `${newMessage.author}`, inline: true },
        { name: '📌 Kanal', value: `${newMessage.channel}`, inline: true },
        { name: '🔗 Bağlantı', value: `[Mesaja Git](${newMessage.url})`, inline: true }
      )
      .setFooter({ text: `Mesaj ID: ${newMessage.id}`, iconURL: client.user.displayAvatarURL() })
      .setTimestamp();

    await logGonder(newMessage.guild, embed);
  },
};
