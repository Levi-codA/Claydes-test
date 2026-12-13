const { EmbedBuilder, escapeMarkdown } = require('discord.js');
const { t } = require('../dil');

// tr verilmezse Türkçe kullanılır (embed'ler sunucu diliyle çağrılır: tr = await dilAl(guildId))
const TR_VARSAYILAN = (k, v) => t('tr', k, v);

// ==========================================================
// AYARLAR – burayı kendine göre doldur
// ==========================================================

// Emojileri buraya yaz (boş bırakırsan o satırda emoji görünmez).
// Örnek: onay: '<:onay:123456789012345678>'   veya   onay: '✅'
const EMOJI = {
  onay: '',       // ✅  "Botunuz onay sırasına eklenmiştir" / "başarıyla onaylanmıştır" / "Tebrikler botunuz onaylandı"
  bekle: '',      // "Şimdi yapmanız gereken sabırlı olup..."
  yetkili: '',    // "Onaylayan yetkili"
  sertifika: '',  // "Botuna sertifika almaya ne dersin?"
  test: '',       // "#bot-test kanalında bakabilirsin!"
};

// "BOTUNUZ ONAYLANDI" büyük görselinin linki (boş bırakırsan görsel olmaz)
const GORSEL = { onay: '' };

// Başlık biçimi. Daha büyük başlık istersen:  (t) => `### ● ${t}`
const BASLIK = (t) => `**● ${t}**`;

// ==========================================================

const MAVI = '#3498DB';

// "✅ ● Yazı" biçiminde satır (emoji boşsa sadece "● Yazı")
const satir = (emoji, metin) => `${emoji ? `${emoji} ` : ''}● ${metin}`;

// Satırları alıntı bloğu (sol çizgi) yapar
const alinti = (...satirlar) => satirlar.filter((s) => s !== null && s !== undefined).map((s) => `> ${s}`).join('\n');

// "genel" -> "Genel"
const turBicim = (tur, tr) => {
  const s = String(tur || '').trim() || tr('bl_type_default');
  return s.charAt(0).toLocaleUpperCase(tr.dil === 'en' ? 'en-US' : 'tr-TR') + s.slice(1);
};

function temel(guild, baslik) {
  const ikon = guild.iconURL() || undefined;
  const e = new EmbedBuilder()
    .setColor(MAVI)
    .setAuthor({ name: `${guild.name} ● ${baslik}`, iconURL: ikon })
    .setFooter({ text: `${guild.name} ● ${baslik}`, iconURL: ikon });
  if (ikon) e.setThumbnail(ikon);
  return e;
}

// 1) Başvuru yapılınca yetkili kanalına düşen mesaj (butonların olduğu mesaj)
function basvuruEmbed({ guild, botId, sahipId, prefix, tur, tr = TR_VARSAYILAN }) {
  const aciklama = [
    alinti(
      satir(EMOJI.onay, tr('bl_m_queued')),
      satir(EMOJI.bekle, tr('bl_wait_patient'))
    ),
    '',
    BASLIK(tr('bl_f_name')), `<@${botId}>`, '',
    BASLIK(tr('bl_f_prefix')), escapeMarkdown(String(prefix)), '',
    BASLIK(tr('bl_f_owner')), `<@${sahipId}>`, '',
    BASLIK(tr('bl_f_type')), escapeMarkdown(String(tur)),
  ].join('\n');
  return temel(guild, tr('bl_m_apply_log')).setDescription(aciklama);
}

// 2) Onaylanınca aynı mesajın dönüşeceği "onaylandı" mesajı
//    yetkili: "<@123>" gibi etiket ya da "Otomatik Onay" gibi bir yazı
function onayEmbed({ guild, botId, sahipId, tur, yetkili, testKanalId, sertifikaKanalId, tr = TR_VARSAYILAN }) {
  const ust = [
    satir(EMOJI.onay, tr('bl_m_approved')),
    satir(EMOJI.yetkili, tr('bl_m_approved_by', { yetkili })),
  ];
  if (sertifikaKanalId) ust.push(satir(EMOJI.sertifika, tr('bl_m_cert_ask', { kanal: sertifikaKanalId })));

  const alt = [satir(EMOJI.onay, tr('bl_m_congrats'))];
  if (testKanalId) alt.push(satir(EMOJI.test, tr('bl_m_test', { kanal: testKanalId })));

  const aciklama = [
    alinti(...ust),
    '',
    BASLIK(tr('bl_f_name')), `<@${botId}>`, '',
    BASLIK(tr('bl_f_owner')), `<@${sahipId}>`, '',
    BASLIK(tr('bl_f_type')), escapeMarkdown(turBicim(tur, tr)), '',
    alinti(...alt),
  ].join('\n');

  const e = temel(guild, tr('bl_m_approve_log')).setDescription(aciklama);
  if (GORSEL.onay && /^https?:\/\//.test(GORSEL.onay)) e.setImage(GORSEL.onay);
  return e;
}

module.exports = { EMOJI, GORSEL, basvuruEmbed, onayEmbed };
