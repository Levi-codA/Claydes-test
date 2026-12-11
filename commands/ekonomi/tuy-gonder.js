const { gonder } = require('../../utils/populerlik');
module.exports.run = (client, message, args, config) => gonder(client, message, args, config, 'tuy');
