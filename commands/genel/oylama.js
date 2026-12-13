const { EmbedBuilder } = require('discord.js');
const { uyariEmbed, kisalt } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const soru = kisalt(args.join(' '), 1000);
  if (!soru) return message.reply({ embeds: [uyariEmbed(tr('yn_poll_usage', { p: config.prefix }))] });

  const embed = new EmbedBuilder()
    .setColor('#5865F2')
    .setAuthor({ name: message.author.username, iconURL: message.author.displayAvatarURL() })
    .setTitle(tr('yn_poll_title'))
    .setDescription(soru)
    .setTimestamp();
  const msg = await message.channel.send({ embeds: [embed] });
  for (const tepki of ['👍', '👎']) await msg.react(tepki).catch(() => {});
};
