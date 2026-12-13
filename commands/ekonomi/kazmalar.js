const eko = require('../../utils/ekonomi/ekonomi');
const { kart } = require('../../utils/core/stil');
const { komutAdi } = require('../../utils/dil/komutAdlari');

// Envanter: sahip olduğun kazmaları gösterir (satın almak için C!market)
module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const k = await eko.hesapGetir(message.author.id);

  const satirlar = k.kazmalar.filter((x) => x.kalan > 0).map((x) => {
    const t = eko.KAZMALAR.find((y) => y.id === x.id);
    return t ? `${t.emoji} **${eko.urunAdi(t, config.dil)}** — ${x.kalan} ${tr('env_uses')}` : null;
  }).filter(Boolean);

  const p = config.prefix;
  const embed = kart(client, tr('env_pick'), '#E67E22')
    .setDescription(`${satirlar.join('\n') || `\`${tr('env_none')}\``}\n\n🏪 \`${p}market\`  •  ⛏️ \`${p}${komutAdi('maden-kaz', config.dil)}\``)
    .setFooter({ text: tr('mk_balance', { coin: eko.sayi(k.coin) }) });
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
