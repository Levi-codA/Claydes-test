const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, StringSelectMenuOptionBuilder, ChannelType, PermissionsBitField, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const Oyun = require('../../models/Oyun');
const { normalize, kisalt } = require('../../utils/yardimci');

// 1. ANA MENÜ EMBED'İ VE BUTONU
function buildMainMenu(oyunlar) {
  const sayiOyun = oyunlar.find(o => o.type === 'sayi');
  const kelimeOyun = oyunlar.find(o => o.type === 'kelime');

  const embed = new EmbedBuilder()
    .setColor('#9B59B6')
    .setTitle('🎮 OYUNLAR')
    .setDescription(`Sunucuda oynanabilecek oyunları aşağıdan ayarlayabilirsin.\n\n` +
                    `🔢 **Sayı Saymaca:** ${sayiOyun ? `<#${sayiOyun.channelId}>` : '`Kurulu değil`'}\n` +
                    `📝 **Kelime Türetmece:** ${kelimeOyun ? `<#${kelimeOyun.channelId}>` : '`Kurulu değil`'}`)
    .setFooter({ text: 'Kanal ayarlamak için aşağıdaki butona tıklayın.' });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('oyun_ayarla_btn').setLabel('Kanalları Ayarla').setEmoji('⚙️').setStyle(ButtonStyle.Primary)
  );
  return { embeds: [embed], components: [row] };
}

// 2. OYUN SEÇME MENÜSÜ EMBED'İ VE MENÜSÜ
function buildOyunSecMenu() {
  const embed = new EmbedBuilder()
    .setColor('#F1C40F')
    .setTitle('🎮 OYUN SEÇİMİ')
    .setDescription('Lütfen kanalını ayarlamak istediğiniz oyunu aşağıdaki menüden seçin.');

  const row = new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('oyun_sec')
      .setPlaceholder('Hangi oyunun kanalını ayarlamak istiyorsun?')
      .addOptions([
        new StringSelectMenuOptionBuilder().setLabel('Sayı Saymaca').setEmoji('🔢').setValue('sayi'),
        new StringSelectMenuOptionBuilder().setLabel('Kelime Türetmece').setEmoji('📝').setValue('kelime')
      ])
  );
  const geriRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('oyun_ana_menu_don').setLabel('İptal / Geri Dön').setStyle(ButtonStyle.Secondary)
  );
  return { embeds: [embed], components: [row, geriRow] };
}

// 3. KANAL SEÇME MENÜSÜ (listeden seçme + Kanal Ara + Kanal Ayarını Kaldır)
const KANAL_LIMITI = 25; // Discord seçim menüsü en fazla 25 seçenek alır
const oyunAdi = (tur) => (tur === 'sayi' ? 'Sayı Saymaca' : 'Kelime Türetmece');

const metinKanallari = (guild) =>
  [...guild.channels.cache.filter((c) => c.type === ChannelType.GuildText).values()].sort((a, b) => a.rawPosition - b.rawPosition);

// Arama: kanal adı (boşluk/tire fark etmez), kanal ID'si veya #kanal etiketi
const sade = (t) => normalize(t).replace(/[\s_-]+/g, '');
function kanalBul(guild, sorgu) {
  const tum = metinKanallari(guild);
  const id = (sorgu.match(/^<#(\d+)>$/) || [])[1] || (/^\d{15,25}$/.test(sorgu) ? sorgu : null);
  if (id) return tum.filter((c) => c.id === id);
  const aranan = sade(sorgu);
  return tum.filter((c) => sade(c.name).includes(aranan));
}

const kanalSecimi = (tur, kanallar, placeholder) =>
  new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId(`kanal_sec_${tur}`)
      .setPlaceholder(placeholder)
      .addOptions(kanallar.slice(0, KANAL_LIMITI).map((c) => new StringSelectMenuOptionBuilder().setLabel(kisalt(c.name, 100)).setValue(c.id)))
  );

function buildKanalSecMenu(guild, tur) {
  const hepsi = metinKanallari(guild);
  const liste = hepsi.slice(0, KANAL_LIMITI);

  let aciklama = `Lütfen **${oyunAdi(tur)}** oyunu için bir kanal seçin.`;
  if (hepsi.length > liste.length) {
    aciklama += `\n\n> *İlk ${liste.length} kanal listelendi (toplam ${hepsi.length}). Diğer kanallar için **Kanal Ara** butonunu kullanabilirsin.*`;
  }

  const embed = new EmbedBuilder().setColor(tur === 'sayi' ? '#3498DB' : '#E67E22').setTitle('🎮 KANAL SEÇİMİ').setDescription(aciklama);
  const butonlar = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`oyun_kanal_ara_${tur}`).setLabel('Kanal Ara').setEmoji('🔍').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`oyun_kanal_kaldir_${tur}`).setLabel('Kanal Ayarını Kaldır').setEmoji('🗑️').setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId('oyun_ana_menu_don').setLabel('İptal / Geri Dön').setStyle(ButtonStyle.Secondary)
  );
  return { embeds: [embed], components: [kanalSecimi(tur, liste, 'Bir kanal seçin...'), butonlar] };
}

// 4. ARAMA SONUCU MENÜSÜ
function buildAramaSonucMenu(sonuclar, tur, sorgu) {
  const butonlar = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`oyun_kanal_ara_${tur}`).setLabel('Yeniden Ara').setEmoji('🔍').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`oyun_kanal_liste_${tur}`).setLabel('Tüm Kanallara Dön').setEmoji('↩️').setStyle(ButtonStyle.Primary)
  );

  if (sonuclar.length === 0) {
    const embed = new EmbedBuilder().setColor('Red').setDescription(`🔍 **"${kisalt(sorgu, 50)}"** araması için kanal bulunamadı.\nKanal adının bir kısmını ya da kanal ID'sini yazmayı dene.`);
    return { embeds: [embed], components: [butonlar] };
  }

  let aciklama = `🔍 **"${kisalt(sorgu, 50)}"** araması için bulunan kanallar (${sonuclar.length} adet):`;
  if (sonuclar.length > KANAL_LIMITI) aciklama += `\n> *İlk ${KANAL_LIMITI} sonuç gösteriliyor, aramayı daraltabilirsin.*`;

  const embed = new EmbedBuilder().setColor(tur === 'sayi' ? '#3498DB' : '#E67E22').setDescription(aciklama);
  return { embeds: [embed], components: [kanalSecimi(tur, sonuclar, 'Arama sonucundan kanal seç'), butonlar] };
}

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription('❌ Oyunları kurmak için Yönetici olmalısın.')] });
  }

  let oyunlar = await Oyun.find({ guildId: message.guild.id });
  const msg = await message.reply(buildMainMenu(oyunlar));

  const collector = msg.createMessageComponentCollector({ time: 5 * 60 * 1000 });

  collector.on('collect', async (interaction) => {
    try {
      if (interaction.user.id !== message.author.id) {
        return interaction.reply({ content: '❌ Bu menüyü sadece komutu yazan kişi kullanabilir.', flags: 64 });
      }

      // Butona basıldığında Embed'i ve Menüyü birlikte güncelle
      if (interaction.isButton() && interaction.customId === 'oyun_ayarla_btn') {
        return interaction.update(buildOyunSecMenu()).catch(() => {});
      }

      // Oyun seçildiğinde -> kanal listesi
      if (interaction.isStringSelectMenu() && interaction.customId === 'oyun_sec') {
        if (metinKanallari(message.guild).length === 0) {
          return interaction.reply({ content: '❌ Sunucuda uygun metin kanalı bulunamadı.', flags: 64 });
        }
        return interaction.update(buildKanalSecMenu(message.guild, interaction.values[0])).catch(() => {});
      }

      // Arama sonucundan "Tüm Kanallara Dön"
      if (interaction.isButton() && interaction.customId.startsWith('oyun_kanal_liste_')) {
        const tur = interaction.customId.replace('oyun_kanal_liste_', '');
        return interaction.update(buildKanalSecMenu(message.guild, tur)).catch(() => {});
      }

      // "Kanal Ara" / "Yeniden Ara" -> ad ya da ID yazılan form
      if (interaction.isButton() && interaction.customId.startsWith('oyun_kanal_ara_')) {
        const tur = interaction.customId.replace('oyun_kanal_ara_', '');
        const modalId = `oyun_arama_modal_${tur}_${interaction.id}`;

        const modal = new ModalBuilder().setCustomId(modalId).setTitle('Kanal Ara').addComponents(
          new ActionRowBuilder().addComponents(
            new TextInputBuilder()
              .setCustomId('sorgu')
              .setLabel('Kanal adı veya kanal ID')
              .setPlaceholder('Örn: sayı saymaca  veya  123456789012345678')
              .setStyle(TextInputStyle.Short)
              .setRequired(true)
              .setMaxLength(100)
          )
        );
        await interaction.showModal(modal);

        const gonderilen = await interaction
          .awaitModalSubmit({ time: 60000, filter: (i) => i.customId === modalId && i.user.id === message.author.id })
          .catch(() => null); // süre dolduysa sessizce çık
        if (!gonderilen) return;

        const sorgu = gonderilen.fields.getTextInputValue('sorgu').trim();
        const cevap = buildAramaSonucMenu(kanalBul(message.guild, sorgu), tur, sorgu);
        return gonderilen.isFromMessage()
          ? gonderilen.update(cevap).catch(() => {})
          : gonderilen.reply({ ...cevap, flags: 64 }).catch(() => {});
      }

      // "Kanal Ayarını Kaldır"
      if (interaction.isButton() && interaction.customId.startsWith('oyun_kanal_kaldir_')) {
        const tur = interaction.customId.replace('oyun_kanal_kaldir_', '');
        const silinen = await Oyun.findOneAndDelete({ guildId: message.guild.id, type: tur });

        oyunlar = await Oyun.find({ guildId: message.guild.id });
        await interaction.update(buildMainMenu(oyunlar)).catch(() => {});
        return interaction.followUp({
          content: silinen
            ? `✅ **${oyunAdi(tur)}** kanal ayarı kaldırıldı (<#${silinen.channelId}>).`
            : `ℹ️ **${oyunAdi(tur)}** için zaten ayarlı bir kanal yok.`,
          flags: 64,
        }).catch(() => {});
      }

      // Kanal seçildiğinde (hem listeden hem arama sonucundan)
      if (interaction.isStringSelectMenu() && interaction.customId.startsWith('kanal_sec_')) {
        const secilenKanal = message.guild.channels.cache.get(interaction.values[0]);
        const tur = interaction.customId.replace('kanal_sec_', '');

        if (!secilenKanal) return interaction.reply({ content: '❌ Kanal bulunamadı.', flags: 64 });

        // Aynı kanal başka bir oyun için kullanılıyorsa engelle (aynı oyunun kanalını yenilemek serbest)
        const mevcut = await Oyun.findOne({ guildId: message.guild.id, channelId: secilenKanal.id });
        if (mevcut && mevcut.type !== tur) {
          return interaction.reply({ content: `❌ ${secilenKanal} kanalı zaten başka bir oyun için ayarlanmış!`, flags: 64 });
        }

        // Veritabanına kaydet (oyun baştan başlar)
        const ilkKelime = 'elma';
        await Oyun.findOneAndUpdate(
          { guildId: message.guild.id, type: tur },
          {
            channelId: secilenKanal.id,
            sayi: { mevcutSayi: 1, sonKullaniciId: null },
            kelime: { sonKelime: ilkKelime, sonKullaniciId: null, kullanilanKelimeler: [ilkKelime] }
          },
          { upsert: true, new: true }
        );

        oyunlar = await Oyun.find({ guildId: message.guild.id });
        await interaction.update(buildMainMenu(oyunlar)).catch(() => {});

        // Oyun kanalına "sistem kuruldu" mesajı gönder (buton yok, sadece bilgi)
        const baslangic = new EmbedBuilder().setColor(tur === 'sayi' ? '#3498DB' : '#E67E22');
        if (tur === 'sayi') {
          baslangic
            .setTitle('🔢 Sayı Saymaca Başladı!')
            .setDescription(
              `**Sistem:** 🟢 Açık\n**Kanal:** ${secilenKanal}\n**İlk Sayı:** 1\n\n` +
              `Sırayla sayı yazın. Art arda aynı kişi yazamaz, yanlış sayılar silinir.`
            );
        } else {
          baslangic
            .setTitle('📝 Kelime Türetmece Başladı!')
            .setDescription(
              `**Sistem:** 🟢 Açık\n**Kanal:** ${secilenKanal}\n**İlk Kelime:** ${ilkKelime}\n` +
              `**Sıradaki Harf:** ${ilkKelime.slice(-1).toLocaleUpperCase('tr-TR')}\n\n` +
              `Önceki kelimenin son harfiyle başlayan, TDK'da bulunan tek bir kelime yazın. ` +
              `Tek harfli kelime olmaz, art arda aynı kişi yazamaz.`
            );
        }
        const gonderildi = await secilenKanal.send({ embeds: [baslangic] }).then(() => true).catch(() => false);
        const mesajUyari = gonderildi ? '' : `\n⚠️ ${secilenKanal} kanalına başlangıç mesajını gönderemedim. Botun orada **Mesaj Gönder** ve **Bağlantı Yerleştir** yetkisi olmalı.`;

        // Botun bu kanalda eksik yetkisi varsa haber ver (hatalı mesajları silebilmesi için gerekli)
        const izin = secilenKanal.permissionsFor(message.guild.members.me);
        const eksikler = [['ViewChannel', 'Kanalı Gör'], ['SendMessages', 'Mesaj Gönder'], ['AddReactions', 'Tepki Ekle'], ['ManageMessages', 'Mesajları Yönet']]
          .filter(([bayrak]) => !izin?.has(PermissionsBitField.Flags[bayrak]))
          .map(([, ad]) => ad);
        const uyari = eksikler.length ? `\n⚠️ Botun bu kanalda eksik yetkileri var: **${eksikler.join(', ')}**. Özellikle **Mesajları Yönet** olmadan hatalı mesajlar silinemez.` : '';

        return interaction.followUp({ content: `✅ **${oyunAdi(tur)}** oyunu başarıyla ${secilenKanal} kanalına kuruldu!${mesajUyari}${uyari}`, flags: 64 }).catch(() => {});
      }

      // İptal / Geri Dön
      if (interaction.isButton() && interaction.customId === 'oyun_ana_menu_don') {
        return interaction.update(buildMainMenu(oyunlar)).catch(() => {});
      }

    } catch (error) {
      console.error("Oyun menü hatası:", error);
    }
  });

  collector.on('end', async () => {
    const disabledRow = new ActionRowBuilder().addComponents(
       new ButtonBuilder().setCustomId('zaman_asimi').setLabel('Süre Doldu').setStyle(ButtonStyle.Secondary).setDisabled(true)
    );
    await msg.edit({ components: [disabledRow] }).catch(() => {});
  });
};