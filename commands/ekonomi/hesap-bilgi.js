const { EmbedBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi/ekonomi');
const { kullaniciBul } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const hedef = (await kullaniciBul(client, args[0])) || message.author;
  const k = await eko.hesapGetir(hedef.id);
  const rutbe = eko.rutbeBul(k.seviye);

  const embed = new EmbedBuilder()
    .setColor('#3498DB')
    .setAuthor({ name: `${client.user.username} | ${tr('acc_title')}`, iconURL: client.user.displayAvatarURL() })
    .setThumbnail(hedef.displayAvatarURL({ size: 256 }))
    .setDescription(`🤖 • ${tr('acc_intro')}\n📖 • \`${config.prefix}yardım\``)
    .addFields(
      { name: `🪪 • ${tr('lbl_name')}`, value: hedef.username, inline: false },
      { name: `🪙 • ${tr('lbl_coin')}`, value: eko.sayi(k.coin), inline: false },
      { name: `⬆️ • ${tr('lbl_level')}`, value: `${k.seviye}  (${eko.sayi(k.xp)}/${eko.sayi(eko.xpGerekli(k.seviye))} XP)`, inline: false },
      { name: `🌎 • ${tr('lbl_country')}`, value: k.ulke || tr('not_set'), inline: false },
      { name: `♏ • ${tr('lbl_sign')}`, value: k.burc ? eko.burcAdi(k.burc, config.dil) : tr('not_set'), inline: false },
      { name: `⭐ • ${tr('lbl_premium')}`, value: eko.premiumMu(k) ? tr('active') : tr('inactive'), inline: false },
      { name: `🌐 • ${tr('lbl_badge')}`, value: eko.rozet(k, tr), inline: false },
      { name: `🦋 • ${tr('lbl_pop')}`, value: eko.sayi(k.populerlik), inline: false },
      { name: `${rutbe.emoji} • ${tr('lbl_rank')}`, value: eko.rutbeAdi(rutbe, client.user.username, config.dil), inline: false }
    )
    .setFooter({ text: tr('used_footer', { tag: message.author.tag }) });
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
