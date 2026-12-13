const Cekilis = require('../../models/Cekilis');
const { panel } = require('../../utils/genel/cekilis');
const { hataEmbed, uyariEmbed, kisalt } = require('../../utils/core/yardimci');

// cekilis <süre: 10m|2h|1d> <kazanan sayısı> <ödül>
module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  if (!message.member.permissions.has('ManageGuild')) return message.reply({ embeds: [hataEmbed(tr('yn_need_manage'))] });

  const eslesme = String(args[0] || '').toLowerCase().match(/^(\d+)(m|dk|h|sa|d|g)$/);
  const carpan = { m: 60e3, dk: 60e3, h: 36e5, sa: 36e5, d: 864e5, g: 864e5 };
  const sure = eslesme ? Number(eslesme[1]) * carpan[eslesme[2]] : 0;
  const kazananSayisi = Number(args[1]);
  const odul = kisalt(args.slice(2).join(' '), 200);

  if (sure < 60e3 || sure > 30 * 864e5 || !Number.isInteger(kazananSayisi) || kazananSayisi < 1 || kazananSayisi > 20 || !odul) {
    return message.reply({ embeds: [uyariEmbed(tr('yn_gw_usage', { p: config.prefix }))] });
  }

  const veri = {
    guildId: message.guild.id, channelId: message.channel.id, baslatanId: message.author.id,
    odul, kazananSayisi, bitis: new Date(Date.now() + sure), katilanlar: [], dil: config.dil,
  };
  const msg = await message.channel.send(panel(veri));
  await Cekilis.create({ ...veri, messageId: msg.id });
};
