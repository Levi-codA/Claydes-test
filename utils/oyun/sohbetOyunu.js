// Sohbete yazarak oynanan oyunlar (adam asmaca, sayı tahmini, hızlı yaz) için ortak yardımcılar.
const eko = require('../ekonomi/ekonomi');
const Oyun = require('../../models/Oyun');
const { uyariEmbed } = require('../core/yardimci');

const aktifKanallar = new Set();
const sonOdul = new Map(); // userId -> son ödül zamanı
const ODUL_BEKLEME = 60 * 1000; // coin kasmayı önlemek için

// Kanal boşsa kilitler ve true döner; doluysa kullanıcıyı uyarır
async function kanaliAl(message, tr) {
  const id = message.channel.id;
  if (!aktifKanallar.has(id)) {
    aktifKanallar.add(id);
    const sayiKelime = await Oyun.exists({ guildId: message.guild.id, channelId: id }).catch(() => null);
    if (!sayiKelime) return true;
    aktifKanallar.delete(id);
  }
  await message.reply({ embeds: [uyariEmbed(tr('yn_busy'))] }).catch(() => {});
  return false;
}

const kanaliBirak = (kanalId) => aktifKanallar.delete(kanalId);

// Ödülü verir; kişi çok yeni ödül aldıysa 0 döner
async function odulVer(userId, miktar) {
  if ((sonOdul.get(userId) || 0) > Date.now() - ODUL_BEKLEME) return 0;
  sonOdul.set(userId, Date.now());
  if (sonOdul.size > 5000) sonOdul.clear();
  await eko.coinEkle(userId, miktar);
  return miktar;
}

const odulYazisi = (tr, miktar) => (miktar ? tr('yn_reward', { coin: eko.sayi(miktar) }) : '');

module.exports = { kanaliAl, kanaliBirak, odulVer, odulYazisi };
