const { EmbedBuilder } = require('discord.js');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const g = message.guild;
  const embed = new EmbedBuilder()
    .setColor('#5865F2')
    .setTitle(g.name)
    .setThumbnail(g.iconURL({ size: 256 }) || null)
    .addFields(
      { name: tr('yn_si_owner'), value: `<@${g.ownerId}>`, inline: true },
      { name: tr('yn_si_members'), value: String(g.memberCount), inline: true },
      { name: tr('yn_si_created'), value: `<t:${Math.floor(g.createdTimestamp / 1000)}:D>`, inline: true },
      { name: tr('yn_si_channels'), value: String(g.channels.cache.size), inline: true },
      { name: tr('yn_si_roles'), value: String(g.roles.cache.size), inline: true },
      { name: tr('yn_si_emojis'), value: String(g.emojis.cache.size), inline: true },
    )
    .setFooter({ text: `ID: ${g.id}` });
  return message.reply({ embeds: [embed] });
};
