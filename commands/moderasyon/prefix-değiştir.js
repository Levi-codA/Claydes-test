const { PermissionsBitField } = require('discord.js');
const Sunucu = require('../../models/Sunucu');
const { hataEmbed, uyariEmbed, basariEmbed, kod } = require('../../utils/yardimci');

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed('❌ Bu komutu kullanmak için Yönetici olmalısın.')] });
  }

  const yeniPrefix = args[0];
  if (!yeniPrefix) {
    return message.reply({ embeds: [uyariEmbed(
      `⚠️ Kullanım: \`${config.prefix}prefix-değiştir <yeni_prefix>\`\nÖrnek: \`${config.prefix}prefix-değiştir Claydes!\`\n` +
      `Varsayılana dönmek için: \`${config.prefix}prefix-değiştir sıfırla\``
    )] });
  }

  // Varsayılan prefix'e (config.json) dön
  if (['sıfırla', 'sifirla', 'reset'].includes(yeniPrefix.toLowerCase())) {
    await Sunucu.findOneAndUpdate({ guildId: message.guild.id }, { $set: { prefix: null } }, { upsert: true });
    return message.reply({ embeds: [basariEmbed('✅ Prefix varsayılana döndürüldü. Artık varsayılan prefix ile kullanabilirsiniz.')] });
  }

  if (yeniPrefix.length > 5) {
    return message.reply({ embeds: [hataEmbed('❌ Prefix 5 karakterden uzun olamaz.')] });
  }

  await Sunucu.findOneAndUpdate(
    { guildId: message.guild.id },
    { $set: { prefix: yeniPrefix } },
    { upsert: true }
  );

  message.reply({ embeds: [basariEmbed(`✅ Bu sunucunun prefixi başarıyla **${kod(yeniPrefix, 5)}** olarak değiştirildi. Artık komutları bu prefix ile kullanabilirsiniz.`)] });
};
