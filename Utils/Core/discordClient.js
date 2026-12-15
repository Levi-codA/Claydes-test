const { Client, GatewayIntentBits, Partials } = require('discord.js');

// Micup için: Discord'dan farklı bir API adresi gerekiyorsa Settings/.env içine
//   MICUP_API_URL=https://...      (REST adresi, ör. https://micup.gg/api)
//   MICUP_CDN_URL=https://...      (isteğe bağlı, avatar/görsel adresi)
// yazılır. Boşsa discord.js varsayılan Discord adreslerini kullanır.
function createDiscordClient() {
  const options = {
    intents: Object.values(GatewayIntentBits).filter(Number.isInteger),
    partials: Object.values(Partials).filter(Number.isInteger),
  };
  const api = (process.env.MICUP_API_URL || '').trim().replace(/\/+$/, '');
  const cdn = (process.env.MICUP_CDN_URL || '').trim().replace(/\/+$/, '');
  if (api || cdn) {
    options.rest = {};
    if (api) options.rest.api = api;
    if (cdn) options.rest.cdn = cdn;
  }
  return new Client(options);
}

module.exports = { createDiscordClient };
