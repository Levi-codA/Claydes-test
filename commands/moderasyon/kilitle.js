const { EmbedBuilder, PermissionsBitField } = require('discord.js');

module.exports.run = async (client, message, args, config) => {
  // Yetki kontrolü: Kanalları Yönet yetkisi olmalı
  if (!message.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
    return message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription('❌ Bu komutu kullanmak için **Kanalları Yönet** yetkisine sahip olmalısın.')] });
  }

  // Botun yetkisi var mı?
  if (!message.guild.members.me.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
    return message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription('❌ Benim **Kanalları Yönet** yetkim yok, bu yüzden kanalı kilitleyemem.')] });
  }

  const eylem = args[0]?.toLowerCase();

  // KİLİDİ AÇMA İŞLEMİ
  if (eylem === 'aç' || eylem === 'ac') {
    try {
      await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, {
        SendMessages: null // İzinleri varsayılana döndürür
      });
      
      const embed = new EmbedBuilder()
        .setColor('Green')
        .setTitle('🔓 Kanal Kilidi Açıldı')
        .setDescription(`Bu kanal ${message.author} tarafından tekrar mesaj gönderimine açıldı.`);
      return message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      return message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription('❌ Kanal kilidi açılırken bir hata oluştu.')] });
    }
  }

  // KİLİTLEME İŞLEMİ (Eğer argüman yoksa veya farklı bir şey yazıldıysa)
  try {
    await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, {
      SendMessages: false // @everyone rolünün mesaj göndermesini kapat
    });

    const embed = new EmbedBuilder()
      .setColor('Red')
      .setTitle('🔒 Kanal Kilitlendi')
      .setDescription(`Bu kanal ${message.author} tarafından kilitlendi.\n**Sebep:** Yetkililer tarafından kilitlendi.\n\n*Kilidi açmak için yetkililer \`${config.prefix}kilitle aç\` yazabilir.*`);
    
    message.reply({ embeds: [embed] });
  } catch (error) {
    console.error(error);
    message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription('❌ Kanal kilitlenirken bir hata oluştu.')] });
  }
};