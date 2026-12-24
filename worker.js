import { onRequestGet as places } from './functions/api/places.js';

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/places') return places({ env, request });
    return env.ASSETS.fetch(request);
  }
};
