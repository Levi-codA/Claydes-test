const { EmbedBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi');

module.exports.run = async (client, message, args, config) => {
  const k = await eko.hesapGetir(message.author.id);

  const liste = eko.KAZMALAR.map((t, i) =>
    `**${i + 1}. ${t.emoji} ${t.ad}**\n> 💰 Fiyat: **${eko.sayi(t.fiyat)}** 🪙 • 🔧 Kullanım: **${t.hak}**\n> ⛏️ Kazanç: ${eko.sayi(t.kazanc[0])} – ${eko.sayi(t.kazanc[1])} 🪙 • 🔮 XP: ${t.xp[0]}–${t.xp[1]}`
  ).join('\n\n');

  const envanter = k.kazmalar.filter((x) => x.kalan > 0).map((x) => {
    const t = eko.KAZMALAR.find((y) => y.id === x.id);
    return t ? `${t.emoji} ${t.ad}: **${x.kalan}** hak` : null;
  }).filter(Boolean);

  const embed = new EmbedBuilder()
    .setColor('#E67E22')
    .setAuthor({ name: `${client.user.username} | Kazma Market`, iconURL: client.user.displayAvatarURL() })
    .setDescription(`${liste}\n\n🛒 Satın almak için: \`${config.prefix}kazma-al <numara>\`\n⛏️ Kazmak için: \`${config.prefix}maden-kaz\``)
    .addFields({ name: '🎒 Kazmaların', value: envanter.join('\n') || '`Hiç kazman yok`' })
    .setFooter({ text: `Paran: ${eko.sayi(k.coin)}` });
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
