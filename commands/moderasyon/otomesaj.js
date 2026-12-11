const { PermissionsBitField } = require('discord.js');
const Sunucu = require('../../models/Sunucu');
const { hataEmbed, uyariEmbed, basariEmbed, kod, kisalt } = require('../../utils/yardimci');

const MAX_OTOMESAJ = 50;

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed('❌ Bu komutu kullanmak için Yönetici olmalısın.')] });
  }

  const p = config.prefix;
  const islem = args[0]?.toLowerCase();

  // --- LİSTE ---
  if (islem === 'liste') {
    const sunucu = await Sunucu.findOne({ guildId: message.guild.id }).lean();
    const liste = sunucu?.autoResponses || [];
    if (liste.length === 0) return message.reply({ embeds: [uyariEmbed('⚠️ Bu sunucuda kayıtlı otomesaj yok.')] });
    const metin = liste.map((r, i) => `**${i + 1}.** \`${kod(r.trigger, 50)}\` → ${kisalt(r.response, 80)}`).join('\n');
    return message.reply({ embeds: [basariEmbed(kisalt(`📋 **Otomesajlar (${liste.length})**\n\n${metin}`, 4000))] });
  }

  // --- SİL ---
  if (islem === 'sil') {
    const hedef = args[1];
    if (!hedef) return message.reply({ embeds: [uyariEmbed(`⚠️ Kullanım: \`${p}otomesaj sil <kelime>\``)] });
    const sunucu = await Sunucu.findOne({ guildId: message.guild.id });
    const onceki = sunucu?.autoResponses?.length || 0;
    if (!sunucu || onceki === 0) return message.reply({ embeds: [uyariEmbed('⚠️ Silinecek otomesaj yok.')] });

    sunucu.autoResponses = sunucu.autoResponses.filter((r) => r.trigger.toLowerCase() !== hedef.toLowerCase());
    if (sunucu.autoResponses.length === onceki) {
      return message.reply({ embeds: [uyariEmbed(`⚠️ **${kod(hedef, 50)}** adında bir otomesaj bulunamadı. (\`${p}otomesaj liste\`)`)] });
    }
    await sunucu.save();
    return message.reply({ embeds: [basariEmbed(`🗑️ **${kod(hedef, 50)}** otomesajı silindi.`)] });
  }

  // --- EKLE / GÜNCELLE ---
  const tetikleyici = args[0];
  const cevap = args.slice(1).join(' ');

  if (!tetikleyici || !cevap) {
    return message.reply({ embeds: [uyariEmbed(
      `⚠️ Kullanım: \`${p}otomesaj <kelime> <verilecek_cevap>\`\nÖrnek: \`${p}otomesaj gg aynen kanka\`\n\n` +
      `Listelemek için: \`${p}otomesaj liste\`\nSilmek için: \`${p}otomesaj sil <kelime>\``
    )] });
  }
  if (tetikleyici.length > 50) return message.reply({ embeds: [hataEmbed('❌ Tetikleyici kelime en fazla 50 karakter olabilir.')] });
  if (cevap.length > 1500) return message.reply({ embeds: [hataEmbed('❌ Cevap en fazla 1500 karakter olabilir.')] });

  let sunucu = await Sunucu.findOne({ guildId: message.guild.id });
  if (!sunucu) sunucu = new Sunucu({ guildId: message.guild.id });

  const mevcutIndex = sunucu.autoResponses.findIndex((r) => r.trigger.toLowerCase() === tetikleyici.toLowerCase());
  if (mevcutIndex > -1) {
    sunucu.autoResponses[mevcutIndex].response = cevap;
  } else {
    if (sunucu.autoResponses.length >= MAX_OTOMESAJ) {
      return message.reply({ embeds: [hataEmbed(`❌ En fazla ${MAX_OTOMESAJ} otomesaj ekleyebilirsin. Önce birini sil.`)] });
    }
    sunucu.autoResponses.push({ trigger: tetikleyici, response: cevap });
  }
  await sunucu.save();

  message.reply({ embeds: [basariEmbed(`✅ Otomesaj eklendi!\nBirisi **"${kod(tetikleyici, 50)}"** yazdığında bot **"${kod(kisalt(cevap, 200), 200)}"** diyecek.`)] });
};
