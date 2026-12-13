const { AttachmentBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi/ekonomi');
const { popUnvani } = require('../../utils/ekonomi/populerlik');
const { profilKarti } = require('../../utils/gorsel/profil');
const { kart } = require('../../utils/core/stil');
const { kullaniciBul } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const hedef = (await kullaniciBul(client, args[0])) || message.author;
  const k = await eko.hesapGetir(hedef.id);
  const rutbe = eko.rutbeAdi(eko.rutbeBul(k.seviye), client.user.username, config.dil);
  const gerekli = eko.xpGerekli(k.seviye);
  const kazma = k.kazmalar.filter((x) => x.kalan > 0).length;

  const kutular = [
    { baslik: tr('lbl_coin'), deger: eko.sayi(k.coin) },
    { baslik: tr('lbl_level'), deger: String(k.seviye) },
    { baslik: tr('lbl_pop'), deger: eko.sayi(k.populerlik) },
    { baslik: tr('pf_title'), deger: tr(popUnvani(k.populerlik)) },
    { baslik: tr('lbl_premium'), deger: eko.premiumMu(k) ? tr('active') : tr('inactive') },
    { baslik: tr('env_pick'), deger: String(kazma) },
  ];

  const embed = kart(client, tr('acc_title'), '#6C7BFF').setDescription(`${hedef}`);
  const yuk = { embeds: [embed], allowedMentions: { parse: [], repliedUser: false } };
  try {
    const png = await profilKarti({
      ad: hedef.username,
      avatar: hedef.displayAvatarURL({ extension: 'png', size: 256 }),
      rozet: eko.rozet(k, tr), rutbe, premium: eko.premiumMu(k),
      seviyeYazisi: `${tr('lbl_level')} ${k.seviye}`, xp: k.xp, gerekli, kutular,
    });
    embed.setImage('attachment://profil.png');
    yuk.files = [new AttachmentBuilder(png, { name: 'profil.png' })];
  } catch (err) {
    console.error('[HESAP] Profil kartı çizilemedi:', err.message);
    embed.addFields(kutular.map((x) => ({ name: x.baslik, value: x.deger, inline: true })));
  }
  return message.reply(yuk);
};
