const { EmbedBuilder, PermissionsBitField, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType } = require('discord.js');
const Sunucu = require('../../models/Sunucu');
const { hataEmbed } = require('../../utils/yardimci');

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed('❌ Bu komutu kullanmak için Yönetici olmalısın.')] });
  }

  // Zaten kuruluysa uyarı verelim ama üzerine yazmasına izin verelim.
  const mevcut = await Sunucu.findOne({ guildId: message.guild.id }).lean();
  if (mevcut && mevcut.botlist && mevcut.botlist.basvuruKanalId) {
    await message.channel.send({ embeds: [new EmbedBuilder().setColor('Orange').setDescription('⚠️ Bu sunucuda zaten bir botlist sistemi var. Yeni ayarlar eskisinin üzerine yazılacak!')] });
  }

  const adimlar = [
    { anahtar: 'basvuruKanal', baslik: 'Başvuru Kanalı', soru: 'Başvuru Kanalını', tip: 'kanal' },
    { anahtar: 'yetkiliKanal', baslik: 'Yetkili Kanalı', soru: 'Yetkili Kanalını', tip: 'kanal' },
    { anahtar: 'yetkiliRol', baslik: 'Yetkili Rolü', soru: 'Yetkili Rolünü', tip: 'rol' },
    { anahtar: 'botRol', baslik: 'Bota Verilecek Rol', soru: 'Bota Verilecek Rolü', tip: 'rol' },
  ];
  const degerler = {};

  const goster = (renk = '#5865F2', altYazi = null) => {
    const satirlar = adimlar.map((a) => `⟩ **${a.baslik}:**\n${degerler[a.anahtar] ? `${degerler[a.anahtar]}` : '`Belirlenmedi`'}`);
    const e = new EmbedBuilder()
      .setColor(renk)
      .setTitle('🛠️ Botlist Kurulum Sihirbazı')
      .setDescription('Kuruluma başlamak için lütfen aşağıdaki adımları sırayla bu kanala yazın.\n*(İptal etmek için "iptal" yazın)*\n\n' + satirlar.join('\n\n'));
    if (altYazi) e.setFooter({ text: altYazi, iconURL: message.guild.iconURL() || undefined });
    return e;
  };

  const setupMsg = await message.channel.send({ embeds: [goster()] });
  const filter = (m) => m.author.id === message.author.id;
  const iptalEt = (neden) => setupMsg.edit({ embeds: [hataEmbed(neden)] }).catch(() => {});

  const botSirasi = message.guild.members.me.roles.highest.position;

  for (let i = 0; i < adimlar.length; i++) {
    const adim = adimlar[i];
    const soruMsg = await message.channel.send(`**${i + 1}. Adım:** Lütfen **${adim.soru}** etiketleyin.`);
    const toplanan = await message.channel.awaitMessages({ filter, max: 1, time: 60000 }).catch(() => null);
    await soruMsg.delete().catch(() => {});

    if (!toplanan || toplanan.size === 0) return iptalEt('⏰ Süre doldu, kurulum iptal edildi.');
    const cevap = toplanan.first();
    await cevap.delete().catch(() => {});
    if (cevap.content.toLowerCase() === 'iptal') return iptalEt('❌ Kurulum iptal edildi.');

    if (adim.tip === 'kanal') {
      const kanal = cevap.mentions.channels.first();
      if (!kanal || kanal.type !== ChannelType.GuildText) return iptalEt('❌ Geçerli bir metin kanalı etiketlenmedi, iptal edildi.');
      if (!kanal.permissionsFor(message.guild.members.me)?.has([PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages])) {
        return iptalEt(`❌ ${kanal} kanalında mesaj gönderme yetkim yok, iptal edildi.`);
      }
      degerler[adim.anahtar] = kanal;
    } else {
      const rol = cevap.mentions.roles.first();
      if (!rol || rol.id === message.guild.id) return iptalEt('❌ Rol etiketlenmedi, iptal edildi.');
      // Bota verilecek rolü botun atayabilmesi gerekir
      if (adim.anahtar === 'botRol' && (rol.managed || rol.position >= botSirasi)) {
        return iptalEt(`❌ ${rol} rolünü botlara veremem (botun rolünden yüksek veya entegrasyon rolü). Botun rolünü yukarı taşıyın.`);
      }
      degerler[adim.anahtar] = rol;
    }
    await setupMsg.edit({ embeds: [goster()] }).catch(() => {});
  }

  // Önce veritabanına kaydet, başarılıysa "tamamlandı" göster
  try {
    await Sunucu.findOneAndUpdate(
      { guildId: message.guild.id },
      {
        $set: {
          'botlist.basvuruKanalId': degerler.basvuruKanal.id,
          'botlist.yetkiliKanalId': degerler.yetkiliKanal.id,
          'botlist.gelistiriciRolId': degerler.yetkiliRol.id,
          'botlist.botlarRolId': degerler.botRol.id,
          'botlist.aktifMi': true,
        },
      },
      { upsert: true }
    );
  } catch (err) {
    console.error('[BOTLİST-KUR]', err);
    return iptalEt('❌ Ayarlar kaydedilirken bir hata oluştu, lütfen tekrar deneyin.');
  }

  const butonlar = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('botlist_mesaj_gonder').setLabel('Başvuru Mesajını Gönder').setEmoji('📩').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('botlist_durum_degistir').setLabel('Sistemi Kapat').setEmoji('🔴').setStyle(ButtonStyle.Danger)
  );
  await setupMsg.edit({ embeds: [goster('Green', 'Kurulum Başarıyla Tamamlandı!')], components: [butonlar] }).catch(() => {});
};
