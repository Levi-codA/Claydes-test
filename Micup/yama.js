// Micup'ta Components V2 yok. Botun gerçek gönderimlerini (buton/menü cevabı, mesaj düzenleme, kanal mesajı)
// otomatik olarak embed'e çevirir. all-in-onee kodlarına dokunmaya gerek kalmaz.
const djs = require('discord.js');
const { v2Temizle } = require('./uyum');

const SINIFLAR = {
  // [sınıf adı]: [yöntemler]
  ButtonInteraction: ['reply', 'update', 'editReply', 'followUp'],
  StringSelectMenuInteraction: ['reply', 'update', 'editReply', 'followUp'],
  UserSelectMenuInteraction: ['reply', 'update', 'editReply', 'followUp'],
  RoleSelectMenuInteraction: ['reply', 'update', 'editReply', 'followUp'],
  ChannelSelectMenuInteraction: ['reply', 'update', 'editReply', 'followUp'],
  MentionableSelectMenuInteraction: ['reply', 'update', 'editReply', 'followUp'],
  ModalSubmitInteraction: ['reply', 'update', 'editReply', 'followUp'],
  ChatInputCommandInteraction: ['reply', 'editReply', 'followUp'],
  Message: ['edit', 'reply'],
  TextChannel: ['send'], NewsChannel: ['send'], VoiceChannel: ['send'], StageChannel: ['send'], DMChannel: ['send'],
  PublicThreadChannel: ['send'], PrivateThreadChannel: ['send'], ThreadChannel: ['send'],
  User: ['send'], GuildMember: ['send'],
};

for (const [ad, yontemler] of Object.entries(SINIFLAR)) {
  const Sinif = djs[ad];
  if (!Sinif?.prototype) continue;
  for (const y of yontemler) {
    const eski = Sinif.prototype[y];
    if (typeof eski !== 'function' || eski.__micup) continue;
    const yeni = function (payload, ...rest) { return eski.call(this, v2Temizle(payload), ...rest); };
    yeni.__micup = true;
    Sinif.prototype[y] = yeni;
  }
}

// Webhook oluştururken avatar gönderimi Micup'ta hata verirse (boş base64), avatarsız tekrar dene.
for (const ad of ['TextChannel', 'NewsChannel', 'VoiceChannel', 'StageChannel', 'ForumChannel', 'MediaChannel']) {
  const Sinif = djs[ad];
  const eski = Sinif?.prototype?.createWebhook;
  if (typeof eski !== 'function' || eski.__micup) continue;
  const yeni = async function (opts, ...rest) {
    try { return await eski.call(this, opts, ...rest); }
    catch (e) {
      if (opts && opts.avatar) { const { avatar, ...avatarsiz } = opts; return eski.call(this, avatarsiz, ...rest); }
      throw e;
    }
  };
  yeni.__micup = true;
  Sinif.prototype.createWebhook = yeni;
}
