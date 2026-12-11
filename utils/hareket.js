const { EmbedBuilder } = require('discord.js');
const { hataEmbed, kullaniciBul } = require('./yardimci');

// nekos.best: ücretsiz, anahtarsız anime reaksiyon GIF'leri (https://nekos.best/api/v2/<kategori>)
async function gifBul(kategori) {
  const kontrol = new AbortController();
  const zamanAsimi = setTimeout(() => kontrol.abort(), 4000);
  try {
    const cevap = await fetch(`https://nekos.best/api/v2/${kategori}`, {
      signal: kontrol.signal,
      headers: { 'User-Agent': 'ClaydesBot/1.0 (Discord/Micup bot)', Accept: 'application/json' },
    });
    if (!cevap.ok) return null;
    const veri = await cevap.json();
    return veri?.results?.[0]?.url || null;
  } catch (err) {
    console.error(`[HAREKET] GIF alınamadı (${kategori}):`, err.message);
    return null;
  } finally {
    clearTimeout(zamanAsimi);
  }
}

// kategori: punch / kiss / hug / slap / pat
async function hareketCalistir(client, message, args, config, kategori, renk, komut) {
  const tr = config.t;
  const hedef = await kullaniciBul(client, args[0]);
  if (!hedef) return message.reply({ embeds: [hataEmbed(tr('err_mention', { usage: `${config.prefix}${komut} @kişi` }))] });
  if (hedef.id === message.author.id) return message.reply({ embeds: [hataEmbed(tr('err_self'))] });
  if (hedef.bot) return message.reply({ embeds: [hataEmbed(tr('err_bot'))] });

  const gif = await gifBul(kategori);
  const embed = new EmbedBuilder()
    .setColor(renk)
    .setAuthor({ name: `${client.user.username} | ${tr(`act_${kategori}_t`)}`, iconURL: client.user.displayAvatarURL() })
    .setDescription(tr(`act_${kategori}`, { a: `${message.author}`, b: `${hedef}` }));
  if (gif) embed.setImage(gif);
  return message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
}

module.exports = { hareketCalistir, gifBul };
