const { kart } = require('../../utils/core/stil');

module.exports.run = async (client, message, args, config) => {
  const ping = Math.max(0, Math.round(client.ws.ping));
  const renk = ping < 150 ? '#2ECC71' : ping < 400 ? '#F59E0B' : '#E74C3C';
  const embed = kart(client, 'Ping', renk).setDescription(`## 🏓 ${ping}ms\n${config.t('gen_ping_desc', { ms: ping })}`);
  return message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
