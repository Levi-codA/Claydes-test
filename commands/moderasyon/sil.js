const { EmbedBuilder, PermissionsBitField } = require('discord.js');
const { hataEmbed, uyariEmbed } = require('../../utils/yardimci');

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
    return message.reply({ embeds: [hataEmbed('❌ Bu komutu kullanmak için **Mesajları Yönet** yetkisine sahip olmalısın.')] });
  }
  if (!message.channel.permissionsFor(message.guild.members.me)?.has(PermissionsBitField.Flags.ManageMessages)) {
    return message.reply({ embeds: [hataEmbed('❌ Bu kanalda **Mesajları Yönet** yetkim yok.')] });
  }

  const miktar = parseInt(args[0], 10);
  if (isNaN(miktar) || miktar < 1 || miktar > 100) {
    return message.reply({ embeds: [uyariEmbed(`⚠️ Lütfen 1 ile 100 arasında bir sayı girin. Kullanım: \`${config.prefix}sil <miktar>\``)] });
  }

  try {
    await message.delete().catch(() => {}); // komut mesajını sayıma katma
    const silinen = await message.channel.bulkDelete(miktar, true);

    const msg = await message.channel.send({ embeds: [new EmbedBuilder().setColor('Green').setDescription(`🧹 Başarıyla **${silinen.size}** adet mesaj silindi.`)] });
    setTimeout(() => msg.delete().catch(() => {}), 3000);
  } catch (error) {
    console.error('[SİL]', error.message);
    message.channel.send({ embeds: [hataEmbed('❌ 14 günden eski mesajları silemem veya bir hata oluştu.')] }).catch(() => {});
  }
};
