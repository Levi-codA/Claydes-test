const { hareketCalistir } = require('../../utils/eglence/hareket');
module.exports.run = (client, message, args, config) => hareketCalistir(client, message, args, config, 'slap', 'tokat');
