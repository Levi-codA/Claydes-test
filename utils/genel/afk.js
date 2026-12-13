// AFK kayıtları veritabanı yerine data/afk.json dosyasında tutulur.
const fs = require('fs');
const path = require('path');
const { EmbedBuilder } = require('discord.js');

const DOSYA = path.join(__dirname, '..', '..', 'data', 'afk.json');
let kayitlar = {};
try { kayitlar = JSON.parse(fs.readFileSync(DOSYA, 'utf8')); } catch { /* ilk çalıştırma */ }

function kaydet() {
  try {
    fs.mkdirSync(path.dirname(DOSYA), { recursive: true });
    fs.writeFileSync(DOSYA, JSON.stringify(kayitlar));
  } catch (err) { console.error('[AFK] Kaydedilemedi:', err.message); }
}

const anahtar = (guildId, userId) => `${guildId}:${userId}`;

function ayarla(guildId, userId, sebep) {
  kayitlar[anahtar(guildId, userId)] = { sebep, zaman: Date.now() };
  kaydet();
}

const bilgi = (renk, metin) => ({
  embeds: [new EmbedBuilder().setColor(renk).setDescription(metin)],
  allowedMentions: { repliedUser: false },
});

// Her mesajda çağrılır: yazan AFK ise kaldırır, etiketlenen AFK ise haber verir
function kontrol(message, tr, afkKomutu) {
  const benim = anahtar(message.guild.id, message.author.id);
  if (kayitlar[benim] && !afkKomutu) {
    delete kayitlar[benim];
    kaydet();
    message.reply(bilgi('#2ECC71', tr('yn_afk_back', { user: `${message.author}` }))).catch(() => {});
  }
  for (const user of message.mentions?.users?.values() || []) {
    const k = kayitlar[anahtar(message.guild.id, user.id)];
    if (!k || user.id === message.author.id) continue;
    message.reply(bilgi('#F59E0B', tr('yn_afk_away', { ad: user.username, sebep: k.sebep, zaman: `<t:${Math.floor(k.zaman / 1000)}:R>` }))).catch(() => {});
    break;
  }
}

module.exports = { ayarla, kontrol };
