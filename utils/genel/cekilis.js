const crypto = require('crypto');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Cekilis = require('../../models/Cekilis');
const { t } = require('../dil');

const zaman = (tarih) => Math.floor(new Date(tarih).getTime() / 1000);

function panel(c) {
  const tr = (k, v) => t(c.dil || 'tr', k, v);
  return {
    embeds: [new EmbedBuilder()
      .setColor('#FF69B4')
      .setTitle(`🎉 ${c.odul}`)
      .setDescription(tr('yn_gw_desc', { sure: `<t:${zaman(c.bitis)}:R>`, kazanan: c.kazananSayisi, baslatan: `<@${c.baslatanId}>`, n: c.katilanlar.length }))],
    components: [new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('cekilis_katil').setLabel(tr('yn_gw_join')).setEmoji('🎉').setStyle(ButtonStyle.Primary)
    )],
  };
}

function kazananSec(katilanlar, adet) {
  const havuz = [...katilanlar];
  const secilen = [];
  while (havuz.length && secilen.length < adet) secilen.push(havuz.splice(crypto.randomInt(havuz.length), 1)[0]);
  return secilen;
}

async function bitir(client, id) {
  // findOneAndDelete: aynı çekiliş iki kez sonuçlanmaz
  const c = await Cekilis.findOneAndDelete({ _id: id });
  if (!c) return;
  const tr = (k, v) => t(c.dil || 'tr', k, v);
  const kanal = await client.channels.fetch(c.channelId).catch(() => null);
  if (!kanal) return;

  const kazananlar = kazananSec(c.katilanlar, c.kazananSayisi).map((k) => `<@${k}>`).join(', ');
  const embed = new EmbedBuilder()
    .setColor('#2b2d31')
    .setTitle(`🎉 ${c.odul}`)
    .setDescription(tr('yn_gw_ended', { kazananlar: kazananlar || tr('yn_gw_nobody'), n: c.katilanlar.length }));

  const msg = await kanal.messages.fetch(c.messageId).catch(() => null);
  if (msg) await msg.edit({ embeds: [embed], components: [] }).catch(() => {});
  if (kazananlar) await kanal.send({ content: tr('yn_gw_congrats', { kazananlar, odul: c.odul }), allowedMentions: { parse: ['users'] } }).catch(() => {});
}

// Süresi dolan çekilişleri 15 saniyede bir kontrol eder (bot yeniden başlasa da devam eder)
function takipBaslat(client) {
  setInterval(async () => {
    try {
      const dolanlar = await Cekilis.find({ bitis: { $lte: new Date() } }).select('_id').lean();
      for (const c of dolanlar) await bitir(client, c._id);
    } catch (err) { console.error('[ÇEKİLİŞ] Kontrol hatası:', err.message); }
  }, 15000);
}

async function katil(interaction) {
  const c = await Cekilis.findOne({ messageId: interaction.message.id });
  const tr = (k, v) => t(c?.dil || 'tr', k, v);
  if (!c || c.bitis <= new Date()) return interaction.reply({ content: tr('yn_gw_over'), flags: 64 });

  const vardi = c.katilanlar.includes(interaction.user.id);
  const guncel = await Cekilis.findOneAndUpdate(
    { _id: c._id },
    vardi ? { $pull: { katilanlar: interaction.user.id } } : { $addToSet: { katilanlar: interaction.user.id } },
    { returnDocument: 'after' }
  );
  if (!guncel) return interaction.reply({ content: tr('yn_gw_over'), flags: 64 });
  await interaction.update(panel(guncel));
  return interaction.followUp({ content: tr(vardi ? 'yn_gw_left' : 'yn_gw_joined'), flags: 64 });
}

module.exports = { panel, kazananSec, bitir, takipBaslat, katil };
