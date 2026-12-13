const { shipKarti } = require('../../utils/gorsel/ship');

const bekleyenler = new Set(); 

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const kisiler = [...message.content.matchAll(/<@!?(\d+)>/g)]
    .map((m) => message.mentions.users.get(m[1]))
    .filter(Boolean);

  if (!kisiler.length) {
    return message.reply(tr('gen_ship_usage', { p: config.prefix }));
  }

  const [u1, u2] = kisiler.length > 1 ? kisiler : [message.author, kisiler[0]];
  
  if (u1.id === u2.id) {
    const yalnizlikMesajlari = [0, 1, 2, 3].map((n) => tr(`gen_ship_self_${n}`));
    const rastgeleMesaj = yalnizlikMesajlari[Math.floor(Math.random() * yalnizlikMesajlari.length)];
    return message.reply(rastgeleMesaj);
  }

  if (bekleyenler.has(message.author.id)) return;
  bekleyenler.add(message.author.id);
  setTimeout(() => bekleyenler.delete(message.author.id), 5000);

  const bilgi = (u) => ({
    ad: u.username,
    avatar: u.displayAvatarURL({ extension: 'png', size: 256 }),
  });
  
  const yuzde = Math.floor(Math.random() * 101);
  const png = await shipKarti(bilgi(u1), bilgi(u2), yuzde, tr);

  const tepkiNo = yuzde <= 10 ? 0 : yuzde <= 25 ? 1 : yuzde <= 40 ? 2 : yuzde <= 60 ? 3 : yuzde <= 80 ? 4 : yuzde < 100 ? 5 : 6;
  const tepkiMetni = tr(`gen_ship_r_${tepkiNo}`);

  await message.reply({
    content: tr('gen_ship_line', { a: u1.username, b: u2.username, yorum: tepkiMetni }),
    files: [{ attachment: png, name: 'ship.png' }],
  });
};