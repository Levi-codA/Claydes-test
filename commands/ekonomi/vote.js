const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Kullanici = require('../../models/Kullanici');
const eko = require('../../utils/ekonomi/ekonomi');
const { baslik } = require('../../utils/core/stil');
const { E } = require('../../utils/core/emojiler');
const { dogrulamaAcik, oyVerdiMi } = require('../../utils/ekonomi/oyDogrula');

// Oy (vote): 12 saatte bir oy ödülü. 24 saat içinde tekrar oy verirsen "seri" artar, ödül çarpanı her seride +0.2 olur.
// Temel ödül config.json -> "oy": { "temel": 1000 } ile değiştirilebilir.
const BEKLEME_MS = 12 * 60 * 60 * 1000;
const SERI_MS = 24 * 60 * 60 * 1000;
const ARTIS = 0.2;

const temelOdul = (config) => Number(config.oy?.temel) > 0 ? Number(config.oy.temel) : 1000;
const odulHesapla = (temel, seri) => Math.floor(temel * (1 + ARTIS * seri));

function sayac(ms) {
  const sn = Math.max(0, Math.ceil(ms / 1000));
  const p = (n) => String(n).padStart(2, '0');
  return `${p(Math.floor(sn / 3600))}:${p(Math.floor((sn % 3600) / 60))}:${p(sn % 60)}`;
}

function panel(client, user, k, tr, config, simdi = Date.now()) {
  const son = k.sonOy ? new Date(k.sonOy).getTime() : 0;
  const seri = son && simdi - son < SERI_MS ? (k.oySeri || 0) : 0;       // süresi geçtiyse seri sıfır görünür
  const kalan = son ? son + BEKLEME_MS - simdi : 0;
  const sonrakiOdul = odulHesapla(temelOdul(config), seri + 1);

  const embed = new EmbedBuilder()
    .setColor('#FFFFFF')
    .setTitle(`${client.user.username} | ${tr('vote_title')}`)
    .setThumbnail(user.displayAvatarURL({ size: 256 }))
    .setDescription(
      `> ${tr('vote_desc')}\n\n${tr(dogrulamaAcik(config) ? 'vote_how' : 'vote_off')}\n\n──────────────\n` +
      `${E.oy} ${baslik(tr('vote_votes'), 3)} \`${k.oySayisi || 0}\`\n` +
      `${E.seri} ${baslik(tr('vote_streak'), 3)} \`${seri}\`\n` +
      `${E.coin} ${baslik(tr('vote_reward'), 3)} \`${eko.sayi(sonrakiOdul)} Coin\`\n──────────────`
    );

  const hazir = kalan <= 0 && dogrulamaAcik(config);
  const satir = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('vote_al').setLabel(tr('vote_claim')).setEmoji(E.coin).setStyle(hazir ? ButtonStyle.Success : ButtonStyle.Secondary).setDisabled(!hazir),
    new ButtonBuilder().setCustomId('vote_sayac').setLabel(kalan <= 0 ? tr('vote_ready') : sayac(kalan)).setEmoji(E.zamanlayici).setStyle(ButtonStyle.Secondary).setDisabled(true)
  );
  if (/^https?:\/\//.test(config.oy?.link || '')) {
    satir.addComponents(new ButtonBuilder().setLabel(tr('vote_page')).setEmoji(E.link).setStyle(ButtonStyle.Link).setURL(config.oy.link));
  }
  return { embeds: [embed], components: [satir] };
}

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const id = message.author.id;
  const msg = await message.reply({ ...panel(client, message.author, await eko.hesapGetir(id), tr, config), allowedMentions: { repliedUser: false } });

  const toplayici = msg.createMessageComponentCollector({
    time: 2 * 60 * 1000,
    filter: (i) => {
      if (i.user.id !== id) { i.reply({ content: tr('not_yours'), flags: 64 }).catch(() => {}); return false; }
      return true;
    },
  });

  toplayici.on('collect', async (i) => {
    try {
      if (i.customId !== 'vote_al') return;
      const oy = await oyVerdiMi(config, id);
      if (oy !== true) return i.reply({ content: tr(oy === false ? 'vote_not_voted' : 'vote_check_fail'), flags: 64 });
      const simdi = Date.now();
      const k = await eko.hesapGetir(id);
      const son = k.sonOy ? new Date(k.sonOy).getTime() : 0;
      const yeniSeri = son && simdi - son < SERI_MS ? (k.oySeri || 0) + 1 : 1;
      const coin = odulHesapla(temelOdul(config), yeniSeri);

      // Atomik: bekleme süresi dolmadan ikinci kez alınamaz
      const yeni = await Kullanici.findOneAndUpdate(
        { userId: id, $or: [{ sonOy: null }, { sonOy: { $lt: new Date(simdi - BEKLEME_MS) } }] },
        { $inc: { coin, oySayisi: 1 }, $set: { oySeri: yeniSeri, sonOy: new Date(simdi) } },
        { returnDocument: 'after' }
      );
      if (!yeni) {
        const guncel = await eko.hesapGetir(id);
        const kalan = new Date(guncel.sonOy).getTime() + BEKLEME_MS - simdi;
        return i.reply({ content: tr('vote_wait', { sure: eko.sureYaz(kalan, config.dil) }), flags: 64 });
      }
      await i.update(panel(client, message.author, yeni, tr, config, simdi));
      i.followUp({ content: tr('vote_ok', { coin: eko.sayi(coin), seri: yeniSeri }), flags: 64 }).catch(() => {});
    } catch (err) { console.error('[VOTE] Hata:', err); }
  });

  toplayici.on('end', () => msg.edit({ components: [] }).catch(() => {}));
};
module.exports._test = { odulHesapla, panel };
