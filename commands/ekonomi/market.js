const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi/ekonomi');
const { katalog, kazmaAl } = require('../../utils/ekonomi/market');
const { baslik, yazar } = require('../../utils/core/stil');
const { E, MARKET_GORSEL } = require('../../utils/core/emojiler');

function anaEmbed(client, tr) {
  const e = new EmbedBuilder()
    .setColor('#FFFFFF')
    .setAuthor(yazar(client, tr('t_market')))
    .setDescription(`${baslik(tr('mk_menu_title'), 2)}\n${tr('mk_menu_desc')}`);
  if (MARKET_GORSEL && /^https?:\/\//.test(MARKET_GORSEL)) e.setImage(MARKET_GORSEL);
  return e;
}

function satirlar(urun, tr, dil, sayi) {
  const ad = eko.urunAdi(urun, dil);
  if (urun.tur === 'kazma') {
    const k = urun.kazma;
    return `**${urun.no}** • ${urun.emoji} **${ad}**\n` +
      `> 💰 ${tr('mk_price')}: **${sayi(urun.fiyat)}** ${E.coin} • 🔧 ${tr('mk_uses')}: **${k.hak}**\n` +
      `> ⛏️ ${tr('mk_earn')}: ${sayi(k.kazanc[0])} – ${sayi(k.kazanc[1])} ${E.coin} • 🔮 XP: ${k.xp[0]}–${k.xp[1]}`;
  }
  return `**${urun.no}** • ${urun.emoji} **${ad}**\n> 💰 ${tr('mk_price')}: **${sayi(urun.fiyat)}** ${E.coin} • 🦋 +${urun.puan} ${tr('mk_pop')}`;
}

function kategoriEmbed(client, kategori, tr, config, bakiye) {
  const liste = kategori.urunler.map((u) => satirlar(u, tr, config.dil, eko.sayi)).join('\n\n');
  const ipucu = tr(kategori.id === 'pop' ? 'mk_hint_pop' : 'mk_hint', { p: config.prefix });
  return new EmbedBuilder()
    .setColor('#FFFFFF')
    .setAuthor(yazar(client, tr('t_market')))
    .setDescription(`${baslik(`${kategori.emoji} • ${tr(kategori.ad)}`, 2)}\n\n${liste}\n\n${ipucu}`)
    .setFooter({ text: tr('mk_balance', { coin: eko.sayi(bakiye) }) });
}

const menu = (kategoriler, tr, secili) =>
  new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('market_kategori')
      .setPlaceholder(tr('mk_placeholder'))
      .addOptions(kategoriler.map((k) =>
        new StringSelectMenuOptionBuilder().setLabel(tr(k.ad)).setDescription(tr(k.aciklama)).setEmoji(k.emoji).setValue(k.id).setDefault(k.id === secili)
      ))
  );

// Kazma kategorisinde menüden doğrudan satın alma
const alMenu = (kategori, tr, dil) =>
  new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('market_al')
      .setPlaceholder(tr('mk_buy_ph'))
      .addOptions(kategori.urunler.map((u) =>
        new StringSelectMenuOptionBuilder().setLabel(eko.urunAdi(u, dil)).setDescription(`${eko.sayi(u.fiyat)} coin`).setEmoji(u.emoji).setValue(String(u.no))
      ))
  );

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const kategoriler = katalog();

  const msg = await message.reply({ embeds: [anaEmbed(client, tr)], components: [menu(kategoriler, tr, null)], allowedMentions: { repliedUser: false } });
  const toplayici = msg.createMessageComponentCollector({
    time: 3 * 60 * 1000,
    filter: (i) => {
      if (i.user.id !== message.author.id) { i.reply({ content: tr('not_yours'), flags: 64 }).catch(() => {}); return false; }
      return true;
    },
  });

  toplayici.on('collect', async (i) => {
    try {
      if (!i.isStringSelectMenu()) return;
      if (i.customId === 'market_al') {
        const urun = kategoriler.flatMap((k) => k.urunler).find((u) => String(u.no) === i.values[0] && u.tur === 'kazma');
        if (!urun) return;
        const hesap = await kazmaAl(message.author.id, urun.kazma);
        if (!hesap) {
          const k = await eko.hesapGetir(message.author.id);
          return i.reply({ content: tr('err_money', { coin: eko.sayi(k.coin) }), flags: 64 });
        }
        return i.reply({ content: tr('buy_pick_ok', { ad: `${urun.emoji} ${eko.urunAdi(urun, config.dil)}`, hak: urun.kazma.hak, coin: eko.sayi(hesap.coin), p: config.prefix }), flags: 64 });
      }
      if (i.customId !== 'market_kategori') return;
      const kategori = kategoriler.find((k) => k.id === i.values[0]);
      if (!kategori) return;
      const k = await eko.hesapGetir(message.author.id);
      const bilesenler = [menu(kategoriler, tr, kategori.id)];
      if (kategori.id === 'kazma') bilesenler.push(alMenu(kategori, tr, config.dil));
      await i.update({ embeds: [kategoriEmbed(client, kategori, tr, config, k.coin)], components: bilesenler });
    } catch (err) { console.error('[MARKET] Hata:', err); }
  });

  toplayici.on('end', () => msg.edit({ components: [] }).catch(() => {}));
};
module.exports._test = { kategoriEmbed, anaEmbed };
