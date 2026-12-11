const { EmbedBuilder } = require('discord.js');

module.exports.run = async (client, message) => {
  const ping = client.ws.ping;
  
  const embed = new EmbedBuilder()
    .setColor('#5865F2')
    .setTitle('🏓 Pong!')
    .setDescription(`Botun anlık gecikme süresi: **${ping}ms**`)
    .setFooter({ text: client.user.username, iconURL: client.user.displayAvatarURL() });

  message.reply({ embeds: [embed] });
};