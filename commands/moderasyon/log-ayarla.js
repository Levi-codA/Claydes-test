const { EmbedBuilder, PermissionsBitField, ChannelType } = require('discord.js');
const Sunucu = require('../../models/Sunucu');
const { hataEmbed, uyariEmbed, basariEmbed } = require('../../utils/yardimci');

// Log sistemi: silinen/düzenlenen mesajlar, kanal ve rol oluşturma/silme olayları bu kanala yazılır.
module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed('❌ Bu komutu kullanmak için Yönetici olmalısın.')] });
  }

  const sunucu = await Sunucu.findOne({ guildId: message.guild.id }).lean();

  // Log sistemini kapat
  if (['kapat', 'sil', 'sıfırla', 'sifirla'].includes(args[0]?.toLowerCase())) {
    await Sunucu.findOneAndUpdate({ guildId: message.guild.id }, { $set: { logKanalId: null } }, { upsert: true });
    return message.reply({ embeds: [basariEmbed('✅ **Log sistemi** kapatıldı.')] });
  }

  const kanal = message.mentions.channels.first();
  if (!kanal) {
    const mevcut = sunucu?.logKanalId ? `<#${sunucu.logKanalId}>` : '`Ayarlanmadı`';
    return message.reply({ embeds: [uyariEmbed(
      `⚠️ Kullanım: \`${config.prefix}log-ayarla #kanal\`\nKapatmak için: \`${config.prefix}log-ayarla kapat\`\n\n**Şu anki log kanalı:** ${mevcut}`
    )] });
  }
  if (kanal.type !== ChannelType.GuildText) {
    return message.reply({ embeds: [hataEmbed('❌ Lütfen geçerli bir metin kanalı etiketleyin.')] });
  }

  const izinler = kanal.permissionsFor(message.guild.members.me);
  if (!izinler?.has([PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.EmbedLinks])) {
    return message.reply({ embeds: [hataEmbed(`❌ ${kanal} kanalında **Kanalı Gör**, **Mesaj Gönder** ve **Bağlantı Yerleştir** yetkilerim olmalı.`)] });
  }

  await Sunucu.findOneAndUpdate({ guildId: message.guild.id }, { $set: { logKanalId: kanal.id } }, { upsert: true });

  await kanal.send({ embeds: [new EmbedBuilder().setColor('Green').setDescription('✅ Bu kanal **log kanalı** olarak ayarlandı. Silinen/düzenlenen mesajlar, kanal ve rol değişiklikleri buraya yazılacak.')] }).catch(() => {});
  message.reply({ embeds: [basariEmbed(`✅ Log kanalı ${kanal} olarak ayarlandı!`)] });
};
