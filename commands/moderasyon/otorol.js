const { PermissionsBitField } = require('discord.js');
const Sunucu = require('../../models/Sunucu');
const { hataEmbed } = require('../../utils/yardimci');
const { otorolPanel } = require('../../utils/otorolPanel');

module.exports.run = async (client, message) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed('❌ Yönetici olmalısın.')] });
  }

  const sunucu = (await Sunucu.findOne({ guildId: message.guild.id }).lean()) || { otoRoller: [], otoRolLogKanalId: null };
  message.reply(otorolPanel(sunucu));
};
