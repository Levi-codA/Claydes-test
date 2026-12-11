const {
  EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder,
  TextInputBuilder, TextInputStyle, AttachmentBuilder,
} = require('discord.js');
const eko = require('../../utils/ekonomi');
const { crashGrafigi } = require('../../utils/gorsel');
const { hataEmbed, uyariEmbed } = require('../../utils/yardimci');

// Crash: çarpan yükselir, patlamadan önce "Çek" butonuna basanlar bahis × çarpan kazanır.
const AYAR = { lobiMs: 20000, tickMs: 1500, hiz: 1 }; // hiz: sadece testlerde zamanı hızlandırmak için
const MIN_BAHIS = 10, MAX_BAHIS = 5000000, MAX_CARPAN = 20;
const oyunlar = new Map(); // kanalId -> oyun

// Çarpan zamanla üstel artar: ~40 saniyede 20x
const carpan = (saniye) => Math.floor(Math.exp(0.075 * saniye) * 100) / 100;
const gecenSaniye = (game) => ((Date.now() - game.baslangic) / 1000) * AYAR.hiz;

// Patlama noktası (%3 ev avantajı), 1.00x – 20.00x arası
function crashNoktasi(r = Math.random()) {
  const cp = Math.floor((100 * 0.97) / (1 - r)) / 100;
  return Math.min(MAX_CARPAN, Math.max(1, cp));
}

const katilimciMetni = (game) => {
  if (game.oyuncular.size === 0) return '`Kimse yok`';
  return [...game.oyuncular.values()].map((p) => {
    const durum = p.cekti ? `✅ ${p.cekti.toFixed(2)}x → +${eko.sayi(p.kazanc - p.bahis)}` : (game.durum === 'bitti' ? `❌ -${eko.sayi(p.bahis)}` : '🎯 oyunda');
    return `• ${p.user} — ${eko.sayi(p.bahis)} 🪙 (${durum})${p.otoCek ? ` [oto ${p.otoCek}x]` : ''}`;
  }).join('\n').slice(0, 1000);
};

const butonlar = (game) => {
  const satir = new ActionRowBuilder();
  if (game.durum === 'bekleme') {
    satir.addComponents(new ButtonBuilder().setCustomId('crash_katil').setLabel('Katıl').setEmoji('🚀').setStyle(ButtonStyle.Success));
  } else {
    satir.addComponents(new ButtonBuilder().setCustomId('crash_cek').setLabel('Çek (Cash Out)').setEmoji('💰').setStyle(ButtonStyle.Success));
  }
  satir.addComponents(new ButtonBuilder().setCustomId('crash_liste').setLabel('Participants').setStyle(ButtonStyle.Secondary));
  return [satir];
};

const toplamBahis = (game) => [...game.oyuncular.values()].reduce((a, p) => a + p.bahis, 0);

function lobiPayload(game, prefix) {
  const embed = new EmbedBuilder()
    .setColor('#3B82F6')
    .setTitle('🚀 Dark · Crash'.replace('Dark', game.botAdi))
    .setDescription(
      `Minimum **1.00x** - Maximum **${MAX_CARPAN.toFixed(2)}x**\n\n` +
      `⏳ **${Math.round(AYAR.lobiMs / 1000)} saniye** içinde başlıyor!\n` +
      `Katılmak için **Katıl** butonuna bas ya da \`${prefix}crash <bahis> [oto-çek]\` yaz.`
    )
    .addFields(
      { name: `👥 Oyuncular (${game.oyuncular.size})`, value: katilimciMetni(game) },
      { name: '💰 Toplam Bahis', value: `${eko.sayi(toplamBahis(game))} 🪙`, inline: true }
    );
  return { embeds: [embed], components: butonlar(game) };
}

function ucusPayload(game, m) {
  const embed = new EmbedBuilder()
    .setColor('#22C55E')
    .setTitle(`📈 ${game.botAdi} · Crash`)
    .setDescription(`# ${m.toFixed(2)}x\nPatlamadan önce **Çek** butonuna bas!`)
    .addFields({ name: `👥 Oyuncular (${game.oyuncular.size})`, value: katilimciMetni(game) });
  return { embeds: [embed], components: butonlar(game) };
}

// Bahsi düşer ve oyuncuyu ekler
async function oyuncuEkle(game, user, bahis, otoCek) {
  if (game.durum !== 'bekleme') return { hata: '❌ Oyun zaten başladı, bir sonrakini bekle.' };
  if (game.oyuncular.has(user.id)) return { hata: '⚠️ Bu oyuna zaten katıldın.' };
  if (!bahis || bahis < MIN_BAHIS || bahis > MAX_BAHIS) return { hata: `❌ Bahis **${eko.sayi(MIN_BAHIS)}** ile **${eko.sayi(MAX_BAHIS)}** 🪙 arasında olmalı.` };
  const dus = await eko.coinDus(user.id, bahis);
  if (!dus) {
    const k = await eko.hesapGetir(user.id);
    return { hata: `❌ Yeterli paran yok! Bakiyen: **${eko.sayi(k.coin)}** 🪙` };
  }
  game.oyuncular.set(user.id, { user, bahis, otoCek: otoCek || null, cekti: null, kazanc: 0 });
  return { ok: true };
}

async function cek(game, oyuncu, m) {
  if (oyuncu.cekti) return;
  oyuncu.cekti = m;                              // önce işaretle (çift çekimi engeller)
  oyuncu.kazanc = Math.floor(oyuncu.bahis * m);
  await eko.coinEkle(oyuncu.user.id, oyuncu.kazanc);
}

async function bitir(game, sonCarpan) {
  if (game.durum === 'bitti') return;
  game.durum = 'bitti';
  clearTimeout(game.zamanlayici);
  oyunlar.delete(game.kanalId);
  if (game.toplayici) game.toplayici.stop('bitti');

  game.noktalar.push({ t: gecenSaniye(game), m: sonCarpan });

  const sonuc = new EmbedBuilder()
    .setColor('#EF4444')
    .setTitle(`💥 ${game.botAdi} · Crash — ${sonCarpan.toFixed(2)}x`)
    .setDescription(`Minimum **1.00x** - Maximum **${MAX_CARPAN.toFixed(2)}x**`)
    .addFields({ name: `👥 Sonuçlar (${game.oyuncular.size})`, value: katilimciMetni(game) });

  await game.mesaj.edit({ embeds: [new EmbedBuilder().setColor('#EF4444').setTitle(`💥 ${sonCarpan.toFixed(2)}x'te patladı!`).setDescription('Oyun bitti, sonuçlar aşağıda.')], components: [] }).catch(() => {});

  const payload = { embeds: [sonuc] };
  try {
    const resim = crashGrafigi({ noktalar: game.noktalar, carpan: sonCarpan, cokti: true });
    sonuc.setImage('attachment://crash.png');
    payload.files = [new AttachmentBuilder(resim, { name: 'crash.png' })];
  } catch (err) {
    console.error('[CRASH] Grafik çizilemedi:', err.message);
  }
  await game.mesaj.channel.send(payload).catch((err) => console.error('[CRASH] Sonuç gönderilemedi:', err.message));
}

async function tick(game) {
  if (game.durum !== 'ucuyor') return;
  const gecen = gecenSaniye(game);
  const m = carpan(gecen);

  if (m >= game.crashPoint) return bitir(game, game.crashPoint);

  game.noktalar.push({ t: gecen, m });
  for (const p of game.oyuncular.values()) {
    if (!p.cekti && p.otoCek && m >= p.otoCek) await cek(game, p, p.otoCek);
  }
  // Herkes çektiyse oyunu hemen bitir ve patlama noktasını göster
  if ([...game.oyuncular.values()].every((p) => p.cekti)) return bitir(game, game.crashPoint);

  await game.mesaj.edit(ucusPayload(game, m)).catch(() => {});
  game.zamanlayici = setTimeout(() => tick(game), AYAR.tickMs);
}

function basla(game) {
  if (game.durum !== 'bekleme') return;
  game.durum = 'ucuyor';
  game.baslangic = Date.now();
  game.noktalar = [{ t: 0, m: 1 }];
  game.mesaj.edit(ucusPayload(game, 1)).catch(() => {});
  game.zamanlayici = setTimeout(() => tick(game), AYAR.tickMs);
}

function etkilesimleriDinle(game, prefix) {
  game.toplayici = game.mesaj.createMessageComponentCollector({ time: 10 * 60 * 1000 });
  game.toplayici.on('collect', async (i) => {
    try {
      if (i.customId === 'crash_liste') {
        return i.reply({ content: `**Katılımcılar**\n${katilimciMetni(game)}`, flags: 64 });
      }

      if (i.customId === 'crash_katil') {
        if (game.durum !== 'bekleme') return i.reply({ content: '❌ Oyun zaten başladı.', flags: 64 });
        const modalId = `crash_modal_${i.id}`;
        const modal = new ModalBuilder().setCustomId(modalId).setTitle('Crash — Bahis').addComponents(
          new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('bahis').setLabel('Bahis miktarı (örn: 500, 5k, hepsi)').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(15)),
          new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('oto').setLabel('Otomatik çekme çarpanı (isteğe bağlı)').setPlaceholder('örn: 2.5').setStyle(TextInputStyle.Short).setRequired(false).setMaxLength(6))
        );
        await i.showModal(modal);
        const gelen = await i.awaitModalSubmit({ time: 60000, filter: (x) => x.customId === modalId && x.user.id === i.user.id }).catch(() => null);
        if (!gelen) return;

        const k = await eko.hesapGetir(i.user.id);
        const bahis = eko.miktarCoz(gelen.fields.getTextInputValue('bahis'), k.coin);
        const otoMetin = gelen.fields.getTextInputValue('oto').trim().replace(',', '.');
        const oto = otoMetin ? parseFloat(otoMetin) : null;
        if (otoMetin && (!(oto >= 1.01) || oto > MAX_CARPAN)) return gelen.reply({ content: `❌ Otomatik çekme çarpanı 1.01 ile ${MAX_CARPAN} arasında olmalı.`, flags: 64 });

        const r = await oyuncuEkle(game, i.user, bahis, oto);
        if (r.hata) return gelen.reply({ content: r.hata, flags: 64 });
        await gelen.reply({ content: `✅ **${eko.sayi(bahis)}** 🪙 bahisle oyuna katıldın!`, flags: 64 });
        return game.mesaj.edit(lobiPayload(game, prefix)).catch(() => {});
      }

      if (i.customId === 'crash_cek') {
        const p = game.oyuncular.get(i.user.id);
        if (!p) return i.reply({ content: '❌ Bu oyunda yoksun.', flags: 64 });
        if (p.cekti) return i.reply({ content: '⚠️ Zaten çektin.', flags: 64 });
        if (game.durum !== 'ucuyor') return i.reply({ content: '⏳ Oyun henüz başlamadı ya da bitti.', flags: 64 });

        const m = carpan(gecenSaniye(game));
        if (m >= game.crashPoint) return i.reply({ content: '💥 Çok geç, patladı!', flags: 64 });
        await cek(game, p, m);
        return i.reply({ content: `✅ **${m.toFixed(2)}x** ile çektin: **+${eko.sayi(p.kazanc - p.bahis)}** 🪙 (toplam ${eko.sayi(p.kazanc)})`, flags: 64 });
      }
    } catch (err) {
      console.error('[CRASH] Etkileşim hatası:', err);
    }
  });
}

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const kanalId = message.channel.id;
  const k = await eko.hesapGetir(message.author.id);
  const bahis = eko.miktarCoz(args[0], k.coin);
  const kullanim = `⚠️ Kullanım: \`${config.prefix}crash <bahis> [oto-çek]\`\nÖrnek: \`${config.prefix}crash 500\` veya \`${config.prefix}crash 1k 2.5\``;
  if (!bahis) return message.reply({ embeds: [uyariEmbed(kullanim)] });

  let oto = null;
  if (args[1]) {
    oto = parseFloat(args[1].replace(',', '.'));
    if (!(oto >= 1.01) || oto > MAX_CARPAN) return message.reply({ embeds: [uyariEmbed(`⚠️ Otomatik çekme çarpanı 1.01 ile ${MAX_CARPAN} arasında olmalı.`)] });
  }

  let game = oyunlar.get(kanalId);
  if (game) {
    const r = await oyuncuEkle(game, message.author, bahis, oto);
    if (r.hata) return message.reply({ embeds: [hataEmbed(r.hata)] });
    await game.mesaj.edit(lobiPayload(game, config.prefix)).catch(() => {});
    return message.reply({ content: `✅ **${eko.sayi(bahis)}** 🪙 bahisle oyuna katıldın!`, allowedMentions: { repliedUser: false } });
  }

  game = { kanalId, durum: 'bekleme', oyuncular: new Map(), crashPoint: crashNoktasi(), noktalar: [], botAdi: client.user.username };
  const r = await oyuncuEkle(game, message.author, bahis, oto);
  if (r.hata) return message.reply({ embeds: [hataEmbed(r.hata)] });

  oyunlar.set(kanalId, game);
  try {
    game.mesaj = await message.channel.send(lobiPayload(game, config.prefix));
  } catch (err) {
    // Mesaj gönderilemediyse bahsi iade et
    oyunlar.delete(kanalId);
    await eko.coinEkle(message.author.id, bahis);
    return message.reply({ embeds: [hataEmbed('❌ Oyun mesajı gönderilemedi, bahsin iade edildi.')] }).catch(() => {});
  }
  etkilesimleriDinle(game, config.prefix);
  game.zamanlayici = setTimeout(() => basla(game), AYAR.lobiMs);
};

module.exports.AYAR = AYAR;
module.exports._test = { carpan, crashNoktasi, oyunlar };
