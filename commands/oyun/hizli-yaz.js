const { EmbedBuilder } = require('discord.js');
const { baslik, yazar } = require('../../utils/core/stil');
const O = require('../../utils/oyun/sohbetOyunu');

const KELIMELER = ['bilgisayar', 'gökyüzü', 'şemsiye', 'kütüphane', 'yıldız', 'uçurtma', 'kahvaltı', 'dondurma', 'pencere', 'sandalye',
  'müzik', 'deniz', 'ağaç', 'rüzgar', 'çikolata', 'bisiklet', 'öğretmen', 'fırtına', 'kelebek', 'anahtar'];
const SURE_MS = 15 * 1000;
const GORUNMEZ = '​'; // kopyala-yapıştır hilesini engellemek için harflerin arasına konur

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  if (!(await O.kanaliAl(message, tr))) return;

  try {
    const kelime = KELIMELER[Math.floor(Math.random() * KELIMELER.length)];
    const panel = (renk, metin) => new EmbedBuilder()
      .setColor(renk)
      .setAuthor(yazar(client, tr('yn_ft_title')))
      .setDescription(`${baslik(tr('yn_ft_title'), 2)}\n\n${metin}`);

    await message.channel.send({ embeds: [panel('#5865F2', `${tr('yn_ft_start')}\n\n**${[...kelime].join(GORUNMEZ)}**`)] });
    const basladi = Date.now();
    const toplayici = message.channel.createMessageCollector({
      time: SURE_MS,
      filter: (m) => !m.author.bot && m.content.trim().toLocaleLowerCase('tr-TR') === kelime,
    });

    let bitti = false;
    toplayici.on('collect', async (m) => {
      try {
        if (bitti) return;
        bitti = true;
        toplayici.stop('bitti');
        const odul = await O.odulVer(m.author.id, 300);
        const sure = ((Date.now() - basladi) / 1000).toFixed(2);
        await message.channel.send({
          embeds: [panel('#2ECC71', tr('yn_ft_win', { user: `${m.author}`, sure }) + O.odulYazisi(tr, odul))],
        });
      } catch (err) { console.error('[HIZLI YAZ] Hata:', err.message); }
    });

    toplayici.on('end', () => {
      O.kanaliBirak(message.channel.id);
      if (!bitti) message.channel.send({ embeds: [panel('#F59E0B', tr('yn_ft_timeout', { kelime }))] }).catch(() => {});
    });
  } catch (err) {
    O.kanaliBirak(message.channel.id);
    throw err;
  }
};
