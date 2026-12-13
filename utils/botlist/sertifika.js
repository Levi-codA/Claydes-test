const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { t } = require('../dil');

// tr verilmezse Türkçe kullanılır (embed'ler sunucu diliyle çağrılır: tr = await dilAl(guildId))
const TR_VARSAYILAN = (k, v) => t('tr', k, v);

// ==========================================================
// AYARLAR – burayı kendine göre doldur
// ==========================================================

// Emojileri buraya yaz (boş bırakırsan o satırda emoji görünmez).
// Örnek: onay: '<:onay:123456789012345678>'   veya   onay: '✅'
const EMOJI = {
  onay: '',     // ✅  "Botunuz sertifika sırasına eklenmiştir" / "başarıyla sertifikalandı"
  bekle: '',    // sabırlı ol satırı
  yetkili: '',  // "Seçen yetkili" satırı
  carpi: '',    // ❌  "01:00 den itibaren sertifika onaylanmaz"
  saat: '',     // "Başvurulara 08:00'den sonra bakılır"
  sira: '',     // "Sırada olan botlar"
  kupa: '',     // "Yetkilinin toplam seçme sayısı"
  tebrik: '',   // "Tebrikler botunuz artık sertifikalı"
  red: '',      // reddedildi mesajı
};

// Sertifika onay saatleri (sadece bilgi metni olarak gösterilir)
const SAAT = { kapanis: '01:00', acilis: '08:00' };

// Embed'lerin altında görünecek büyük görsel linkleri (boş bırakırsan görsel olmaz)
const GORSEL = { sira: '', onay: '', red: '' };

// ==========================================================

const SARI = '#FFFF00';

// "✅ • Yazı" biçiminde satır üretir (emoji boşsa sadece "• Yazı")
const satir = (emoji, metin) => `${emoji ? `${emoji} ` : ''}• ${metin}`;

function temel(guild, renk, baslik) {
  const ikon = guild.iconURL() || undefined;
  const e = new EmbedBuilder()
    .setColor(renk)
    .setAuthor({ name: `${guild.name} • ${baslik}`, iconURL: ikon })
    .setFooter({ text: `${guild.name} • ${baslik}`, iconURL: ikon });
  if (ikon) e.setThumbnail(ikon);
  return e;
}

const gorselEkle = (embed, url) => {
  if (url && /^https?:\/\//.test(url)) embed.setImage(url);
  return embed;
};

// Bot bilgisi bloğu: Bot Adı / Bot Sahibi / Bot Türü
const botBilgi = (botId, sahipId, tur, tr) => [
  `● **${tr('bl_f_name')}**`, `<@${botId}>`, '',
  `● **${tr('bl_f_owner')}**`, `<@${sahipId}>`, '',
  `● **${tr('bl_f_type')}**`, tur,
];

// 1) Başvuru yapılınca log kanalına düşen "sıraya eklendi" mesajı
function siraEmbed({ guild, botId, sahipId, tur, sirada, tr = TR_VARSAYILAN }) {
  const satirlar = [
    satir(EMOJI.onay, tr('bl_c_queued')),
    satir(EMOJI.bekle, tr('bl_wait_patient')),
    '',
    ...botBilgi(botId, sahipId, tur, tr),
    '',
    `● **${tr('bl_c_about')}**`,
    satir(EMOJI.carpi, tr('bl_c_nohours', { kapanis: SAAT.kapanis })),
    satir(EMOJI.saat, tr('bl_c_hours', { acilis: SAAT.acilis })),
    satir(EMOJI.sira, tr('bl_c_queue', { sirada })),
  ];

  const e = temel(guild, SARI, tr('bl_c_log')).setDescription(satirlar.join('\n'));
  return gorselEkle(e, GORSEL.sira);
}

// 2) Yetkili onaylayınca log kanalına düşen "sertifikalandı" mesajı
function onayEmbed({ guild, botId, sahipId, tur, yetkiliId, toplam, tr = TR_VARSAYILAN }) {
  const satirlar = [
    satir(EMOJI.onay, tr('bl_c_done')),
    satir(EMOJI.yetkili, tr('bl_c_picked_by', { id: yetkiliId })),
  ];
  satirlar.push(
    '',
    ...botBilgi(botId, sahipId, tur, tr),
    '',
    `● **${tr('bl_c_issuer')}**`, `<@${yetkiliId}>`,
    ''
  );
  satirlar.push(satir(EMOJI.tebrik, tr('bl_c_congrats')));
  satirlar.push(satir(EMOJI.kupa, tr('bl_c_total', { toplam })));

  const e = temel(guild, SARI, tr('bl_c_log')).setDescription(satirlar.join('\n'));
  return gorselEkle(e, GORSEL.onay);
}

// 3) Reddedilince log kanalına düşen mesaj
function redEmbed({ guild, botId, sahipId, tur, yetkiliId, sebep, tr = TR_VARSAYILAN }) {
  const satirlar = [
    satir(EMOJI.red, tr('bl_c_rejected')),
    satir(EMOJI.yetkili, tr('bl_c_rejected_by', { id: yetkiliId })),
    '',
    ...botBilgi(botId, sahipId, tur, tr),
    '',
    `● **${tr('bl_f_reason')}**`, `\`\`\`${sebep}\`\`\``,
    satir(EMOJI.bekle, tr('bl_c_retry')),
  ];
  const e = temel(guild, '#ED4245', tr('bl_c_log')).setDescription(satirlar.join('\n'));
  return gorselEkle(e, GORSEL.red);
}

// Yetkili kanalına düşen başvuru mesajı (onayla / reddet butonlu)
function yetkiliEmbed({ kullanici, botId, tur, tr = TR_VARSAYILAN }) {
  return new EmbedBuilder()
    .setColor('#2b2d31')
    .setAuthor({ name: tr('bl_c_staff_author', { tag: kullanici.tag }), iconURL: kullanici.displayAvatarURL() })
    .setDescription(
      [tr('bl_c_staff_tip'), '',
        ...botBilgi(botId, kullanici.id, tur, tr), '',
        `• **${tr('bl_f_id')}**`, `\`${botId}\``].join('\n')
    )
    .setTimestamp();
}

// Yetkili mesajındaki butonlar
const yetkiliButonlar = (sahipId, botId, tr = TR_VARSAYILAN) =>
  new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`sertifika_onayla_${sahipId}_${botId}`).setLabel(tr('bl_c_btn_grant')).setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(`sertifika_reddet_${sahipId}_${botId}`).setLabel(tr('bl_c_btn_reject')).setStyle(ButtonStyle.Danger)
  );

// Kurulum sonrası yönetim paneli butonları
const panelButonlari = (aktif = true, tr = TR_VARSAYILAN) =>
  new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('sertifika_mesaj_gonder').setLabel(tr('bl_btn_send_msg')).setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId('sertifika_durum_degistir')
      .setLabel(tr(aktif ? 'bl_btn_close' : 'bl_btn_open'))
      .setStyle(aktif ? ButtonStyle.Danger : ButtonStyle.Success)
  );

module.exports = { EMOJI, SAAT, GORSEL, satir, siraEmbed, onayEmbed, redEmbed, yetkiliEmbed, yetkiliButonlar, panelButonlari };
