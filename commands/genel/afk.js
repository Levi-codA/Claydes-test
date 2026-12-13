const { EmbedBuilder } = require('discord.js');
const AFK = require('../../utils/genel/afk');
const { kisalt } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const sebep = kisalt(args.join(' ') || tr('yn_afk_noreason'), 200);
  AFK.ayarla(message.guild.id, message.author.id, sebep);
  const embed = new EmbedBuilder().setColor('#F59E0B').setDescription(tr('yn_afk_set', { user: `${message.author}`, sebep }));
  return message.reply({ embeds: [embed], allowedMentions: { parse: [], repliedUser: false } });
};
