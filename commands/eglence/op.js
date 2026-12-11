const { hareketCalistir } = require('../../utils/hareket');
module.exports.run = (client, message, args, config) => hareketCalistir(client, message, args, config, 'kiss', '#E91E63', 'öp');
