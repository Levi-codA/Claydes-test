const Kullanici = require('../../models/Kullanici');
const { hataEmbed, uyariEmbed, basariEmbed, kullaniciBul } = require('../../utils/yardimci');

// Sadece bot sahibi (config.json -> "ownerIds": ["ID"]) kullanabilir
module.exports.run = async (client, message, args, config) => {
  const sahipler = config.ownerIds || [];
  if (!sahipler.includes(message.author.id)) {
    return message.reply({ embeds: [hataEmbed(sahipler.length ? '❌ Bu komutu sadece bot sahibi kullanabilir.' : '❌ Bu komut için `config.json` içine `"ownerIds": ["SENİN_ID_N"]` eklemelisin.')] });
  }

  const hedef = await kullaniciBul(client, args[0]);
  const gun = parseInt(args[1], 10);
  if (!hedef || isNaN(gun)) return message.reply({ embeds: [uyariEmbed(`⚠️ Kullanım: \`${config.prefix}premium-ver @kişi <gün>\` (kaldırmak için \`0\`)`)] });

  if (gun === 0) {
    await Kullanici.findOneAndUpdate({ userId: hedef.id }, { $set: { premiumBitis: null } }, { upsert: true, setDefaultsOnInsert: true });
    return message.reply({ embeds: [basariEmbed(`✅ ${hedef} kullanıcısının premium üyeliği kaldırıldı.`)] });
  }

  const k = await Kullanici.findOne({ userId: hedef.id });
  const baslangic = k?.premiumBitis && new Date(k.premiumBitis) > new Date() ? new Date(k.premiumBitis) : new Date();
  const bitis = new Date(baslangic.getTime() + gun * 24 * 60 * 60 * 1000);
  await Kullanici.findOneAndUpdate({ userId: hedef.id }, { $set: { premiumBitis: bitis } }, { upsert: true, setDefaultsOnInsert: true });
  message.reply({ embeds: [basariEmbed(`✅ ${hedef} kullanıcısına **${gun}** gün premium verildi. Bitiş: <t:${Math.floor(bitis.getTime() / 1000)}:D>`)] });
};
