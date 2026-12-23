// Cloudflare Pages Function. 인증키는 환경 변수 DATA_GO_KR_KEY(Decoding 키)에 넣습니다.
const API = 'https://apis.data.go.kr/B553077/api/open/sdsc2/storeListInRadius';
const MARKET = { cx: 129.0597, cy: 35.1556, radius: 300, address: /서면로 56(?!\d)/ }; // 서면시장 (대략적인 좌표)

// 공공데이터 서버 연결 실패(5xx, 522 등)는 최대 3번 시도
async function retry(url) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url);
      if (r.status < 500 || i === 3) return r;
    } catch (e) {
      if (i === 3) throw e;
    }
    await new Promise(done => setTimeout(done, i * 700));
  }
}

export async function onRequestGet({ env, request }) {
  const json = (body, status = 200, cache = 'no-store') =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache } });
  if (!env.DATA_GO_KR_KEY) return json({ error: '인증키가 설정되지 않았습니다.' }, 500);
  const p = new URL(request.url).searchParams;
  const gu = p.get('gu'), dong = p.get('dong'), no = p.get('page') || '1';
  const size = p.get('size') === '1000' ? 1000 : 200; // 처음 화면을 빨리 띄우려고 200곳씩
  const call = async (path, params) => {
    const r = await retry(`${API.replace('storeListInRadius', path)}?${new URLSearchParams({ serviceKey: env.DATA_GO_KR_KEY, type: 'json', ...params })}`);
    const text = await r.text();
    let data;
    try { data = JSON.parse(text); } catch { throw new Error(r.status >= 500 ? `공공데이터 서버가 응답하지 않아요. 잠시 후 다시 눌러 주세요. (${r.status})` : `API 응답 오류 (${r.status}): ${text.slice(0, 200)}`); }
    if (data.header?.resultCode === '03') return {}; // 데이터 없음
    if (data.header?.resultCode !== '00') throw new Error(data.header?.resultMsg || 'API 오류');
    return data.body || {};
  };
  const shape = s => ({ name: s.bizesNm, type: s.indsSclsNm || s.indsMclsNm || '', address: s.rdnmAdr || s.lnoAdr || '', floor: s.flrNo || '', lat: +s.lat || 0, lng: +s.lon || 0 });
  try {
    if (gu) { // 구·군의 행정동 목록
      if (!/^26\d{3}$/.test(gu)) return json({ error: '잘못된 구 코드' }, 400);
      const body = await call('baroApi', { resId: 'dong', catId: 'admi', signguCd: gu });
      return json({ dongs: (body.items || []).map(d => ({ code: d.adongCd, name: d.adongNm })) }, 200, 'public, max-age=86400');
    }
    if (dong) { // 행정동의 가게, 1000곳씩
      if (!/^26\d{6,8}$/.test(dong) || !/^\d{1,3}$/.test(no)) return json({ error: '잘못된 동 코드' }, 400);
      const body = await call('storeListInDong', { divId: 'adongCd', key: dong, pageNo: no, numOfRows: size });
      return json({ stores: (body.items || []).map(shape), total: body.totalCount || 0 }, 200, 'public, max-age=86400');
    }
    const lat = +p.get('lat'), lng = +p.get('lng');
    if (lat || lng) { // 명소 주변 500m
      if (!(lat > 34.8 && lat < 35.5 && lng > 128.7 && lng < 129.4) || !/^\d{1,3}$/.test(no)) return json({ error: '부산 밖의 좌표' }, 400);
      const body = await call('storeListInRadius', { cx: lng, cy: lat, radius: 500, pageNo: no, numOfRows: size });
      return json({ stores: (body.items || []).map(shape), total: body.totalCount || 0 }, 200, 'public, max-age=86400');
    }
    let items = [];
    for (let page = 1; page <= 5; page++) {
      const q = new URLSearchParams({ serviceKey: env.DATA_GO_KR_KEY, type: 'json', pageNo: page, numOfRows: 1000, cx: MARKET.cx, cy: MARKET.cy, radius: MARKET.radius });
      const r = await retry(`${API}?${q}`);
      const text = await r.text();
      let data;
      try { data = JSON.parse(text); } catch { throw new Error(r.status >= 500 ? `공공데이터 서버가 응답하지 않아요. 잠시 후 다시 눌러 주세요. (${r.status})` : `API 응답 오류 (${r.status}): ${text.slice(0, 200)}`); }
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
