// all-in-onee ping kartı (canvas) – Micup uyarlaması, prefix komutu
const { AttachmentBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { buildPingCard, buildLatencyChart, normalizeMetric } = require('../../utils/gorsel/ping');

async function olc(client, baslangic) {
  const websocketPing = normalizeMetric(client.ws?.ping);
  const responsePing = normalizeMetric(Date.now() - baslangic);
  let restPing = null;
  try {
    const t = performance.now();
    await client.rest.get('/users/@me');
    restPing = normalizeMetric(performance.now() - t);
  } catch { /* Micup REST desteklemiyorsa boş kalır */ }
  return { websocketPing, responsePing, restPing };
}

async function yukle(client, baslangic, tr) {
  const metrics = await olc(client, baslangic);
  const measuredAt = Date.now();
  const buffer = await buildPingCard({
    botName: client.user.globalName || client.user.username,
    username: client.user.username,
    avatarURL: client.user.displayAvatarURL({ extension: 'png', size: 256 }),
    bannerURL: client.user.bannerURL?.({ extension: 'png', size: 1024 }) || null,
    metrics, measuredAt
  });
  return { metrics, measuredAt, file: new AttachmentBuilder(buffer, { name: 'ping-bilgileri.png' }) };
}

const satir = (tr) => new ActionRowBuilder().addComponents(
  new ButtonBuilder().setCustomId('ping_grafik').setLabel(tr.dil === 'en' ? 'Show Graph' : 'Grafiği Göster').setStyle(ButtonStyle.Success),
  new ButtonBuilder().setCustomId('ping_yenile').setLabel(tr.dil === 'en' ? 'Refresh' : 'Verileri Güncelle').setStyle(ButtonStyle.Primary)
);

module.exports.run = async (client, message, args, config) => {
  let son = await yukle(client, message.createdTimestamp, config);
  const msg = await message.reply({ files: [son.file], components: [satir(config)], allowedMentions: { repliedUser: false } });
  const col = msg.createMessageComponentCollector({ time: 120000 });
  col.on('collect', async (i) => {
    if (i.user.id !== message.author.id) return i.reply({ content: config.dil === 'en' ? 'Only the command user can use this.' : 'Bu paneli sadece komutu kullanan kişi kullanabilir.', ephemeral: true }).catch(() => null);
    if (i.customId === 'ping_yenile') {
      await i.deferUpdate().catch(() => null);
      son = await yukle(client, Date.now(), config);
      return msg.edit({ files: [son.file], attachments: [], components: [satir(config)] }).catch(() => null);
    }
    await i.deferReply({ ephemeral: true }).catch(() => null);
    const buf = await buildLatencyChart({ metrics: son.metrics, measuredAt: son.measuredAt });
    return i.editReply({ files: [new AttachmentBuilder(buf, { name: 'ping-grafigi.png' })] }).catch(() => null);
  });
  col.on('end', () => msg.edit({ components: [] }).catch(() => null));
};
