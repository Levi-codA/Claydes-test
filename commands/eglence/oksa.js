const { hareketCalistir } = require('../../utils/hareket');
module.exports.run = (client, message, args, config) => hareketCalistir(client, message, args, config, 'pat', '#1ABC9C', 'okşa');
