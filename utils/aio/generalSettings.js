const settings = {
  get sahipID() { return (process.env.OWNER_ID || '').trim(); },
  BotStatus: 'online',
  BlacklistServers: { SunucuIDleri: [], BotOlaylariniYoksay: false },
};
module.exports = { settings, read: () => ({ ...settings }) };
