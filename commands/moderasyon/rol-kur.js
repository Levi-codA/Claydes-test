const { EmbedBuilder, PermissionsBitField, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType } = require('discord.js');
const RolMenu = require('../../models/RolMenu');
const { hataEmbed } = require('../../utils/yardimci');

const OZEL_EMOJI = /^<a?:\w+:\d+>$/;
const UNICODE_EMOJI = /\p{Extended_Pictographic}/u;
const emojiGecerliMi = (e) => OZEL_EMOJI.test(e) || UNICODE_EMOJI.test(e);

// "@Rol 🎮, @Rol2 💻" -> [{ rolId, emoji }]
function rolleriAyikla(metin) {
  const sonuc = [];
  for (const parca of metin.split(',')) {
    const eslesme = parca.match(/<@&(\d+)>/);
    if (!eslesme) continue;
    const emoji = parca.replace(/<@&\d+>/, '').trim();
    sonuc.push({ rolId: eslesme[1], emoji });
  }
  return sonuc;
}

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed('❌ Yönetici olmalısın.')] });
  }

  const filter = (m) => m.author.id === message.author.id;
  const belirlenmedi = '`Belirlenmedi`';
  const durum = { kanal: null, tur: null, gorunum: null, icerik: null, roller: null };

  const goster = (renk = '#F1C40F', altYazi = null) => {
    const e = new EmbedBuilder()
      .setColor(renk)
      .setTitle('🛠️ Rol Menüsü Kurulumu')
      .setDescription(
        'Kuruluma başlamak için lütfen aşağıdaki adımları sırayla bu kanala yazın.\n*(İptal etmek için "iptal" yazın)*\n\n' +
        `⟩ **Kanal:**\n${durum.kanal ?? belirlenmedi}\n\n` +
        `⟩ **Menü Türü:**\n${durum.tur ?? belirlenmedi}\n\n` +
        `⟩ **Görünüm:**\n${durum.gorunum ?? belirlenmedi}\n\n` +
        `⟩ **Mesaj İçeriği:**\n${durum.icerik ?? belirlenmedi}\n\n` +
        `⟩ **Roller ve Emojiler:**\n${durum.roller ?? belirlenmedi}`
      );
    if (altYazi) e.setFooter({ text: altYazi, iconURL: message.guild.iconURL() || undefined });
    return e;
  };

  const setupMsg = await message.channel.send({ embeds: [goster()] });
  const iptalEt = (neden) => setupMsg.edit({ embeds: [hataEmbed(neden)] }).catch(() => {});

  // Bir soru sorar ve cevabı döndürür. İptal => 'iptal', süre dolarsa => null
  const soruSor = async (soru, adim) => {
    const soruMsg = await message.channel.send(`**${adim}. Adım:** Lütfen ${soru}`);
    const toplanan = await message.channel.awaitMessages({ filter, max: 1, time: 60000 }).catch(() => null);
    await soruMsg.delete().catch(() => {});
    if (!toplanan || toplanan.size === 0) return null;
    const cevap = toplanan.first();
    await cevap.delete().catch(() => {});
    if (cevap.content.toLowerCase() === 'iptal') return 'iptal';
    return cevap;
  };
  const bitti = (c) => !c || c === 'iptal';
  const bitisMesaji = (c) => (c === 'iptal' ? '❌ İptal edildi.' : '⏰ Süre doldu, kurulum iptal edildi.');

  // 1. Kanal
  const kanalMsg = await soruSor('Rol menüsünün gönderileceği **kanalı** etiketleyin:', 1);
  if (bitti(kanalMsg)) return iptalEt(bitisMesaji(kanalMsg));
  const hedefKanal = kanalMsg.mentions.channels.first();
  if (!hedefKanal || hedefKanal.type !== ChannelType.GuildText) return iptalEt('❌ Geçerli bir metin kanalı bulunamadı. İptal edildi.');
  if (!hedefKanal.permissionsFor(message.guild.members.me)?.has([PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages])) {
    return iptalEt(`❌ ${hedefKanal} kanalında mesaj gönderme yetkim yok.`);
  }
  durum.kanal = `${hedefKanal}`;
  await setupMsg.edit({ embeds: [goster()] }).catch(() => {});

  // 2. Tür
  const turMsg = await soruSor('Menü türü ne olsun? **(buton / emoji)**', 2);
  if (bitti(turMsg)) return iptalEt(bitisMesaji(turMsg));
  const turMetin = turMsg.content.trim().toLowerCase();
  if (!['buton', 'emoji'].includes(turMetin)) return iptalEt('❌ Menü türü **buton** ya da **emoji** olmalı. İptal edildi.');
  const menuTuru = turMetin;
  durum.tur = menuTuru.toUpperCase();
  await setupMsg.edit({ embeds: [goster()] }).catch(() => {});

  // 3. Görünüm
  const stilMsg = await soruSor('Mesaj nasıl görünsün? **(embed / duz)**', 3);
  if (bitti(stilMsg)) return iptalEt(bitisMesaji(stilMsg));
  const stilMetin = stilMsg.content.trim().toLowerCase();
  if (!['embed', 'duz', 'düz'].includes(stilMetin)) return iptalEt('❌ Görünüm **embed** ya da **duz** olmalı. İptal edildi.');
  const isEmbed = stilMetin === 'embed';
  durum.gorunum = isEmbed ? 'Embed' : 'Düz Yazı';
  await setupMsg.edit({ embeds: [goster()] }).catch(() => {});

  // 4. İçerik
  const icerikMsg = await soruSor('Mesajda ne yazsın? (Örn: "Almak istediğin rolün butonuna tıkla.")', 4);
  if (bitti(icerikMsg)) return iptalEt(bitisMesaji(icerikMsg));
  const icerik = icerikMsg.content.slice(0, 1900);
  if (!icerik.trim()) return iptalEt('❌ Mesaj içeriği boş olamaz. İptal edildi.');
  durum.icerik = icerik.length > 300 ? icerik.slice(0, 297) + '...' : icerik;
  await setupMsg.edit({ embeds: [goster()] }).catch(() => {});

  // 5. Roller ve emojiler
  const rollerMsg = await soruSor('Sırayla **@Rol 🎮**, **@Rol 💻** şeklinde rolleri ve emojileri yazın. (Virgülle ayırın)', 5);
  if (bitti(rollerMsg)) return iptalEt(bitisMesaji(rollerMsg));
  durum.roller = rollerMsg.content.slice(0, 900);
  await setupMsg.edit({ embeds: [goster()] }).catch(() => {});

  // --- Rolleri doğrula ---
  const botSirasi = message.guild.members.me.roles.highest.position;
  const kayitliRoller = [];
  const kullanilanRoller = new Set();
  const kullanilanEmojiler = new Set();

  for (const { rolId, emoji } of rolleriAyikla(rollerMsg.content)) {
    const guildRole = message.guild.roles.cache.get(rolId);
    if (!guildRole) continue;
    if (kullanilanRoller.has(rolId)) continue;

    if (guildRole.managed || guildRole.id === message.guild.id || guildRole.position >= botSirasi) {
      return iptalEt(`❌ ${guildRole} rolünü veremem (botun rolünden yüksek, bot/entegrasyon rolü ya da @everyone). Botun rolünü yukarı taşıyın.`);
    }

    let kullanilacakEmoji = emoji;
    if (!emoji || !emojiGecerliMi(emoji)) {
      if (menuTuru === 'emoji') return iptalEt(`❌ **${guildRole.name}** için geçerli bir emoji yazılmamış. Emoji menüsünde her role bir emoji gerekir.`);
      kullanilacakEmoji = '🔹';
    }
    if (menuTuru === 'emoji' && kullanilanEmojiler.has(kullanilacakEmoji)) {
      return iptalEt(`❌ ${kullanilacakEmoji} emojisi birden fazla role verilmiş. Her role farklı emoji verin.`);
    }

    kullanilanRoller.add(rolId);
    kullanilanEmojiler.add(kullanilacakEmoji);
    kayitliRoller.push({ rolId, emoji: kullanilacakEmoji, label: guildRole.name.slice(0, 80) });
  }

  if (kayitliRoller.length === 0) return iptalEt('❌ Geçerli bir rol bulunamadı. İptal edildi.');
  if (menuTuru === 'buton' && kayitliRoller.length > 25) return iptalEt('❌ Butonlu menüye en fazla 25 rol eklenebilir.');
  if (menuTuru === 'emoji' && kayitliRoller.length > 20) return iptalEt('❌ Emoji menüsüne en fazla 20 rol eklenebilir.');

  // --- Mesajı hazırla ---
  const gonderilecek = { content: isEmbed ? null : icerik };
  if (isEmbed) gonderilecek.embeds = [new EmbedBuilder().setColor('#2b2d31').setDescription(icerik)];

  if (menuTuru === 'buton') {
    const satirlar = [];
    for (let i = 0; i < kayitliRoller.length; i += 5) {
      const satir = new ActionRowBuilder();
      for (const r of kayitliRoller.slice(i, i + 5)) {
        satir.addComponents(new ButtonBuilder().setCustomId(`rolal_${r.rolId}`).setLabel(r.label).setEmoji(r.emoji).setStyle(ButtonStyle.Secondary));
      }
      satirlar.push(satir);
    }
    gonderilecek.components = satirlar;
  }

  let gonderilenMesaj;
  try {
    gonderilenMesaj = await hedefKanal.send(gonderilecek);
  } catch (err) {
    console.error('[ROL-KUR]', err.message);
    return iptalEt('❌ Menü mesajı gönderilemedi. Emojilerin geçerli olduğundan ve kanalda yetkim olduğundan emin olun.');
  }

  if (menuTuru === 'emoji') {
    for (const r of kayitliRoller) {
      await gonderilenMesaj.react(r.emoji).catch(() => console.log(`[ROL] ${r.emoji} tepkisi eklenemedi.`));
    }
  }

  await RolMenu.create({
    guildId: message.guild.id,
    channelId: hedefKanal.id,
    messageId: gonderilenMesaj.id,
    type: menuTuru,
    rollers: kayitliRoller,
  });

  await setupMsg.edit({ embeds: [goster('Green', 'Kurulum Başarıyla Tamamlandı!')] }).catch(() => {});
};

module.exports.rolleriAyikla = rolleriAyikla;
module.exports.emojiGecerliMi = emojiGecerliMi;
