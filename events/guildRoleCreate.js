const { EmbedBuilder } = require('discord.js');
const { logGonder } = require('../utils/log');
const { kod } = require('../utils/yardimci');

module.exports = {
  name: 'guildRoleCreate',
  async execute(client, role) {
    const embed = new EmbedBuilder()
      .setColor('#2ECC71')
      .setAuthor({ name: '🛡️ Rol Oluşturuldu', iconURL: role.guild.iconURL() || client.user.displayAvatarURL() })
      .setDescription(`Sunucuda yeni bir rol oluşturuldu: ${role}\n\n> **Rol Rengi:** \`${role.hexColor}\`\n> **Rol ID:** \`${role.id}\``)
      .setFooter({ text: `Rol: ${kod(role.name, 100)}`, iconURL: client.user.displayAvatarURL() })
      .setTimestamp();
    await logGonder(role.guild, embed);
  },
};
