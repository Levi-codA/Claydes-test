const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  ChannelType,
  PermissionsBitField,
} = require('discord.js');

const Sunucu = require('../models/Sunucu');
const Basvuru = require('../models/Basvuru');
const { otorolPanel } = require('../utils/otorolPanel');
const { kod, kisalt } = require('../utils/yardimci');

const EPHEMERAL = 64;

const yanit = (interaction, content) => interaction.reply({ content, flags: EPHEMERAL }).catch(() => {});
const yoneticiMi = (i) => Boolean(i.member?.permissions?.has(PermissionsBitField.Flags.Administrator));

function botlistYetkiliMi(i, sunucu) {
  if (yoneticiMi(i)) return true;
  const rolId = sunucu?.botlist?.gelistiriciRolId;
  return Boolean(rolId && i.member?.roles?.cache?.has(rolId));
}

// Mesajdaki ilk buton satırının tüm butonlarını devre dışı bırakır
function butonlariKapat(mesaj) {
  const satir = mesaj.components?.[0];
  if (!satir) return [];
  return [new ActionRowBuilder().addComponents(satir.components.map((c) => ButtonBuilder.from(c).setDisabled(true)))];
}

// Botun atayabileceği en yüksek rolün sırası
const botRolSirasi = (guild) => guild.members.me?.roles?.highest?.position ?? 0;

// ==========================================================
// BOTLİST
// ==========================================================
async function botlistButon(client, interaction, config) {
  const id = interaction.customId;

  // --- Başvuru formunu aç ---
  if (id === 'botlist_basvuru_baslat') {
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
    if (!sunucu?.botlist?.yetkiliKanalId) return yanit(interaction, '❌ Bu sunucuda botlist sistemi kurulu değil.');
    if (sunucu.botlist.aktifMi === false) {
      return yanit(interaction, '❌ Botlist başvuruları şu anda yetkililer tarafından **geçici olarak kapatılmıştır.** Lütfen daha sonra tekrar deneyin.');
    }

    const modal = new ModalBuilder().setCustomId('botlist_form_gonder').setTitle('🐼 Botlist Başvuru Formu');
    const botIdInput = new TextInputBuilder().setCustomId('bot_id').setLabel('Bot ID (zorunlu)').setPlaceholder('Örn: 123456789012345678').setStyle(TextInputStyle.Short).setRequired(true);
    const prefixInput = new TextInputBuilder().setCustomId('bot_prefix').setLabel('Prefix (zorunlu)').setPlaceholder('Örn: !, ?, /').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(10);
    const aciklamaInput = new TextInputBuilder().setCustomId('bot_aciklama').setLabel('Kısa açıklama').setPlaceholder('Bot ne yapıyor?').setStyle(TextInputStyle.Paragraph).setRequired(false).setMaxLength(350);

    modal.addComponents(
      new ActionRowBuilder().addComponents(botIdInput),
      new ActionRowBuilder().addComponents(prefixInput),
      new ActionRowBuilder().addComponents(aciklamaInput)
    );
    return interaction.showModal(modal);
  }

  // --- Başvuruyu onayla ---
  if (id.startsWith('botlist_onayla_')) {
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
    if (!sunucu) return yanit(interaction, '❌ Sunucu ayarları bulunamadı.');
    if (!botlistYetkiliMi(interaction, sunucu)) return yanit(interaction, '❌ Bu işlemi yapmaya yetkin yok.');

    const [, , basvuranId, botId] = id.split('_');

    const basvuru = await Basvuru.findOne({ botId, guildId: interaction.guildId });
    if (basvuru && basvuru.durum === 'onaylandi') {
      return interaction.update({ components: butonlariKapat(interaction.message) }).catch(() => {});
    }

    const onayEmbed = new EmbedBuilder()
      .setColor('Green')
      .setAuthor({ name: `${client.user.username} -- Bot Onaylandı`, iconURL: client.user.displayAvatarURL() })
      .setDescription(`• **Bot Kimliği**\n\`${botId}\`\n• **Geliştirici**\n<@${basvuranId}>\n• **Onaylayan Yetkili**\n${interaction.user}\n\nBotunuz yetkili tarafından manuel onaylandı.`)
      .setTimestamp();

    await interaction.update({ embeds: [onayEmbed], components: butonlariKapat(interaction.message) });

    if (basvuru && basvuru.durum === 'bekliyor') {
      basvuru.durum = 'onaylandi';
      await basvuru.save();
      try {
        const basvuran = await client.users.fetch(basvuranId);
        await basvuran.send({ embeds: [new EmbedBuilder().setColor('Green').setDescription(`🎉 **Tebrikler!** **${interaction.guild.name}** sunucusundaki bot başvurunuz ${interaction.user.tag} tarafından onaylandı.`)] });
      } catch (error) { /* DM kapalı olabilir */ }
    }

    if (sunucu.botlist.botlarRolId) {
      const botMember = await interaction.guild.members.fetch(botId).catch(() => null);
      if (botMember) botMember.roles.add(sunucu.botlist.botlarRolId).catch(() => {});
    }
    return;
  }

  // --- Başvuruyu reddet (sebep formu aç) ---
  if (id.startsWith('botlist_reddet_')) {
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
    if (!sunucu) return yanit(interaction, '❌ Sunucu ayarları bulunamadı.');
    if (!botlistYetkiliMi(interaction, sunucu)) return yanit(interaction, '❌ Bu işlemi yapmaya yetkin yok.');

    const modal = new ModalBuilder().setCustomId(`reddet_sebep_${id}`).setTitle('Reddetme Sebebi');
    const sebepInput = new TextInputBuilder().setCustomId('red_sebebi').setLabel('Botu neden reddediyorsunuz?').setPlaceholder('Örn: Kurallara uygun değil...').setStyle(TextInputStyle.Paragraph).setRequired(true).setMaxLength(500);
    modal.addComponents(new ActionRowBuilder().addComponents(sebepInput));
    return interaction.showModal(modal);
  }

  // --- Başvuru mesajını yeniden gönder ---
  if (id === 'botlist_mesaj_gonder') {
    if (!yoneticiMi(interaction)) return yanit(interaction, '❌ Yetkin yok.');
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
    if (!sunucu?.botlist?.basvuruKanalId) return yanit(interaction, '❌ Başvuru kanalı ayarlanmamış.');

    const kanal = interaction.guild.channels.cache.get(sunucu.botlist.basvuruKanalId);
    if (!kanal) return yanit(interaction, '❌ Başvuru kanalı bulunamadı.');

    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle("🐼 Botunu Botlist'e Ekle")
      .setDescription('Aşağıdaki butona tıklayarak bot başvurusu oluşturabilirsin.\n**Prefix ve bot ID zorunludur.**')
      .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() || undefined });
    const buton = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('botlist_basvuru_baslat').setLabel('Botunu Ekle').setEmoji('🐼').setStyle(ButtonStyle.Primary)
    );

    try {
      await kanal.send({ embeds: [embed], components: [buton] });
    } catch (err) {
      return yanit(interaction, `❌ ${kanal} kanalına mesaj gönderemedim. Kanalda mesaj gönderme yetkim var mı?`);
    }
    return yanit(interaction, `✅ Başvuru mesajı ${kanal} kanalına tekrar gönderildi!`);
  }

  // --- Sistemi aç / kapat ---
  if (id === 'botlist_durum_degistir') {
    if (!yoneticiMi(interaction)) return yanit(interaction, '❌ Yetkin yok.');
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId });
    if (!sunucu || !sunucu.botlist) return yanit(interaction, '❌ Sistem ayarları bulunamadı.');

    const yeniDurum = sunucu.botlist.aktifMi === false;
    sunucu.botlist.aktifMi = yeniDurum;
    await sunucu.save();

    const yeniButonlar = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('botlist_mesaj_gonder').setLabel('Başvuru Mesajını Gönder').setEmoji('📩').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('botlist_durum_degistir').setLabel(yeniDurum ? 'Sistemi Kapat' : 'Sistemi Aç').setEmoji(yeniDurum ? '🔴' : '🟢').setStyle(yeniDurum ? ButtonStyle.Danger : ButtonStyle.Success),
      new ButtonBuilder().setCustomId('botlist_yeniden_kur').setLabel('Yeniden Kur').setEmoji('🔄').setStyle(ButtonStyle.Secondary)
    );

    await interaction.update({ components: [yeniButonlar] });
    return interaction.followUp({ content: `✅ Sistem **${yeniDurum ? 'Açıldı' : 'Kapatıldı'}**!`, flags: EPHEMERAL }).catch(() => {});
  }

  // --- Yeniden kur ---
  if (id === 'botlist_yeniden_kur') {
    if (!yoneticiMi(interaction)) return yanit(interaction, '❌ Yetkin yok.');
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).select('prefix').lean();
    const prefix = sunucu?.prefix || config.prefix;
    return yanit(interaction, `Kurulumu yeniden başlatmak için lütfen kanala \`${prefix}botlist-kur\` yazın.`);
  }
}

async function botlistFormu(client, interaction) {
  await interaction.deferReply({ flags: EPHEMERAL });

  const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
  if (!sunucu?.botlist?.yetkiliKanalId) return interaction.editReply({ content: '❌ Bu sunucuda botlist sistemi kurulu değil.' });
  if (sunucu.botlist.aktifMi === false) return interaction.editReply({ content: '❌ Botlist başvuruları şu anda kapalı.' });

  const botId = interaction.fields.getTextInputValue('bot_id').trim();
  const prefix = kod(interaction.fields.getTextInputValue('bot_prefix').trim(), 10);
  const aciklama = kod(interaction.fields.getTextInputValue('bot_aciklama').trim(), 350) || 'Belirtilmedi';

  if (!/^\d{15,25}$/.test(botId)) {
    return interaction.editReply({ content: '❌ Geçerli bir **Bot ID** girmelisin (sadece rakamlardan oluşur).' });
  }

  const mevcut = await Basvuru.findOne({ botId, guildId: interaction.guildId });
  if (mevcut && mevcut.durum === 'bekliyor') return interaction.editReply({ content: '⏳ Bu bot için zaten bekleyen bir başvuru var.' });
  if (mevcut && mevcut.durum === 'onaylandi') return interaction.editReply({ content: '✅ Bu bot zaten onaylanmış.' });

  const yetkiliKanal = interaction.guild.channels.cache.get(sunucu.botlist.yetkiliKanalId);
  if (!yetkiliKanal) return interaction.editReply({ content: '❌ Yetkili kanalı bulunamadı.' });

  const embed = new EmbedBuilder()
    .setColor('#2b2d31')
    .setAuthor({ name: `${interaction.user.tag} -- Yeni Bir Bot Eklendi`, iconURL: interaction.user.displayAvatarURL() })
    .setDescription(`• **Tüyo:** Botları onaylamak veya reddetmek için aşağıdaki butonları kullan.\n\n• **Bot Sahibi:**\n\`${kod(interaction.user.tag, 100)}\`\n• **Bot Kimliği:**\n\`${botId}\`\n• **Prefix:**\n\`${prefix}\`\n• **Açıklama:**\n\`${aciklama}\``)
    .setTimestamp();

  const butonlar = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setLabel('Botu Davet Et').setURL(`https://micup.gg/oauth2/authorize?client_id=${botId}&permissions=0&scope=bot%20applications.commands`).setStyle(ButtonStyle.Link),
    new ButtonBuilder().setCustomId(`botlist_onayla_${interaction.user.id}_${botId}`).setLabel('Botu Onayla').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(`botlist_reddet_${interaction.user.id}_${botId}`).setLabel('Botu Reddet').setStyle(ButtonStyle.Danger)
  );

  let gonderilen;
  try {
    gonderilen = await yetkiliKanal.send({
      content: sunucu.botlist.gelistiriciRolId ? `<@&${sunucu.botlist.gelistiriciRolId}>` : undefined,
      embeds: [embed],
      components: [butonlar],
    });
  } catch (err) {
    console.error('[BOTLİST] Yetkili kanalına gönderilemedi:', err.message);
    return interaction.editReply({ content: '❌ Başvuru yetkililere iletilemedi. Lütfen bir yetkiliye haber ver.' });
  }

  await Basvuru.findOneAndUpdate(
    { botId, guildId: interaction.guildId },
    { sahipId: interaction.user.id, durum: 'bekliyor', mesajId: gonderilen.id },
    { upsert: true }
  );
  return interaction.editReply({ content: '✅ Başvurunuz alındı! Lütfen **Botu Davet Et** butonuyla botunuzu sunucuya ekleyin. Eklendiği an otomatik onaylanacaktır.' });
}

async function botlistRedSebebi(client, interaction) {
  const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
  if (!botlistYetkiliMi(interaction, sunucu)) return yanit(interaction, '❌ Bu işlemi yapmaya yetkin yok.');
  if (!interaction.message) return yanit(interaction, '❌ Başvuru mesajı bulunamadı.');

  const orijinalId = interaction.customId.replace('reddet_sebep_', '');
  const sebep = kod(interaction.fields.getTextInputValue('red_sebebi'), 500);
  const [, , basvuranId, botId] = orijinalId.split('_');

  const redEmbed = new EmbedBuilder()
    .setColor('Red')
    .setAuthor({ name: `${client.user.username} -- Bot Reddedildi`, iconURL: client.user.displayAvatarURL() })
    .setDescription(`• **Bot Kimliği**\n\`${botId}\`\n• **Geliştirici**\n<@${basvuranId}>\n• **Reddeden Yetkili**\n${interaction.user}\n• **Reddetme Sebebi**\n\`\`\`${sebep}\`\`\``)
    .setTimestamp();

  await interaction.message.edit({ embeds: [redEmbed], components: butonlariKapat(interaction.message) });
  await interaction.reply({ content: '✅ Başvuru başarıyla reddedildi ve sebep kaydedildi.', flags: EPHEMERAL });

  try {
    const basvuran = await client.users.fetch(basvuranId);
    await basvuran.send({ embeds: [new EmbedBuilder().setColor('Red').setTitle('❌ Bot Başvurunuz Reddedildi').setDescription(`**${interaction.guild.name}** sunucusundaki bot başvurunuz reddedildi.\n\n**Sebep:**\n${sebep}`)] });
  } catch (error) { /* DM kapalı olabilir */ }

  await Basvuru.deleteOne({ botId, guildId: interaction.guildId });
}

// ==========================================================
// ROL MENÜSÜ (BUTONLA ROL ALMA)
// ==========================================================
async function rolAl(interaction) {
  const rolId = interaction.customId.split('_')[1];

  // Micup 3 saniye kuralı için anında yanıt ver
  await interaction.reply({ content: '⏳ Rolünüz kontrol ediliyor, lütfen bekleyin...', flags: EPHEMERAL }).catch(() => {});

  try {
    const rol = interaction.guild.roles.cache.get(rolId);
    if (!rol) return interaction.editReply({ content: '❌ Bu rol sunucudan silinmiş.' }).catch(() => {});

    if (rol.position >= botRolSirasi(interaction.guild)) {
      return interaction.editReply({ content: '❌ Botun rolü bu rolden düşük olduğu için veremiyorum.' }).catch(() => {});
    }

    if (interaction.member.roles.cache.has(rolId)) {
      await interaction.member.roles.remove(rol);
      return interaction.editReply({ content: `✅ **${rol.name}** rolü üzerinizden alındı.` }).catch(() => {});
    }
    await interaction.member.roles.add(rol);
    return interaction.editReply({ content: `✅ **${rol.name}** rolü başarıyla verildi!` }).catch(() => {});
  } catch (error) {
    return interaction.editReply({ content: '❌ Rol verilirken bir hata oluştu.' }).catch(() => {});
  }
}

// ==========================================================
// OTOROL PANELİ (sadece Yönetici)
// ==========================================================
async function sunucuGetirYadaOlustur(guildId) {
  return (await Sunucu.findOne({ guildId })) || new Sunucu({ guildId });
}

async function otorolEtkilesim(interaction) {
  if (!yoneticiMi(interaction)) return yanit(interaction, '❌ Bu paneli sadece **Yönetici** yetkisi olanlar kullanabilir.');
  const id = interaction.customId;

  // --- Butonlar ---
  if (interaction.isButton()) {
    if (id === 'otorol_ekle_btn') {
      await interaction.deferReply({ flags: EPHEMERAL }).catch(() => {});
      const sunucu = await sunucuGetirYadaOlustur(interaction.guildId);
      const sinir = botRolSirasi(interaction.guild);

      const roller = interaction.guild.roles.cache
        .filter((r) => !r.managed && r.id !== interaction.guild.id && r.position < sinir && !sunucu.otoRoller.includes(r.id))
        .sort((a, b) => b.position - a.position)
        .first(25);

      if (roller.length === 0) {
        return interaction.editReply({ content: '❌ Eklenebilecek uygun rol bulunamadı. (Botun rolünün altında olan ve henüz eklenmemiş roller listelenir.)' }).catch(() => {});
      }

      const secenekler = roller.map((r) => new StringSelectMenuOptionBuilder().setLabel(kisalt(r.name, 100)).setValue(r.id));
      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder().setCustomId('otorol_secim_menu').setPlaceholder('Eklemek istediğiniz rolleri seçin (Çoklu seçim)').setMinValues(1).setMaxValues(roller.length).addOptions(secenekler)
      );
      return interaction.editReply({ components: [menu] }).catch(() => {});
    }

    if (id === 'otorol_sil_btn') {
      await interaction.deferReply({ flags: EPHEMERAL }).catch(() => {});
      const sunucu = await sunucuGetirYadaOlustur(interaction.guildId);
      sunucu.otoRoller = [];
      await sunucu.save();

      await interaction.message.edit(otorolPanel(sunucu)).catch(() => {});
      return interaction.editReply({ content: '✅ Tüm oto roller başarıyla kaldırıldı!' }).catch(() => {});
    }

    if (id === 'otorol_log_btn') {
      await interaction.deferReply({ flags: EPHEMERAL }).catch(() => {});
      const kanallar = interaction.guild.channels.cache.filter((c) => c.type === ChannelType.GuildText).first(25);
      if (kanallar.length === 0) return interaction.editReply({ content: '❌ Sunucuda metin kanalı bulunamadı.' }).catch(() => {});

      const secenekler = kanallar.map((c) => new StringSelectMenuOptionBuilder().setLabel(kisalt(c.name, 100)).setValue(c.id));
      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder().setCustomId('otorol_log_menu').setPlaceholder('Log kanalını seçin').addOptions(secenekler)
      );
      return interaction.editReply({ components: [menu] }).catch(() => {});
    }
    return;
  }

  // --- Seçim menüleri ---
  if (interaction.isStringSelectMenu()) {
    if (id === 'otorol_secim_menu') {
      const sunucu = await sunucuGetirYadaOlustur(interaction.guildId);
      sunucu.otoRoller = [...new Set([...sunucu.otoRoller, ...interaction.values])];
      await sunucu.save();

      await interaction.update({ content: '✅ Seçilen roller oto rol listesine eklendi!', components: [] });
      interaction.channel.send(otorolPanel(sunucu)).catch(() => {});
      return;
    }

    if (id === 'otorol_log_menu') {
      const sunucu = await sunucuGetirYadaOlustur(interaction.guildId);
      sunucu.otoRolLogKanalId = interaction.values[0];
      await sunucu.save();
      return interaction.update({ content: `✅ Log kanalı başarıyla <#${interaction.values[0]}> olarak ayarlandı!`, components: [] });
    }
  }
}

// ==========================================================
module.exports = {
  name: 'interactionCreate',
  async execute(client, interaction, config) {
    const id = interaction.customId;
    if (!id) return; // buton/menü/form değilse çık

    // Sadece bu dosyanın ilgilendiği etkileşimler (yardım ve oyunlar menüleri kendi collector'larında işleniyor)
    const bizim = id.startsWith('botlist_') || id.startsWith('rolal_') || id.startsWith('otorol_') || id.startsWith('reddet_sebep_');
    if (!bizim) return;

    try {
      if (interaction.isButton()) {
        if (id.startsWith('botlist_')) return await botlistButon(client, interaction, config);
        if (id.startsWith('rolal_')) return await rolAl(interaction);
        if (id.startsWith('otorol_')) return await otorolEtkilesim(interaction);
      } else if (interaction.isModalSubmit()) {
        if (id === 'botlist_form_gonder') return await botlistFormu(client, interaction);
        if (id.startsWith('reddet_sebep_')) return await botlistRedSebebi(client, interaction);
      } else if (interaction.isStringSelectMenu()) {
        if (id.startsWith('otorol_')) return await otorolEtkilesim(interaction);
      }
    } catch (err) {
      console.error('[ETKİLEŞİM HATASI]', id, err);
      const mesaj = { content: '❌ Bir hata oluştu, lütfen tekrar dene.', flags: EPHEMERAL };
      if (interaction.replied || interaction.deferred) interaction.followUp(mesaj).catch(() => {});
      else interaction.reply(mesaj).catch(() => {});
    }
  },
};
