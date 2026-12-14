const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });

const { Client, Collection, GatewayIntentBits, Partials, Events, ActivityType } = require('discord.js');
const fs = require('fs');

// Prefix ve diğer ayarlar config.json'dan okunur (dosya yoksa varsayılan prefix kullanılır)
let config = { prefix: 'C!' };
try {
  config = { ...config, ...require('./config.json') };
} catch (e) {
  console.log('[BİLGİ] config.json bulunamadı, varsayılan ayarlar kullanılacak.');
}

// Token .env dosyasından (ya da panelin ortam değişkenlerinden) okunur
const TOKEN = process.env.BOT_TOKEN;

// --- BOT BEKLENMEDİK HATADA KAPANMASIN ---
process.on('unhandledRejection', (err) => console.error('[HATA] İşlenmeyen söz (unhandledRejection):', err));
process.on('uncaughtException', (err) => console.error('[HATA] Yakalanmayan hata (uncaughtException):', err));

if (!TOKEN) {
  console.error('[HATA] .env dosyasında BOT_TOKEN bulunamadı. Micup bot tokenını yazın.');
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessageReactions,
  ],
  // Bot yeniden başladıktan sonra eski mesajlara atılan tepkiler/silinen mesajlar da algılansın diye
  partials: [Partials.Message, Partials.Channel, Partials.Reaction, Partials.User],
  rest: { api: 'https://micup.gg/api' },
});

client.on(Events.Error, (err) => console.error('[CLIENT HATASI]', err));

// --- KOMUT YÜKLEYİCİ ---
// commands klasöründeki (alt klasörler dahil) her .js dosyası, dosya adıyla bir komut olur.
client.commands = new Collection();

function komutlariYukle(klasor) {
  for (const girdi of fs.readdirSync(klasor, { withFileTypes: true })) {
    const yol = path.join(klasor, girdi.name);
    if (girdi.isDirectory()) { komutlariYukle(yol); continue; }
    if (!girdi.name.endsWith('.js')) continue;

    try {
      const komut = require(yol);
      if (typeof komut.run !== 'function') {
        console.warn(`[UYARI] ${path.relative(__dirname, yol)} atlandı (run fonksiyonu yok veya dosya boş).`);
        continue;
      }
      client.commands.set(girdi.name.slice(0, -3).toLowerCase(), komut);
    } catch (err) {
      console.error(`[HATA] ${path.relative(__dirname, yol)} yüklenemedi:`, err);
    }
  }
}
komutlariYukle(path.join(__dirname, 'commands'));

// Türkçe karakter toleransı için: normalize edilmiş ad -> gerçek komut adı (rütbeler <- rutbeler)
const { normalize } = require('./utils/core/yardimci');
client.komutIndeksi = new Map([...client.commands.keys()].map((ad) => [normalize(ad), ad]));
console.log(`[BOT] ${client.commands.size} komut yüklendi.`);

// --- OLAY (EVENT) YÜKLEYİCİ ---
const eventDosyalari = fs.readdirSync(path.join(__dirname, 'events')).filter((f) => f.endsWith('.js'));
for (const dosya of eventDosyalari) {
  const event = require(`./events/${dosya}`);
  if (!event.name || typeof event.execute !== 'function') continue;
  if (event.once) client.once(event.name, (...args) => event.execute(client, ...args, config));
  else client.on(event.name, (...args) => event.execute(client, ...args, config));
}

// --- HAZIR OLUNCA ---
client.once(Events.ClientReady, () => {
  console.log(`[BOT] ${client.user.tag} olarak giriş yapıldı! (Events Sistemi Aktif)`);
  // all-in-onee çekiliş + oylama sistemleri
  try {
    const CK = require('./aio/Utils/Engagement/çekilişKontrol.js');
    CK.cekilisleriYukle(client);
    client.on('interactionCreate', (i) => { Promise.resolve(CK.handleGiveawayInteraction(i, client)).catch((e) => console.error('[CEKILIS]', e)); });
    require('./aio/Utils/Engagement/oylamaKontrol.js').oylamaKontrolYukle(client);
  } catch (e) { console.error('[BOT] çekiliş/oylama yüklenemedi:', e.message); }

  let sira = 0;
  const durumGuncelle = () => {
    try {
      const durumlar = [
        { name: `${config.prefix}yardım yazarak komutları keşfet!`, type: ActivityType.Playing },
        { name: `${client.guilds.cache.size} sunucuya hizmet veriyorum!`, type: ActivityType.Watching },
        { name: 'Yeni güncellemeler yolda...', type: ActivityType.Competing },
      ];
      const d = durumlar[sira % durumlar.length];
      sira++;
      client.user.setPresence({ activities: [{ name: d.name, type: d.type }], status: 'online' });
    } catch (err) {
      console.error('[DURUM] Güncellenemedi:', err.message);
    }
  };
  durumGuncelle();
  setInterval(durumGuncelle, 15000);
});

// --- BOTU BAŞLAT (veriler data/db klasöründe yerel dosyalarda tutulur) ---
(async () => {
  try {
    await client.login(TOKEN);
  } catch (err) {
    console.error('[BOT] Giriş yapılamadı (token doğru mu?):', err.message);
    process.exit(1);
  }
})();
