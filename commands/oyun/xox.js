const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, AttachmentBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi');
const { xoxGorseli } = require('../../utils/gorsel');
const { hataEmbed, uyariEmbed, kullaniciBul } = require('../../utils/yardimci');

// Tic Tac Toe (XOX): her oyuncunun en fazla 4 işareti olur, 5.yi koyunca en eski işaret silinir.
const CIZGILER = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const MAX_ISARET = 4, MAX_HAMLE = 60;
const AYAR = { bosBeklemeMs: 120000 };

function kazananBul(tahta) {
  for (const [a, b, c] of CIZGILER) if (tahta[a] && tahta[a] === tahta[b] && tahta[a] === tahta[c]) return tahta[a];
  return null;
}

// Hamleyi uygular; kazanan isareti ('X'/'O') ya da null döner
function hamleYap(game, idx) {
  const isaret = game.sira;
  game.tahta[idx] = isaret;
  game.hamleler[isaret].push(idx);
  if (game.hamleler[isaret].length > MAX_ISARET) game.tahta[game.hamleler[isaret].shift()] = null;
  game.sayac++;
  const kazanan = kazananBul(game.tahta);
  if (!kazanan) game.sira = isaret === 'X' ? 'O' : 'X';
  return kazanan;
}

function tahtaButonlari(game, bitti = false) {
  const satirlar = [];
  for (let r = 0; r < 3; r++) {
    const satir = new ActionRowBuilder();
    for (let c = 0; c < 3; c++) {
      const idx = r * 3 + c, h = game.tahta[idx];
      satir.addComponents(
        new ButtonBuilder()
          .setCustomId(`xox_${idx}`)
          .setLabel(h || '-')
          .setStyle(h === 'X' ? ButtonStyle.Danger : h === 'O' ? ButtonStyle.Primary : ButtonStyle.Secondary)
          .setDisabled(bitti)
      );
    }
    satirlar.push(satir);
  }
  return satirlar;
}

const NOT = 'Not: Bu oyunda her oyuncunun en fazla 4 işareti olabilir. 5. işareti koyunca en eski işaretin silinir!';

function oyunEmbed(game) {
  const sirada = game.oyuncular[game.sira];
  return new EmbedBuilder()
    .setColor('#6D5BD0')
    .setTitle('🎮 Tic Tac Toe')
    .setDescription(
      `❌ ${game.oyuncular.X} **vs** ⭕ ${game.oyuncular.O}\n\n▶️ Sıra: ${sirada} (**${game.sira}**)\n💰 Bahis: **${eko.sayi(game.bahis)}** 🪙 (ödül: **${eko.sayi(game.bahis * 2)}** 🪙)\n\n*${NOT}*`
    );
}

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const rakip = await kullaniciBul(client, args[0]);
  if (!rakip) return message.reply({ embeds: [uyariEmbed(`⚠️ Kullanım: \`${config.prefix}xox @rakip [bahis]\``)] });
  if (rakip.id === message.author.id) return message.reply({ embeds: [hataEmbed(tr('err_self'))] });
  if (rakip.bot) return message.reply({ embeds: [hataEmbed(tr('err_bot'))] });

  const k = await eko.hesapGetir(message.author.id);
  let bahis = 0;
  if (args[1] !== undefined) {
    bahis = eko.miktarCoz(args[1], k.coin);
    if (!bahis) return message.reply({ embeds: [hataEmbed(tr('err_amount'))] });
  }
  if (bahis > k.coin) return message.reply({ embeds: [hataEmbed(tr('err_money', { coin: eko.sayi(k.coin) }))] });

  const teklif = new EmbedBuilder()
    .setColor('#6D5BD0')
    .setTitle('🎮 Tic Tac Toe Challenge')
    .setDescription(`${rakip}, ${message.author} seni **${eko.sayi(bahis)}** 🪙 coinlik Tic Tac Toe düellosuna davet etti!\n\n*${NOT}*`)
    .setFooter({ text: 'Teklif 2 dakika içinde cevaplanmazsa iptal olur.' });
  const teklifButonlari = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('xox_kabul').setLabel('Kabul Et').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('xox_red').setLabel('Reddet / İptal').setStyle(ButtonStyle.Danger)
  );
  const msg = await message.reply({ content: `${rakip}`, embeds: [teklif], components: [teklifButonlari] });

  const game = { durum: 'teklif', bahis, oyuncular: { X: message.author, O: rakip }, tahta: Array(9).fill(null), hamleler: { X: [], O: [] }, sira: Math.random() < 0.5 ? 'X' : 'O', sayac: 0, odendi: false };
  const toplayici = msg.createMessageComponentCollector({ idle: AYAR.bosBeklemeMs, time: 30 * 60 * 1000 });

  const iadeEt = async () => {
    if (game.bahis > 0 && game.odendi === false && game.durum === 'oyun') {
      game.odendi = true;
      await eko.coinEkle(game.oyuncular.X.id, game.bahis);
      await eko.coinEkle(game.oyuncular.O.id, game.bahis);
    }
  };

  async function bitir(i, kazananIsaret, sebep) {
    game.durum = 'bitti';
    const kazanan = kazananIsaret ? game.oyuncular[kazananIsaret] : null;
    if (kazanan && game.bahis > 0 && !game.odendi) { game.odendi = true; await eko.coinEkle(kazanan.id, game.bahis * 2); }
    if (!kazanan) await iadeEtBeraberlik();

    const embed = new EmbedBuilder()
      .setColor(kazanan ? '#22C55E' : '#F59E0B')
      .setTitle('🎮 Tic Tac Toe')
      .setDescription(kazanan
        ? `🏆 Kazanan: ${kazanan} (**${kazananIsaret}**)${game.bahis > 0 ? `\n💰 Ödül: **${eko.sayi(game.bahis * 2)}** 🪙` : ''}`
        : `🤝 ${sebep || 'Oyun berabere bitti.'}${game.bahis > 0 ? '\n💰 Bahisler iade edildi.' : ''}`);
    await i.update({ content: null, embeds: [embed], components: tahtaButonlari(game, true) }).catch(() => {});
    toplayici.stop('bitti');

    // Sonuç görseli (avatarlı tahta) ayrı mesaj olarak gönderilir
    try {
      const resim = await xoxGorseli({
        tahta: game.tahta,
        oyuncuX: { ad: game.oyuncular.X.username, avatar: game.oyuncular.X.displayAvatarURL({ extension: 'png', size: 128 }) },
        oyuncuO: { ad: game.oyuncular.O.username, avatar: game.oyuncular.O.displayAvatarURL({ extension: 'png', size: 128 }) },
        siradaki: game.sira, kazanan: kazanan ? kazanan.username : null,
      });
      await msg.channel.send({ files: [new AttachmentBuilder(resim, { name: 'xox.png' })] });
    } catch (err) {
      console.error('[XOX] Görsel gönderilemedi:', err.message);
    }
  }
  async function iadeEtBeraberlik() {
    if (game.bahis > 0 && !game.odendi) {
      game.odendi = true;
      await eko.coinEkle(game.oyuncular.X.id, game.bahis);
      await eko.coinEkle(game.oyuncular.O.id, game.bahis);
    }
  }

  toplayici.on('collect', async (i) => {
    try {
      // ---- Teklif aşaması ----
      if (game.durum === 'teklif') {
        if (i.customId === 'xox_red') {
          if (![message.author.id, rakip.id].includes(i.user.id)) return i.reply({ content: '❌ Bu teklif sana ait değil.', flags: 64 });
          game.durum = 'bitti';
          toplayici.stop('red');
          return i.update({ content: null, embeds: [new EmbedBuilder().setColor('#EF4444').setDescription(`❌ ${i.user} düelloyu ${i.user.id === rakip.id ? 'reddetti' : 'iptal etti'}.`)], components: [] });
        }
        if (i.customId === 'xox_kabul') {
          if (i.user.id !== rakip.id) return i.reply({ content: '❌ Sadece davet edilen kişi kabul edebilir.', flags: 64 });

          if (game.bahis > 0) {
            const d1 = await eko.coinDus(message.author.id, game.bahis);
            if (!d1) return i.reply({ content: `❌ ${message.author} artık bu bahsi karşılayamıyor.`, flags: 64 });
            const d2 = await eko.coinDus(rakip.id, game.bahis);
            if (!d2) { await eko.coinEkle(message.author.id, game.bahis); return i.reply({ content: `❌ Yeterli paran yok! (**${eko.sayi(game.bahis)}** 🪙 gerekli)`, flags: 64 }); }
          }
          game.durum = 'oyun';
          return i.update({ content: null, embeds: [oyunEmbed(game)], components: tahtaButonlari(game) });
        }
        return;
      }

      // ---- Oyun aşaması ----
      if (game.durum === 'oyun' && i.customId.startsWith('xox_') && /^xox_\d$/.test(i.customId)) {
        const sirada = game.oyuncular[game.sira];
        if (![message.author.id, rakip.id].includes(i.user.id)) return i.reply({ content: '❌ Bu oyuna sen katılmıyorsun.', flags: 64 });
        if (i.user.id !== sirada.id) return i.reply({ content: '⏳ Sıra sende değil!', flags: 64 });

        const idx = parseInt(i.customId.slice(4), 10);
        if (game.tahta[idx]) return i.reply({ content: '❌ Bu kare dolu!', flags: 64 });

        const kazanan = hamleYap(game, idx);
        if (kazanan) return bitir(i, kazanan);
        if (game.sayac >= MAX_HAMLE) return bitir(i, null, 'Çok uzun sürdü, oyun berabere bitti.');
        return i.update({ embeds: [oyunEmbed(game)], components: tahtaButonlari(game) });
      }
    } catch (err) {
      console.error('[XOX] Hata:', err);
    }
  });

  toplayici.on('end', async (_, sebep) => {
    if (game.durum === 'bitti') return;
    if (game.durum === 'oyun') await iadeEt();
    const metin = game.durum === 'oyun' ? '⌛ Süre doldu, oyun iptal edildi.' + (game.bahis > 0 ? ' Bahisler iade edildi.' : '') : '⌛ Teklif cevaplanmadı, iptal edildi.';
    game.durum = 'bitti';
    msg.edit({ content: null, embeds: [new EmbedBuilder().setColor('#F59E0B').setDescription(metin)], components: [] }).catch(() => {});
  });
};

module.exports.AYAR = AYAR;
module.exports._test = { hamleYap, kazananBul };
