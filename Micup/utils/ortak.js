const { createCanvas, loadImage } = require('@napi-rs/canvas');

// Micup'ta avatarlar farklı CDN'de olabildiği için birkaç adres denenir (ship.js ile aynı mantık)
async function avatarYukle(url) {
  if (!url) return null;
  const adaylar = [
    url.replace('cdn.discordapp.com', 'media.micup.gg'),
    url.replace('cdn.discordapp.com', 'cdn.micup.gg'),
    url,
  ];
  for (const aday of adaylar) {
    try { return await loadImage(aday); } catch (e) { /* sıradaki adres */ }
  }
  return null;
}

module.exports = { avatarYukle };
