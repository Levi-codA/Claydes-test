const Kullanici = require('../../models/Kullanici');
const Istatistik = require('../../models/Istatistik');
const eko = require('./ekonomi');
const { kart } = require('../core/stil');
const { komutAdi } = require('../dil/komutAdlari');
const { hataEmbed, kullaniciBul, kod } = require('../core/yardimci');

// Popülerlik hediyeleri. Yeni hediye eklemek için buraya bir satır ve dil dosyasına "pop_<id>" yazman yeterli.
// Market numaraları bu sıraya göre verilir. gül/tüy sayaçları eski alan adlarında tutulur.
const ITEMLER = {
  gul: { ad: 'Gül', adEn: 'Rose', emoji: '🌹', fiyat: 10000, puan: 100, alan: 'gulGonderilen' },
  tuy: { ad: 'Tüy', adEn: 'Feather', emoji: '🪶', fiyat: 50000, puan: 600, alan: 'tuyGonderilen' },
  kahve: { ad: 'Kahve', adEn: 'Coffee', emoji: '☕', fiyat: 2500, puan: 20 },
  cikolata: { ad: 'Çikolata', adEn: 'Chocolate', emoji: '🍫', fiyat: 5000, puan: 45 },
  ayicik: { ad: 'Oyuncak Ayı', adEn: 'Teddy Bear', emoji: '🧸', fiyat: 100000, puan: 1300 },
  tac: { ad: 'Taç', adEn: 'Crown', emoji: '👑', fiyat: 500000, puan: 7000 },
  yuzuk: { ad: 'Elmas Yüzük', adEn: 'Diamond Ring', emoji: '💍', fiyat: 2000000, puan: 30000 },
};

const UNVANLAR = [[100000, 'pop_u_4'], [25000, 'pop_u_3'], [5000, 'pop_u_2'], [500, 'pop_u_1'], [0, 'pop_u_0']];
const popUnvani = (puan) => UNVANLAR.find(([esik]) => (puan || 0) >= esik)[1];

async function gonder(client, message, args, config, tur) {
  const tr = config.t;
  const item = ITEMLER[tur];
  const ad = eko.urunAdi(item, config.dil);

  const hedef = await kullaniciBul(client, args[0]);
  if (!hedef) return message.reply({ embeds: [hataEmbed(tr('err_mention', { usage: tr('pop_usage', { p: config.prefix }) }))] });
  if (hedef.id === message.author.id) return message.reply({ embeds: [hataEmbed(tr('err_self'))] });
  if (hedef.bot) return message.reply({ embeds: [hataEmbed(tr('err_bot'))] });

  const not = kod(args.slice(1).join(' '), 150);

  const dusen = await eko.coinDus(message.author.id, item.fiyat);
  if (!dusen) {
    const k = await eko.hesapGetir(message.author.id);
    return message.reply({ embeds: [hataEmbed(tr('err_money', { coin: eko.sayi(k.coin) }) + `\n(${item.emoji} ${eko.sayi(item.fiyat)} 🪙)`)] });
  }

  const alici = await Kullanici.findOneAndUpdate(
    { userId: hedef.id }, { $inc: { populerlik: item.puan } },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );
  const sayac = item.alan || `hediye.${tur}`;
  const gonderen = await Kullanici.findOneAndUpdate({ userId: message.author.id }, { $inc: { [sayac]: 1 } }, { returnDocument: 'after' });
  const genel = await Istatistik.findOneAndUpdate({ anahtar: tur }, { $inc: { deger: 1 } }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });
  const adet = (item.alan ? gonderen?.[item.alan] : gonderen?.hediye?.[tur]) || 1;

  const embed = kart(client, tr('ekn_pop_title'), '#FF6FA5')
    .setThumbnail(hedef.displayAvatarURL({ size: 256 }))
    .setDescription(
      `## ${item.emoji} ${ad}\n${tr('pop_sent', { gonderen: `${message.author}`, hedef: `${hedef}`, puan: eko.sayi(item.puan) })}` +
      (not ? `\n> ${not}` : '')
    )
    .addFields(
      { name: tr('lbl_pop'), value: `🦋 ${eko.sayi(alici.populerlik)}`, inline: true },
      { name: tr('pf_title'), value: tr(popUnvani(alici.populerlik)), inline: true },
      { name: tr('pop_your_count'), value: `${item.emoji} ${adet}`, inline: true }
    )
    .setFooter({ text: `${tr('pop_global', { n: genel.deger, ad })} • ${config.prefix}${komutAdi('hesap-bilgi', config.dil)}` });
  return message.reply({ embeds: [embed], allowedMentions: { parse: ['users'], repliedUser: false } });
}

module.exports = { ITEMLER, popUnvani, gonder };
