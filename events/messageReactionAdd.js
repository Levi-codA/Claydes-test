const { isle } = require('../utils/reaksiyonRol');

module.exports = {
  name: 'messageReactionAdd',
  async execute(client, reaction, user) {
    await isle(reaction, user, true);
  },
};
