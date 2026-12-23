// Cloudflare Pages Function. 인증키는 환경 변수 DATA_GO_KR_KEY(Decoding 키)에 넣습니다.
const API = 'https://apis.data.go.kr/B553077/api/open/sdsc2/storeListInRadius';
const MARKET = { cx: 129.0597, cy: 35.1556, radius: 300, address: /서면로 56(?!\d)/ }; // 서면시장 (대략적인 좌표)

export async function onRequestGet({ env }) {
  const json = (body, status = 200, cache = 'no-store') =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache } });
  if (!env.DATA_GO_KR_KEY) return json({ error: '인증키가 설정되지 않았습니다.' }, 500);
  try {
    let items = [];
    for (let page = 1; page <= 5; page++) {
      const q = new URLSearchParams({ serviceKey: env.DATA_GO_KR_KEY, type: 'json', pageNo: page, numOfRows: 1000, cx: MARKET.cx, cy: MARKET.cy, radius: MARKET.radius });
      const r = await fetch(`${API}?${q}`);
      const text = await r.text();
      let data;
      try { data = JSON.parse(text); } catch { throw new Error(`API 응답 오류 (${r.status}): ${text.slice(0, 200)}`); }
      if (data.header?.resultCode !== '00') throw new Error(data.header?.resultMsg || 'API 오류');
      items = items.concat(data.body?.items || []);
      if (items.length >= (data.body?.totalCount || 0)) break;
    }
    const stores = items
      .filter(s => MARKET.address.test(s.rdnmAdr || ''))
      .map(s => ({ name: s.bizesNm, type: s.indsSclsNm || s.indsMclsNm || '', address: s.rdnmAdr }))
      .sort((a, b) => a.name.localeCompare(b.name, 'ko'));
    return json({ stores, nearby: items.length }, 200, 'public, max-age=86400');
  } catch (e) {
    // 키가 로그나 응답에 섞이지 않도록 메시지만 전달
    return json({ error: String(e.message).replaceAll(env.DATA_GO_KR_KEY, '***') }, 502);
  }
}
