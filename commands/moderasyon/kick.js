const { EmbedBuilder, PermissionsBitField } = require('discord.js');
const { hataEmbed, uyariEmbed, kod, kisalt, uyeBul } = require('../../utils/yardimci');

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.KickMembers)) {
    return message.reply({ embeds: [hataEmbed('❌ Bu komutu kullanmak için **Üyeleri At** yetkisine sahip olmalısın.')] });
  }
  if (!message.guild.members.me.permissions.has(PermissionsBitField.Flags.KickMembers)) {
    return message.reply({ embeds: [hataEmbed('❌ Benim **Üyeleri At** yetkim yok.')] });
  }

  const uye = await uyeBul(message, args[0]);
  if (!uye) {
    return message.reply({ embeds: [uyariEmbed(`⚠️ Kullanım: \`${config.prefix}kick @üye [sebep]\``)] });
  }
  if (uye.id === message.author.id) return message.reply({ embeds: [hataEmbed('❌ Kendini atamazsın.')] });
  if (uye.id === client.user.id) return message.reply({ embeds: [hataEmbed('❌ Kendimi atamam.')] });

  const sunucuSahibi = message.guild.ownerId === message.author.id;
  if (!sunucuSahibi && uye.roles.highest.position >= message.member.roles.highest.position) {
    return message.reply({ embeds: [hataEmbed('❌ Bu üyenin rolü seninkine eşit veya senden yüksek, onu atamazsın.')] });
  }
  if (!uye.kickable) {
    return message.reply({ embeds: [hataEmbed('❌ Bu üyeyi atamıyorum (Yetkim yetmiyor veya üye benden üstün).')] });
  }

  const sebep = kisalt(args.slice(1).join(' ') || 'Sebep belirtilmedi.', 400);

  try {
    await uye.send({ embeds: [new EmbedBuilder().setColor('Orange').setTitle(`👢 ${message.guild.name} sunucusundan atıldınız`).setDescription(`**Sebep:** ${sebep}`)] });
  } catch (e) { /* DM kapalı olabilir */ }

  try {
    await uye.kick(kisalt(`${sebep} | Yetkili: ${message.author.tag}`, 500));
  } catch (err) {
    console.error('[KICK]', err.message);
    return message.reply({ embeds: [hataEmbed('❌ Üye atılırken bir hata oluştu.')] });
  }

  const kickEmbed = new EmbedBuilder()
    .setColor('#FEE75C')
    .setAuthor({ name: 'Kullanıcı Sunucudan Atıldı', iconURL: client.user.displayAvatarURL() })
    .setThumbnail(uye.user.displayAvatarURL())
    .addFields(
      { name: '👢 Atılan Üye', value: `${kod(uye.user.tag, 100)} (\`${uye.id}\`)`, inline: true },
      { name: '👮 Yetkili', value: `${message.author}`, inline: true },
      { name: '📝 Sebep', value: `\`\`\`${kod(sebep, 400)}\`\`\`` }
    )
    .setFooter({ text: message.guild.name, iconURL: message.guild.iconURL() || undefined })
    .setTimestamp();

  message.reply({ embeds: [kickEmbed] });
};
