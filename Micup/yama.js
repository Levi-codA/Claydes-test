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

// Uygulama emojileri Micup'ta olmadığı için emoji aramaları boş (null) dönüyor. Düğme/menü emojisi boşsa
// hata vermesin, emojisiz çalışsın. Emojisi de yazısı da olmayan düğmeye yedek yazı konur.
for (const ad of ['ButtonBuilder', 'StringSelectMenuOptionBuilder']) {
  const Sinif = djs[ad];
  const eski = Sinif?.prototype?.setEmoji;
  if (typeof eski !== 'function' || eski.__micup) continue;
  const yeni = function (emoji) {
    if (!emoji) return this;
    if (typeof emoji === 'object' && !emoji.id && !emoji.name) return this;
    try { return eski.call(this, emoji); } catch { return this; }
  };
  yeni.__micup = true;
  Sinif.prototype.setEmoji = yeni;
}
{
  const B = djs.ButtonBuilder;
  const eskiJson = B?.prototype?.toJSON;
  if (typeof eskiJson === 'function' && !eskiJson.__micup) {
    const yeniJson = function (...a) {
      const d = this.data || {};
      if (!d.label && !d.emoji) d.label = '•';
      return eskiJson.apply(this, a);
    };
    yeniJson.__micup = true;
    B.prototype.toJSON = yeniJson;
  }
}
{
  const eskiReact = djs.Message?.prototype?.react;
  if (typeof eskiReact === 'function' && !eskiReact.__micup) {
    const yeniReact = function (emoji, ...r) { return emoji ? eskiReact.call(this, emoji, ...r) : Promise.resolve(null); };
    yeniReact.__micup = true;
    djs.Message.prototype.react = yeniReact;
  }
}

// Seçim menüsü seçeneklerinde (ham nesne olarak verilen) boş/geçersiz emojileri temizle.
{
  const temizEmoji = (o) => {
    if (!o || typeof o !== 'object') return o;
    const d = typeof o.toJSON === 'function' ? null : o;
    if (!d) return o;
    if ('emoji' in d && (!d.emoji || (typeof d.emoji === 'object' && !d.emoji.id && !d.emoji.name))) { const { emoji, ...geri } = d; return geri; }
    return o;
  };
  const S = djs.StringSelectMenuBuilder;
  for (const y of ['addOptions', 'setOptions']) {
    const eski = S?.prototype?.[y];
    if (typeof eski !== 'function' || eski.__micup) continue;
    const yeni = function (...a) { return eski.call(this, ...a.map((x) => (Array.isArray(x) ? x.map(temizEmoji) : temizEmoji(x)))); };
    yeni.__micup = true; S.prototype[y] = yeni;
  }
}
