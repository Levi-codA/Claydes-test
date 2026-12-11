const { hareketCalistir } = require('../../utils/hareket');
module.exports.run = (client, message, args, config) => hareketCalistir(client, message, args, config, 'slap', '#E67E22', 'tokat');
