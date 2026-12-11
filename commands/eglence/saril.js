const { hareketCalistir } = require('../../utils/hareket');
module.exports.run = (client, message, args, config) => hareketCalistir(client, message, args, config, 'hug', '#F39C12', 'sarıl');
