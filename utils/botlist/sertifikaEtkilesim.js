const {
  EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle,
  ModalBuilder, TextInputBuilder, TextInputStyle, PermissionsBitField,
} = require('discord.js');

const Sunucu = require('../../models/Sunucu');
const Basvuru = require('../../models/Basvuru');
const { kod } = require('../core/yardimci');
const { dilAl } = require('../dil');
const S = require('./sertifika');

const EPHEMERAL = 64;

const yanit = (interaction, content) => interaction.reply({ content, flags: EPHEMERAL }).catch(() => {});
const yoneticiMi = (i) => Boolean(i.member?.permissions?.has(PermissionsBitField.Flags.Administrator));

// Sertifika yetkilisi: Yönetici ya da botlist yetkili rolüne sahip olanlar
function yetkiliMi(i, sunucu) {
  if (yoneticiMi(i)) return true;
  const rolId = sunucu?.botlist?.gelistiriciRolId;
  return Boolean(rolId && i.member?.roles?.cache?.has(rolId));
}

function butonlariKapat(mesaj) {
  const ilkSatir = mesaj.components?.[0];
  if (!ilkSatir) return [];
  return [new ActionRowBuilder().addComponents(ilkSatir.components.map((c) => ButtonBuilder.from(c).setDisabled(true)))];
}

// ==========================================================
// BUTONLAR
// ==========================================================
async function sertifikaButon(client, interaction) {
  const id = interaction.customId;
  const tr = await dilAl(interaction.guildId);

  // --- Başvuru formunu aç ---
  if (id === 'sertifika_basvuru_baslat') {
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
    const ayar = sunucu?.sertifika;
    if (!ayar?.yetkiliKanalId || !ayar?.logKanalId) return yanit(interaction, tr('bl_c_not_setup'));
    if (ayar.aktifMi === false) return yanit(interaction, tr('bl_c_closed_long'));

    const modal = new ModalBuilder().setCustomId('sertifika_form_gonder').setTitle(tr('bl_c_form_title'));
    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('bot_id').setLabel(tr('bl_in_botid')).setPlaceholder(tr('bl_in_botid_ph')).setStyle(TextInputStyle.Short).setRequired(true)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('bot_tur').setLabel(tr('bl_in_type')).setPlaceholder(tr('bl_in_type_ph')).setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(30)
      )
    );
    return interaction.showModal(modal);
  }

  // --- Sertifikayı ver ---
  if (id.startsWith('sertifika_onayla_')) {
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
    const ayar = sunucu?.sertifika;
    if (!ayar) return yanit(interaction, tr('bl_c_settings_missing'));
    if (!yetkiliMi(interaction, sunucu)) return yanit(interaction, tr('bl_no_authority'));

    const botId = id.split('_')[3];

    // Atomik: aynı anda iki yetkili basarsa sadece biri sertifikayı verebilir
    const basvuru = await Basvuru.findOneAndUpdate(
      { botId, guildId: interaction.guildId, sertifikaDurum: 'bekliyor' },
      { $set: { sertifikaDurum: 'verildi', sertifikaYetkiliId: interaction.user.id } },
      { new: true }
    );
    if (!basvuru) return interaction.update({ components: butonlariKapat(interaction.message) }).catch(() => {});

    const toplam = await Basvuru.countDocuments({ guildId: interaction.guildId, sertifikaYetkiliId: interaction.user.id, sertifikaDurum: 'verildi' });

    const yetkiliMesaj = new EmbedBuilder()
      .setColor('Green')
      .setAuthor({ name: tr('bl_c_granted_author', { bot: client.user.username }), iconURL: client.user.displayAvatarURL() })
      .setDescription(`● **${tr('bl_f_name')}**\n<@${botId}>\n● **${tr('bl_f_owner')}**\n<@${basvuru.sahipId}>\n● **${tr('bl_f_type')}**\n${basvuru.sertifikaTur || tr('bl_unspecified')}\n● **${tr('bl_c_issuer')}**\n${interaction.user}`)
      .setTimestamp();
    await interaction.update({ embeds: [yetkiliMesaj], components: butonlariKapat(interaction.message) });

    // Sertifikalı bot rolünü ver
    let rolHatasi = false;
    if (ayar.rolId) {
      const botUyesi = await interaction.guild.members.fetch(botId).catch(() => null);
      if (!botUyesi) rolHatasi = true;
      else await botUyesi.roles.add(ayar.rolId).catch(() => { rolHatasi = true; });
    }

    // Herkese açık log mesajı
    const logKanal = interaction.guild.channels.cache.get(ayar.logKanalId);
    if (logKanal) {
      await logKanal.send({
        content: `<@${basvuru.sahipId}>`,
        embeds: [S.onayEmbed({ guild: interaction.guild, botId, sahipId: basvuru.sahipId, tur: basvuru.sertifikaTur || tr('bl_unspecified'), yetkiliId: interaction.user.id, toplam, tr })],
      }).catch((err) => console.error('[SERTİFİKA] Log gönderilemedi:', err.message));
    }

    if (rolHatasi) {
      interaction.followUp({ content: tr('bl_c_role_fail'), flags: EPHEMERAL }).catch(() => {});
    }
    return;
  }

  // --- Reddet (sebep formu aç) ---
  if (id.startsWith('sertifika_reddet_')) {
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
    if (!sunucu?.sertifika) return yanit(interaction, tr('bl_c_settings_missing'));
    if (!yetkiliMi(interaction, sunucu)) return yanit(interaction, tr('bl_no_authority'));

    const [, , sahipId, botId] = id.split('_');
    const modal = new ModalBuilder().setCustomId(`sertifika_redsebep_${sahipId}_${botId}`).setTitle(tr('bl_reject_title'));
    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('red_sebebi').setLabel(tr('bl_c_reason_input')).setPlaceholder(tr('bl_c_reason_ph')).setStyle(TextInputStyle.Paragraph).setRequired(true).setMaxLength(500)
      )
    );
    return interaction.showModal(modal);
  }

  // --- Başvuru mesajını gönder ---
  if (id === 'sertifika_mesaj_gonder') {
    if (!yoneticiMi(interaction)) return yanit(interaction, tr('bl_no_perm'));
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
    const ayar = sunucu?.sertifika;
    if (!ayar?.basvuruKanalId) return yanit(interaction, tr('bl_apply_ch_notset'));

    const kanal = interaction.guild.channels.cache.get(ayar.basvuruKanalId);
    if (!kanal) return yanit(interaction, tr('bl_apply_ch_missing'));

    const aciklama = [
      tr('bl_c_msg_intro'),
      tr('bl_c_msg_required'),
      '',
      S.satir(S.EMOJI.carpi, tr('bl_c_nohours', { kapanis: S.SAAT.kapanis })),
      S.satir(S.EMOJI.saat, tr('bl_c_hours', { acilis: S.SAAT.acilis })),
    ];

    const embed = new EmbedBuilder()
      .setColor('#FFFF00')
      .setTitle(tr('bl_c_msg_title'))
      .setDescription(aciklama.join('\n'))
      .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() || undefined });
    const buton = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('sertifika_basvuru_baslat').setLabel(tr('bl_c_msg_btn')).setStyle(ButtonStyle.Primary)
    );

    try {
      await kanal.send({ embeds: [embed], components: [buton] });
    } catch (err) {
      return yanit(interaction, tr('bl_cant_send', { kanal: `${kanal}` }));
    }
    return yanit(interaction, tr('bl_c_msg_sent', { kanal: `${kanal}` }));
  }

  // --- Sistemi aç / kapat ---
  if (id === 'sertifika_durum_degistir') {
    if (!yoneticiMi(interaction)) return yanit(interaction, tr('bl_no_perm'));
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId });
    if (!sunucu?.sertifika) return yanit(interaction, tr('bl_sys_missing'));

    const yeniDurum = sunucu.sertifika.aktifMi === false;
    sunucu.sertifika.aktifMi = yeniDurum;
    await sunucu.save();

    await interaction.update({ components: [S.panelButonlari(yeniDurum, tr)] });
    return interaction.followUp({ content: tr(yeniDurum ? 'bl_c_sys_on' : 'bl_c_sys_off'), flags: EPHEMERAL }).catch(() => {});
  }
}

// ==========================================================
// FORM: sertifika başvurusu
// ==========================================================
async function sertifikaFormu(client, interaction) {
  await interaction.deferReply({ flags: EPHEMERAL });
  const tr = await dilAl(interaction.guildId);

  const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
  const ayar = sunucu?.sertifika;
  if (!ayar?.yetkiliKanalId || !ayar?.logKanalId) return interaction.editReply({ content: tr('bl_c_not_setup') });
  if (ayar.aktifMi === false) return interaction.editReply({ content: tr('bl_c_closed') });

  const botId = interaction.fields.getTextInputValue('bot_id').trim();
  const tur = kod(interaction.fields.getTextInputValue('bot_tur').trim(), 30) || tr('bl_type_default');

  if (!/^\d{15,25}$/.test(botId)) return interaction.editReply({ content: tr('bl_bad_botid') });

  const basvuru = await Basvuru.findOne({ botId, guildId: interaction.guildId });
  if (!basvuru || basvuru.durum !== 'onaylandi') return interaction.editReply({ content: tr('bl_c_not_approved') });
  if (basvuru.sahipId !== interaction.user.id) return interaction.editReply({ content: tr('bl_c_not_owner') });
  if (basvuru.sertifikaDurum === 'bekliyor') return interaction.editReply({ content: tr('bl_c_pending') });
  if (basvuru.sertifikaDurum === 'verildi') return interaction.editReply({ content: tr('bl_c_already') });

  const yetkiliKanal = interaction.guild.channels.cache.get(ayar.yetkiliKanalId);
  const logKanal = interaction.guild.channels.cache.get(ayar.logKanalId);
  if (!yetkiliKanal || !logKanal) return interaction.editReply({ content: tr('bl_c_no_channels') });

  // Önce başvuruyu "sıraya al" (çift tıklamaya karşı atomik)
  const alinan = await Basvuru.findOneAndUpdate(
    { _id: basvuru._id, sertifikaDurum: { $nin: ['bekliyor', 'verildi'] } },
    { $set: { sertifikaDurum: 'bekliyor', sertifikaTur: tur, sertifikaYetkiliId: null } },
    { new: true }
  );
  if (!alinan) return interaction.editReply({ content: tr('bl_c_processing') });

  // Yetkililere gönder
  let gonderilen;
  try {
    gonderilen = await yetkiliKanal.send({
      content: sunucu.botlist?.gelistiriciRolId ? `<@&${sunucu.botlist.gelistiriciRolId}>` : undefined,
      embeds: [S.yetkiliEmbed({ kullanici: interaction.user, botId, tur, tr })],
      components: [S.yetkiliButonlar(interaction.user.id, botId, tr)],
    });
  } catch (err) {
    console.error('[SERTİFİKA] Yetkili kanalına gönderilemedi:', err.message);
    await Basvuru.updateOne({ _id: basvuru._id }, { $set: { sertifikaDurum: null } });
    return interaction.editReply({ content: tr('bl_not_forwarded') });
  }
  await Basvuru.updateOne({ _id: basvuru._id }, { $set: { sertifikaMesajId: gonderilen.id } });

  // Herkese açık "sıraya eklendi" mesajı
  const sirada = await Basvuru.countDocuments({ guildId: interaction.guildId, sertifikaDurum: 'bekliyor' });
  const icerik = [`<@${interaction.user.id}>`, sunucu.botlist?.gelistiriciRolId ? `<@&${sunucu.botlist.gelistiriciRolId}>` : null].filter(Boolean).join(' | ');
  await logKanal.send({
    content: icerik,
    embeds: [S.siraEmbed({ guild: interaction.guild, botId, sahipId: interaction.user.id, tur, sirada, tr })],
  }).catch((err) => console.error('[SERTİFİKA] Log gönderilemedi:', err.message));

  return interaction.editReply({ content: tr('bl_c_received', { kanal: `${logKanal}` }) });
}

// ==========================================================
// FORM: reddetme sebebi
// ==========================================================
async function sertifikaRedSebebi(client, interaction) {
  const tr = await dilAl(interaction.guildId);
  const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
  const ayar = sunucu?.sertifika;
  if (!ayar) return yanit(interaction, tr('bl_c_settings_missing'));
  if (!yetkiliMi(interaction, sunucu)) return yanit(interaction, tr('bl_no_authority'));

  const [, , sahipId, botId] = interaction.customId.split('_');
  const sebep = kod(interaction.fields.getTextInputValue('red_sebebi'), 500);

  // Atomik: sadece hâlâ bekleyen başvuru reddedilebilir; reddedilince tekrar başvurabilsin diye sıfırlanır
  const basvuru = await Basvuru.findOneAndUpdate(
    { botId, guildId: interaction.guildId, sertifikaDurum: 'bekliyor' },
    { $set: { sertifikaDurum: null, sertifikaMesajId: null, sertifikaYetkiliId: null } }
  );
  if (!basvuru) return yanit(interaction, tr('bl_c_already_done'));

  await interaction.reply({ content: tr('bl_c_rejected_ok'), flags: EPHEMERAL }).catch(() => {});

  const yetkiliMesaj = new EmbedBuilder()
    .setColor('Red')
    .setAuthor({ name: tr('bl_c_rejected_author', { bot: client.user.username }), iconURL: client.user.displayAvatarURL() })
    .setDescription(`● **${tr('bl_f_name')}**\n<@${botId}>\n● **${tr('bl_f_owner')}**\n<@${sahipId}>\n● **${tr('bl_f_rejector')}**\n${interaction.user}\n● **${tr('bl_f_reason')}**\n\`\`\`${sebep}\`\`\``)
    .setTimestamp();
  if (interaction.message) {
    await interaction.message.edit({ embeds: [yetkiliMesaj], components: butonlariKapat(interaction.message) }).catch(() => {});
  }

  const logKanal = interaction.guild.channels.cache.get(ayar.logKanalId);
  if (logKanal) {
    await logKanal.send({
      content: `<@${basvuru.sahipId}>`,
      embeds: [S.redEmbed({ guild: interaction.guild, botId, sahipId: basvuru.sahipId, tur: basvuru.sertifikaTur || tr('bl_unspecified'), yetkiliId: interaction.user.id, sebep, tr })],
    }).catch((err) => console.error('[SERTİFİKA] Log gönderilemedi:', err.message));
  }
}

module.exports = { sertifikaButon, sertifikaFormu, sertifikaRedSebebi };
