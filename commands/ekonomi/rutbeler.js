const { EmbedBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi');

module.exports.run = async (client, message, args, config) => {
  const k = await eko.hesapGetir(message.author.id);
  const liste = eko.RUTBELER.map((r, i) => `**${i + 1}** ${r.emoji} \`${eko.rutbeAdi(r, client.user.username)}\`\n\`${r.seviye} LVL\` ⬆️`).join('\n');

  const embed = new EmbedBuilder()
    .setColor('#3498DB')
    .setAuthor({ name: `${client.user.username} | Hesap`, iconURL: client.user.displayAvatarURL() })
    .setDescription(`🤖 • İşte rütbeler ekranı!\n📖 • Örnek komut: \`${config.prefix}rütbe-bilgi 1\`\n✏️ • Bazı rütbeler destek sunucusunda rol kazandırır!\n\n${liste}`)
    .setFooter({ text: `Senin seviyen: ${k.seviye} • ${message.author.tag} Kullandı!` });
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
