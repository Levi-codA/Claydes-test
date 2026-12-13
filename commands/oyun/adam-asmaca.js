const { EmbedBuilder } = require('discord.js');
const { baslik, yazar } = require('../../utils/core/stil');
const O = require('../../utils/oyun/sohbetOyunu');

const KELIMELER = {
  hayvan: ['aslan', 'kaplan', 'zürafa', 'penguen', 'kelebek', 'timsah', 'sincap', 'yunus', 'baykuş', 'ahtapot', 'kanguru', 'flamingo', 'kirpi', 'köstebek'],
  sehir: ['ankara', 'istanbul', 'izmir', 'trabzon', 'eskişehir', 'gaziantep', 'kayseri', 'antalya', 'diyarbakır', 'çanakkale', 'erzurum', 'muğla'],
  yiyecek: ['karpuz', 'baklava', 'domates', 'patlıcan', 'kayısı', 'mantı', 'lahmacun', 'çikolata', 'dondurma', 'ıspanak', 'fındık', 'börek'],
  esya: ['bardak', 'sandalye', 'anahtar', 'şemsiye', 'gözlük', 'bilgisayar', 'kalemlik', 'yastık', 'makas', 'ayna', 'çanta', 'buzdolabı'],
};
const KELIMELER_EN = {
  hayvan: ['giraffe', 'penguin', 'butterfly', 'crocodile', 'squirrel', 'dolphin', 'octopus', 'kangaroo', 'flamingo', 'hedgehog', 'elephant', 'leopard'],
  sehir: ['london', 'istanbul', 'toronto', 'madrid', 'vienna', 'chicago', 'sydney', 'amsterdam', 'budapest', 'seoul', 'lisbon', 'dublin'],
  yiyecek: ['watermelon', 'chocolate', 'pancake', 'tomato', 'avocado', 'sandwich', 'biscuit', 'spinach', 'hazelnut', 'noodles', 'pumpkin', 'yogurt'],
  esya: ['umbrella', 'backpack', 'keyboard', 'mirror', 'scissors', 'pillow', 'glasses', 'fridge', 'candle', 'ladder', 'wallet', 'blanket'],
};
const HAK = 6;
const SURE_MS = 3 * 60 * 1000;

function cizim(yanlis) {
  const p = (n, c) => (yanlis >= n ? c : ' ');
  return [
    ' +---+', ' |   |', ` ${p(1, 'O')}   |`,
    `${p(3, '/')}${p(2, '|')}${p(4, '\\')}  |`,
    `${p(5, '/')} ${p(6, '\\')}  |`, '=======',
  ].join('\n');
}

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  if (!(await O.kanaliAl(message, tr))) return;

  try {
    const kategoriler = Object.keys(KELIMELER);
    const kategori = kategoriler[Math.floor(Math.random() * kategoriler.length)];
    const yerel = config.dil === 'en' ? 'en-US' : 'tr-TR';
    const liste = (config.dil === 'en' ? KELIMELER_EN : KELIMELER)[kategori];
    const kucuk = (s) => s.toLocaleLowerCase(yerel);
    const buyuk = (s) => s.toLocaleUpperCase(yerel);
    const kelime = liste[Math.floor(Math.random() * liste.length)];
    const acik = new Set();
    const yanlislar = [];
    const oyuncu = message.author.id;

    const gizli = () => [...kelime].map((h) => (acik.has(h) ? buyuk(h) : '_')).join(' ');
    const panel = (renk, not) => new EmbedBuilder()
      .setColor(renk)
      .setAuthor(yazar(client, tr('yn_hm_title')))
      .setDescription([
        baslik(tr('yn_hm_title'), 2),
        `\`\`\`\n${cizim(yanlislar.length)}\n\`\`\``,
        `**\`${gizli()}\`**`,
        '',
        `• ${tr('yn_hm_cat')}: **${tr(`yn_cat_${kategori}`)}**`,
        `• ${tr('yn_hm_wrong')}: ${buyuk(yanlislar.join(', ')) || '—'} (**${yanlislar.length}/${HAK}**)`,
        '',
        not,
      ].join('\n'));

    const msg = await message.reply({ embeds: [panel('#5865F2', tr('yn_hm_hint'))] });
    const toplayici = message.channel.createMessageCollector({
      time: SURE_MS,
      filter: (m) => m.author.id === oyuncu && /^\p{L}+$/u.test(m.content.trim()),
    });

    let bitti = false;
    toplayici.on('collect', async (m) => {
      try {
        if (bitti) return;
        const tahmin = kucuk(m.content.trim());
        const harfSayisi = [...tahmin].length;

        if (harfSayisi === 1) {
          if (acik.has(tahmin) || yanlislar.includes(tahmin)) return;
          if (kelime.includes(tahmin)) acik.add(tahmin);
          else yanlislar.push(tahmin);
        } else if (tahmin === kelime) {
          for (const h of kelime) acik.add(h);
        } else if (harfSayisi === [...kelime].length) {
          yanlislar.push(tahmin);
        } else return; // normal sohbet mesajı

        const cozuldu = [...kelime].every((h) => acik.has(h));
        if (cozuldu || yanlislar.length >= HAK) {
          bitti = true;
          toplayici.stop('bitti');
          const odul = cozuldu ? await O.odulVer(oyuncu, 500) : 0;
          const not = cozuldu
            ? tr('yn_hm_win') + O.odulYazisi(tr, odul)
            : tr('yn_hm_lose', { kelime: buyuk(kelime) });
          await msg.edit({ embeds: [panel(cozuldu ? '#2ECC71' : '#E74C3C', not)] });
          return;
        }
        await msg.edit({ embeds: [panel('#5865F2', tr('yn_hm_hint'))] });
      } catch (err) { console.error('[ADAM ASMACA] Hata:', err.message); }
    });

    toplayici.on('end', () => {
      O.kanaliBirak(message.channel.id);
      if (!bitti) msg.edit({ embeds: [panel('#F59E0B', tr('yn_hm_lose', { kelime: buyuk(kelime) }))] }).catch(() => {});
    });
  } catch (err) {
    O.kanaliBirak(message.channel.id);
    throw err;
  }
};
