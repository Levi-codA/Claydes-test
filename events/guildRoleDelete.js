const { EmbedBuilder } = require('discord.js');
const { logGonder } = require('../utils/log');
const { kod } = require('../utils/yardimci');

module.exports = {
  name: 'guildRoleDelete',
  async execute(client, role) {
    const embed = new EmbedBuilder()
      .setColor('#ED4245')
      .setAuthor({ name: '🗑️ Rol Silindi', iconURL: role.guild.iconURL() || client.user.displayAvatarURL() })
      .setDescription(`Sunucudan bir rol silindi: ~~${kod(role.name, 100)}~~\n\n> **Rol ID:** \`${role.id}\``)
      .setFooter({ text: `Rol: ${kod(role.name, 100)}`, iconURL: client.user.displayAvatarURL() })
      .setTimestamp();
    await logGonder(role.guild, embed);
  },
};
