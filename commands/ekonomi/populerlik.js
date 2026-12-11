const { EmbedBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi');
const { ITEMLER } = require('../../utils/populerlik');

module.exports.run = async (client, message, args, config) => {
  const k = await eko.hesapGetir(message.author.id);
  const satirlar = Object.values(ITEMLER).map((i) => `${i.emoji} • \`${config.prefix}${i.komut}\`\n> **${eko.sayi(i.fiyat)}** 🪙  →  +${i.puan} popülerlik`).join('\n\n');

  const embed = new EmbedBuilder()
    .setColor('#3498DB')
    .setAuthor({ name: `${client.user.username} | Market`, iconURL: client.user.displayAvatarURL() })
    .setDescription(
      `● Herhangi bir popülerlik eşyası seçin.\n● Her popülerlik ürünün farklı ödülleri vardır!\n\n` +
      `• Çok mu karışık yardım al!\n• Örnek: \`${config.prefix}gül-gönder @kişi\`\n• Paran: \`${eko.sayi(k.coin)}\`\n\n${satirlar}`
    )
    .setFooter({ text: `${message.author.tag} Kullandı!` });
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
