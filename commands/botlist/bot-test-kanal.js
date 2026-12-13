const { PermissionsBitField } = require('discord.js');
const Sunucu = require('../../models/Sunucu');
const { hataEmbed, basariEmbed } = require('../../utils/core/yardimci');

// Botlist onay mesajındaki "#bot-test kanalında bakabilirsin!" satırı için kanalı ayarlar
module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed(tr('err_admin'))] });
  }

  const ilk = (args[0] || '').toLowerCase();
  if (['kapat', 'sıfırla', 'sifirla', 'off', 'reset'].includes(ilk)) {
    await Sunucu.findOneAndUpdate({ guildId: message.guild.id }, { $set: { 'botlist.testKanalId': null } }, { upsert: true });
    return message.reply({ embeds: [basariEmbed(tr('bl_test_off'))] });
  }

  const kanal = message.mentions.channels.first();
  if (!kanal) {
    return message.reply({ embeds: [hataEmbed(tr('bl_test_usage', { p: config.prefix }))] });
  }

  await Sunucu.findOneAndUpdate({ guildId: message.guild.id }, { $set: { 'botlist.testKanalId': kanal.id } }, { upsert: true });
  return message.reply({ embeds: [basariEmbed(tr('bl_test_set', { kanal: `${kanal}` }))] });
};
