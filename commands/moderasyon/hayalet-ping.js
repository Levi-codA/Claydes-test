const { PermissionsBitField, ChannelType } = require('discord.js');
const Sunucu = require('../../models/Sunucu');
const { hataEmbed, uyariEmbed, basariEmbed } = require('../../utils/yardimci');

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed('❌ Bu komutu kullanmak için Yönetici olmalısın.')] });
  }

  // Sistemi kapat
  if (['kapat', 'sil', 'sıfırla', 'sifirla'].includes(args[0]?.toLowerCase())) {
    await Sunucu.findOneAndUpdate({ guildId: message.guild.id }, { $set: { hayaletPingKanalId: null } }, { upsert: true });
    return message.reply({ embeds: [basariEmbed('✅ **Hayalet Ping** sistemi kapatıldı.')] });
  }

  const kanal = message.mentions.channels.first();
  if (!kanal) {
    return message.reply({ embeds: [uyariEmbed(`⚠️ Kullanım: \`${config.prefix}hayalet-ping #kanal\`\nKapatmak için: \`${config.prefix}hayalet-ping kapat\``)] });
  }
  if (kanal.type !== ChannelType.GuildText) {
    return message.reply({ embeds: [hataEmbed('❌ Lütfen geçerli bir metin kanalı etiketleyin.')] });
  }
  if (!kanal.permissionsFor(message.guild.members.me)?.has(PermissionsBitField.Flags.SendMessages)) {
    return message.reply({ embeds: [hataEmbed(`❌ ${kanal} kanalında mesaj gönderme yetkim yok.`)] });
  }

  await Sunucu.findOneAndUpdate(
    { guildId: message.guild.id },
    { $set: { hayaletPingKanalId: kanal.id } },
    { upsert: true }
  );

  message.reply({ embeds: [basariEmbed(`✅ **Hayalet Ping** sistemi ${kanal} kanalı için ayarlandı.\n\nSunucuya yeni biri katıldığında bot o kanala kişiyi etiketleyip mesajı silecek.`)] });
};
