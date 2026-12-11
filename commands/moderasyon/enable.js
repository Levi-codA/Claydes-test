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
    return message.reply({ embeds: [uyariEmbed(`⚠️ Kullanım: \`${config.prefix}enable <komut_ismi>\` veya \`${config.prefix}enable all\``)] });
  }

  const hedefKomut = girilen === 'all' ? 'all' : (ALIAS[girilen] || girilen);
  if (hedefKomut !== 'all' && !client.commands.has(hedefKomut)) {
    return message.reply({ embeds: [hataEmbed(`❌ **${kod(girilen, 50)}** adında geçerli bir komut bulunamadı!`)] });
  }

  const db = oku();
  const sid = message.guild.id;
  const kid = message.channel.id;

  if (!db[sid] || !db[sid][kid] || (!db[sid][kid].includes(hedefKomut) && !db[sid][kid].includes(girilen))) {
    return message.reply({ embeds: [uyariEmbed(`⚠️ **${hedefKomut}** komutu bu kanalda zaten açık.`)] });
  }

  // Hem gerçek adı hem de eski kayıtlarda takma adla yazılmış halini kaldır
  db[sid][kid] = db[sid][kid].filter((k) => k !== hedefKomut && k !== girilen);
  if (db[sid][kid].length === 0) delete db[sid][kid];
  if (Object.keys(db[sid]).length === 0) delete db[sid];
  yaz(db);

  const mesaj = hedefKomut === 'all'
    ? 'Bu kanalda **tüm bot komutları** tekrar aktif edildi.'
    : `Bu kanalda **${hedefKomut}** komutu tekrar aktif edildi.`;

  message.reply({ embeds: [basariEmbed(`✅ ${mesaj}`)] });
};
