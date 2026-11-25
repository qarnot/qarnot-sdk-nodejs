const RestClient = require('../../lib/client');

// Real client pointing to an unreachable host: every test spies on the methods it uses
function createHttpClient() {
  return new RestClient({ clusterUrl: 'https://api.test', auth: 'my-token' });
}

module.exports = { createHttpClient };
