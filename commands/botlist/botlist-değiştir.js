const { EmbedBuilder, PermissionsBitField, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Sunucu = require('../../models/Sunucu');

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription('❌ Bu komutu kullanmak için Yönetici olmalısın.')] });
  }

  let sunucu = await Sunucu.findOne({ guildId: message.guild.id });
  if (!sunucu || !sunucu.botlist || !sunucu.botlist.basvuruKanalId) {
    return message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription(`❌ Botlist sistemi kurulu değil. Önce \`${config.prefix}botlist-kur\` kullanın.`)] });
  }

  const embed = new EmbedBuilder()
    .setColor('#F1C40F')
    .setTitle('🛠️ Botlist Yönetim Paneli')
    .setDescription(`Aşağıda botlist sisteminizin mevcut ayarları bulunmaktadır.\n\n` +
                    `⟩ **Başvuru Kanalı:**\n${sunucu.botlist.basvuruKanalId ? `<#${sunucu.botlist.basvuruKanalId}>` : '`Belirlenmedi`'}\n\n` +
                    `⟩ **Yetkili Kanalı:**\n${sunucu.botlist.yetkiliKanalId ? `<#${sunucu.botlist.yetkiliKanalId}>` : '`Belirlenmedi`'}\n\n` +
                    `⟩ **Yetkili Rolü:**\n${sunucu.botlist.gelistiriciRolId ? `<@&${sunucu.botlist.gelistiriciRolId}>` : '`Belirlenmedi`'}\n\n` +
                    `⟩ **Bota Verilecek Rol:**\n${sunucu.botlist.botlarRolId ? `<@&${sunucu.botlist.botlarRolId}>` : '`Belirlenmedi`'}\n\n` +
                    `**Sistem Durumu:** ${sunucu.botlist.aktifMi !== false ? '🟢 Açık' : '🔴 Kapalı'}`);

  // Butonlar
  const butonlar = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('botlist_mesaj_gonder').setLabel('Başvuru Mesajı Gönder').setEmoji('📩').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('botlist_durum_degistir').setLabel(sunucu.botlist.aktifMi !== false ? 'Sistemi Kapat' : 'Sistemi Aç').setEmoji(sunucu.botlist.aktifMi !== false ? '🔴' : '🟢').setStyle(sunucu.botlist.aktifMi !== false ? ButtonStyle.Danger : ButtonStyle.Success),
    new ButtonBuilder().setCustomId('botlist_yeniden_kur').setLabel('Yeniden Kur').setEmoji('🔄').setStyle(ButtonStyle.Secondary)
  );

  return message.channel.send({ embeds: [embed], components: [butonlar] });
};