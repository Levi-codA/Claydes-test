const { PermissionsBitField } = require('discord.js');
const { hataEmbed, uyariEmbed, basariEmbed, kod } = require('../../utils/yardimci');
const { ALIAS } = require('../../utils/alias');
const { oku, yaz } = require('../../utils/kapaliKomutlar');

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed('❌ Bu komutu kullanmak için Yönetici olmalısın.')] });
  }

  const girilen = args[0]?.toLowerCase();
  if (!girilen) {
    return message.reply({ embeds: [uyariEmbed(`⚠️ Kullanım: \`${config.prefix}disable <komut_ismi>\` veya \`${config.prefix}disable all\`\nÖrnek: \`${config.prefix}disable ship\``)] });
  }

  // Takma adı gerçek komut adına çevir (yardım -> yardim); komut gerçekten var mı kontrol et
  const hedefKomut = girilen === 'all' ? 'all' : (ALIAS[girilen] || girilen);
  if (hedefKomut !== 'all' && !client.commands.has(hedefKomut)) {
    return message.reply({ embeds: [hataEmbed(`❌ **${kod(girilen, 50)}** adında geçerli bir komut bulunamadı! Lütfen komut ismini doğru yazdığınızdan emin olun.`)] });
  }
  if (['disable', 'enable'].includes(hedefKomut)) {
    return message.reply({ embeds: [hataEmbed('❌ Bu komut kapatılamaz.')] });
  }

  const db = oku();
  if (!db[message.guild.id]) db[message.guild.id] = {};
  if (!db[message.guild.id][message.channel.id]) db[message.guild.id][message.channel.id] = [];

  if (db[message.guild.id][message.channel.id].includes(hedefKomut)) {
    return message.reply({ embeds: [uyariEmbed(`⚠️ **${hedefKomut}** komutu bu kanalda zaten kapalı!`)] });
  }

  db[message.guild.id][message.channel.id].push(hedefKomut);
  yaz(db);

  const mesaj = hedefKomut === 'all'
    ? 'Bu kanalda **tüm bot komutları** devre dışı bırakıldı.'
    : `Bu kanalda **${hedefKomut}** komutu devre dışı bırakıldı.`;

  message.reply({ embeds: [basariEmbed(`✅ ${mesaj}\n*(Tekrar açmak için \`${config.prefix}enable ${hedefKomut}\` kullanın)*`)] });
};
