const { EmbedBuilder } = require('discord.js');
const { kullaniciBul } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  const kisi = (await kullaniciBul(client, args[0])) || message.author;
  const url = kisi.displayAvatarURL({ size: 1024 });
  const embed = new EmbedBuilder()
    .setColor('#5865F2')
    .setTitle(config.t('yn_av_title', { ad: kisi.username }))
    .setDescription(`[${config.t('yn_av_open')}](${url})`)
    .setImage(url);
  return message.reply({ embeds: [embed] });
};
