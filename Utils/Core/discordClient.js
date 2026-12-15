const { Client, GatewayIntentBits, Partials } = require('discord.js');

// Micup adresleri (micup.gg/.well-known ayar dosyasından): REST https://micup.gg/api, gateway wss://micup.gg/gateway,
// CDN https://static.micup.gg. API sürümü 1. Değiştirmek istersen Settings/.env içine yaz:
//   MICUP_API_URL=...   MICUP_CDN_URL=...   MICUP_API_VERSION=1
function createDiscordClient() {
  const temiz = (v, varsayilan) => String(v || varsayilan).trim().replace(/\/+$/, '');
  const api = temiz(process.env.MICUP_API_URL, 'https://micup.gg/api');
  const cdn = temiz(process.env.MICUP_CDN_URL, 'https://static.micup.gg');
  const surum = Number(process.env.MICUP_API_VERSION || 1) || 1;
  return new Client({
    intents: Object.values(GatewayIntentBits).filter(Number.isInteger),
    partials: Object.values(Partials).filter(Number.isInteger),
    rest: { api, cdn, version: surum },
    ws: { version: surum },
  });
}

module.exports = { createDiscordClient };
