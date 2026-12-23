import { onRequestGet } from './functions/api/stores.js';

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/stores') return onRequestGet({ env });
    return env.ASSETS.fetch(request);
  }
};
