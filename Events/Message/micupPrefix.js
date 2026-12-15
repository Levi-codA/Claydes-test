// Micup'ta slash komutu olmadığı için: "C!komut ..." yazılınca all-in-onee komutlarını çalıştırır.
// Ship / öp / sarıl / yumruk-at / okşa komutları Micup/komutlar içindeki prefix kodlarıyla çalışır.
const fs = require('fs');
const path = require('path');
require('../../Micup/yama');
const { calistir } = require('../../Micup/uyum');
const { t } = require('../../Micup/utils/dil');

const PREFIX = process.env.PREFIX || 'C!';
const DIL = (process.env.BOT_DILI || 'tr') === 'en' ? 'en' : 'tr';
const norm = (s) => String(s).toLocaleLowerCase('tr-TR');
const sade = (s) => norm(s).replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u');

const ozel = new Map();
const klasor = path.join(__dirname, '../../Micup/komutlar');
for (const f of fs.readdirSync(klasor).filter((x) => x.endsWith('.js'))) ozel.set(f.slice(0, -3), require(path.join(klasor, f)));
const OZEL_ADLAR = { 'öp': 'op', 'sarıl': 'saril', 'okşa': 'oksa', 'yumruk': 'yumruk-at', 'yumruk-at': 'yumruk-at', ship: 'ship', kiss: 'op', hug: 'saril', pat: 'oksa', punch: 'yumruk-at' };

client.on('messageCreate', async (message) => {
  try {
    if (message.author.bot || !message.guild || !message.content.toLowerCase().startsWith(PREFIX.toLowerCase())) return;
    const parcalar = message.content.slice(PREFIX.length).trim().split(/\s+/);
    const ad = parcalar.shift()?.toLowerCase(); const args = parcalar;
    if (!ad) return;
    const ozelAd = OZEL_ADLAR[ad] || OZEL_ADLAR[sade(ad)];
    if (ozelAd && ozel.has(ozelAd)) {
      return ozel.get(ozelAd).run(client, message, args, { t: (k, v) => t(DIL, k, v), prefix: PREFIX, dil: DIL });
    }
    const komut = client.commands.get(ad) || [...client.commands.entries()].find(([k]) => sade(k) === sade(ad))?.[1];
    if (komut?.execute) return calistir(komut, komut.data?.name || ad, client, message, args, PREFIX);
  } catch (e) { console.error('🔴 [MİCUP-PREFIX]', e); }
});
