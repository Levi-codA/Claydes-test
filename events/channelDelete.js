const { EmbedBuilder, ChannelType } = require('discord.js');
const { logGonder } = require('../utils/log');
const { kod } = require('../utils/yardimci');

module.exports = {
  name: 'channelDelete',
  async execute(client, channel) {
    if (!channel.guild) return;
    const embed = new EmbedBuilder()
      .setColor('#ED4245')
      .setAuthor({ name: '🔥 Kanal Silindi', iconURL: channel.guild.iconURL() || client.user.displayAvatarURL() })
      .setDescription(`Sunucudan bir kanal silindi: ~~${kod(channel.name, 100)}~~\n\n> **Kanal Türü:** \`${ChannelType[channel.type] ?? channel.type}\`\n> **Kanal ID:** \`${channel.id}\``)
      .setFooter({ text: `Kanal: ${kod(channel.name, 100)}`, iconURL: client.user.displayAvatarURL() })
      .setTimestamp();
    await logGonder(channel.guild, embed);
  },
};
