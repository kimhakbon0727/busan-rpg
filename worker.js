import { onRequestGet as places } from './functions/api/places.js';

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/places') return places({ env, request });
    if (new URL(request.url).pathname === '/api/config') // 공개용 JavaScript 키만 전달 (REST 키는 절대 넣지 않음)
      return Response.json({ kakaoJsKey: env.KAKAO_JS_KEY || '' });
    return env.ASSETS.fetch(request);
  }
};
