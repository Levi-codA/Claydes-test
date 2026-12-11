const { EmbedBuilder, ChannelType } = require('discord.js');
const { logGonder } = require('../utils/log');
const { kod } = require('../utils/yardimci');

module.exports = {
  name: 'channelCreate',
  async execute(client, channel) {
    if (!channel.guild) return;
    const embed = new EmbedBuilder()
      .setColor('#2ECC71')
      .setAuthor({ name: '📁 Kanal Oluşturuldu', iconURL: channel.guild.iconURL() || client.user.displayAvatarURL() })
      .setDescription(`Sunucuda yeni bir kanal oluşturuldu: **${kod(channel.name, 100)}**\n\n> **Kanal Türü:** \`${ChannelType[channel.type] ?? channel.type}\`\n> **Kanal ID:** \`${channel.id}\``)
      .setFooter({ text: `Kanal: ${kod(channel.name, 100)}`, iconURL: client.user.displayAvatarURL() })
      .setTimestamp();
    await logGonder(channel.guild, embed);
  },
};
