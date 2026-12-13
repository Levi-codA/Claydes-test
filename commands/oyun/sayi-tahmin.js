const { EmbedBuilder } = require('discord.js');
const { baslik, yazar } = require('../../utils/core/stil');
const O = require('../../utils/oyun/sohbetOyunu');

const SURE_MS = 60 * 1000;

// Kanaldaki herkes oynayabilir: 1-100 arası sayıyı ilk bulan kazanır
module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  if (!(await O.kanaliAl(message, tr))) return;

  try {
    const hedef = 1 + Math.floor(Math.random() * 100);
    const panel = (renk, metin) => new EmbedBuilder()
      .setColor(renk)
      .setAuthor(yazar(client, tr('yn_gs_title')))
      .setDescription(`${baslik(tr('yn_gs_title'), 2)}\n\n${metin}`);

    await message.reply({ embeds: [panel('#5865F2', tr('yn_gs_start'))] });
    const toplayici = message.channel.createMessageCollector({
      time: SURE_MS,
      filter: (m) => !m.author.bot && /^\d{1,3}$/.test(m.content.trim()),
    });

    let bitti = false;
    let deneme = 0;
    toplayici.on('collect', async (m) => {
      try {
        if (bitti) return;
        const n = Number(m.content.trim());
        if (n < 1 || n > 100) return;
        deneme++;
        if (n !== hedef) {
          await m.react(n < hedef ? '⬆️' : '⬇️');
          return;
        }
        bitti = true;
        toplayici.stop('bitti');
        const odul = await O.odulVer(m.author.id, 300);
        await message.channel.send({
          embeds: [panel('#2ECC71', tr('yn_gs_win', { user: `${m.author}`, sayi: hedef, n: deneme }) + O.odulYazisi(tr, odul))],
        });
      } catch (err) { console.error('[SAYI TAHMİN] Hata:', err.message); }
    });

    toplayici.on('end', () => {
      O.kanaliBirak(message.channel.id);
      if (!bitti) message.channel.send({ embeds: [panel('#F59E0B', tr('yn_gs_timeout', { sayi: hedef }))] }).catch(() => {});
    });
  } catch (err) {
    O.kanaliBirak(message.channel.id);
    throw err;
  }
};
