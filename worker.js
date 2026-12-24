import { onRequestGet as places } from './functions/api/places.js';

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/places') return places({ env, request });
    if (new URL(request.url).pathname === '/api/config') // 브라우저에서 쓰는 키만 전달: 도메인 제한이 있는 카카오 JavaScript 키, 브이월드 키 (REST 키는 절대 넣지 않음)
      return Response.json({ kakaoJsKey: env.KAKAO_JS_KEY || '', vworldKey: env.VWORLD_KEY || '' });
    return env.ASSETS.fetch(request);
  }
};
