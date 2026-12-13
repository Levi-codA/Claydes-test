const { kart } = require('../../utils/core/stil');
const eko = require('../../utils/ekonomi/ekonomi');
const { hataEmbed, kullaniciBul, kod } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const hedef = await kullaniciBul(client, args[0]);
  if (!hedef) return message.reply({ embeds: [hataEmbed(tr('err_mention', { usage: tr('ekn_usage_pay', { p: config.prefix }) }))] });
  if (hedef.id === message.author.id) return message.reply({ embeds: [hataEmbed(tr('tr_self'))] });
  if (hedef.bot) return message.reply({ embeds: [hataEmbed(tr('err_bot'))] });

  const gonderenHesap = await eko.hesapGetir(message.author.id);
  const miktar = eko.miktarCoz(args[1], gonderenHesap.coin);
  if (!miktar) return message.reply({ embeds: [hataEmbed(tr('err_amount'))] });

  const dusen = await eko.coinDus(message.author.id, miktar);
  if (!dusen) return message.reply({ embeds: [hataEmbed(tr('err_money', { coin: eko.sayi(gonderenHesap.coin) }))] });
  await eko.coinEkle(hedef.id, miktar);

  const not = kod(args.slice(2).join(' '), 200);
  const embed = kart(client, tr('tr_title'), '#3498DB')
    .setDescription(`## 🪙 ${eko.sayi(miktar)}\n${message.author} → ${hedef}` + (not ? `\n> ${not}` : ''))
    .setFooter({ text: tr('used_footer', { tag: message.author.tag }) });
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
