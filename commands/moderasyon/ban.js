const { EmbedBuilder, PermissionsBitField } = require('discord.js');
const { hataEmbed, uyariEmbed, kod, kisalt, uyeBul } = require('../../utils/yardimci');

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.BanMembers)) {
    return message.reply({ embeds: [hataEmbed('❌ Bu komutu kullanmak için **Üyeleri Yasakla** yetkisine sahip olmalısın.')] });
  }
  if (!message.guild.members.me.permissions.has(PermissionsBitField.Flags.BanMembers)) {
    return message.reply({ embeds: [hataEmbed('❌ Benim **Üyeleri Yasakla** yetkim yok.')] });
  }

  const uye = await uyeBul(message, args[0]);
  if (!uye) {
    return message.reply({ embeds: [uyariEmbed(`⚠️ Kullanım: \`${config.prefix}ban @üye [sebep]\``)] });
  }
  if (uye.id === message.author.id) return message.reply({ embeds: [hataEmbed('❌ Kendini banlayamazsın.')] });
  if (uye.id === client.user.id) return message.reply({ embeds: [hataEmbed('❌ Kendimi banlayamam.')] });

  const sunucuSahibi = message.guild.ownerId === message.author.id;
  if (!sunucuSahibi && uye.roles.highest.position >= message.member.roles.highest.position) {
    return message.reply({ embeds: [hataEmbed('❌ Bu üyenin rolü seninkine eşit veya senden yüksek, onu banlayamazsın.')] });
  }
  if (!uye.bannable) {
    return message.reply({ embeds: [hataEmbed('❌ Bu üyeyi banlayamıyorum (Yetkim yetmiyor veya üye benden üstün).')] });
  }

  const sebep = kisalt(args.slice(1).join(' ') || 'Sebep belirtilmedi.', 400);

  // DM'i banlamadan ÖNCE gönder (banlandıktan sonra çoğu zaman ulaşmaz)
  try {
    await uye.send({ embeds: [new EmbedBuilder().setColor('Red').setTitle(`🔨 ${message.guild.name} sunucusundan yasaklandınız`).setDescription(`**Sebep:** ${sebep}`)] });
  } catch (e) { /* DM kapalı olabilir */ }

  try {
    await uye.ban({ reason: kisalt(`${sebep} | Yetkili: ${message.author.tag}`, 500) });
  } catch (err) {
    console.error('[BAN]', err.message);
    return message.reply({ embeds: [hataEmbed('❌ Üye banlanırken bir hata oluştu.')] });
  }

  const banEmbed = new EmbedBuilder()
    .setColor('#ED4245')
    .setAuthor({ name: 'Kullanıcı Yasaklandı', iconURL: client.user.displayAvatarURL() })
    .setThumbnail(uye.user.displayAvatarURL())
    .addFields(
      { name: '🔨 Yasaklanan Üye', value: `${kod(uye.user.tag, 100)} (\`${uye.id}\`)`, inline: true },
      { name: '👮 Yetkili', value: `${message.author}`, inline: true },
      { name: '📝 Sebep', value: `\`\`\`${kod(sebep, 400)}\`\`\`` }
    )
    .setFooter({ text: message.guild.name, iconURL: message.guild.iconURL() || undefined })
    .setTimestamp();

  message.reply({ embeds: [banEmbed] });
};
