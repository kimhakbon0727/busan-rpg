// 카카오 로컬 API: 지도 주변 가게. 인증키는 Secret KAKAO_REST_KEY. 결과는 저장하지 않고 실시간으로만 전달합니다.
const CATS = ['MT1','PS3','SC4','AC5','PK6','OL7','SW8','BK9','CT1','AG2','PO3','AT4','AD5','CS2','PM9','HP8','CE7','FD6']; // 카카오 업종 18개 전부

export async function onRequestGet({ env, request }) {
  const json = (body, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
  if (!env.KAKAO_REST_KEY) return json({ error: '카카오 키가 설정되지 않았습니다.' }, 500);
  const p = new URL(request.url).searchParams;
  const find = p.get('search'); // 부산 전체 장소 검색
  if (find) {
    const q = new URLSearchParams({ query: '부산 ' + find.slice(0, 50), rect: '128.7,34.8,129.4,35.5', size: 8 });
    const r = await fetch('https://dapi.kakao.com/v2/local/search/keyword.json?' + q, { headers: { Authorization: 'KakaoAK ' + env.KAKAO_REST_KEY } });
    if (!r.ok) return json({ error: `카카오 API 오류 (${r.status})` }, 502);
    return json({ places: (await r.json()).documents.map(s => ({ name: s.place_name, address: s.address_name, lat: +s.y, lng: +s.x, url: s.place_url })) });
  }
  const lat = +p.get('lat'), lng = +p.get('lng');
  if (!(lat > 34.8 && lat < 35.5 && lng > 128.7 && lng < 129.4)) return json({ error: '부산 밖의 좌표' }, 400);

  const name = p.get('q'); // 장소 이름 하나의 위치 찾기
  if (name) {
    const q = new URLSearchParams({ query: name.slice(0, 50), x: lng, y: lat, radius: 3000, size: 1 });
    const r = await fetch('https://dapi.kakao.com/v2/local/search/keyword.json?' + q, { headers: { Authorization: 'KakaoAK ' + env.KAKAO_REST_KEY } });
    if (!r.ok) return json({ error: `카카오 API 오류 (${r.status})` }, 502);
    const s = (await r.json()).documents[0];
    return json({ place: s ? { name: s.place_name, lat: +s.y, lng: +s.x, url: s.place_url } : null });
  }

  if (p.get('buildings')) { // 주변 좌표 36곳의 건물 이름
    const list = new Map(), points = [];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) points.push([lng + (i - 2.5) * 0.00024, lat + (j - 2.5) * 0.0002]);
    await Promise.all(points.map(async ([x, y]) => {
      const r = await fetch(`https://dapi.kakao.com/v2/local/geo/coord2address.json?x=${x}&y=${y}`, { headers: { Authorization: 'KakaoAK ' + env.KAKAO_REST_KEY } });
      if (!r.ok) return;
      const a = (await r.json()).documents[0]?.road_address;
      if (!a?.building_name) return;
      const b = list.get(a.address_name) || { name: a.building_name, address: a.address_name, x: 0, y: 0, n: 0 };
      b.x += x; b.y += y; b.n++; list.set(a.address_name, b);
    }));
    return json({ buildings: [...list.values()].map(b => ({ name: b.name, address: b.address, lat: b.y / b.n, lng: b.x / b.n })) });
  }

  const found = new Map();
  let calls = 0;
  const LIMIT = 48; // Workers 요청당 외부 호출 한도(무료 50) 안에서
  async function search(code, [x1, y1, x2, y2], depth) {
    for (let page = 1; page <= 3 && calls < LIMIT; page++) {
      calls++;
      const q = new URLSearchParams({ category_group_code: code, rect: [x1, y1, x2, y2].join(','), page, size: 15 });
      const r = await fetch('https://dapi.kakao.com/v2/local/search/category.json?' + q, { headers: { Authorization: 'KakaoAK ' + env.KAKAO_REST_KEY } });
      const d = await r.json();
      if (!r.ok) throw new Error(`카카오 API 오류 (${r.status}) ${d.message || d.msg || ''}`);
      for (const s of d.documents) found.set(s.id, { name: s.place_name, type: s.category_name.split(' > ').pop(), address: s.road_address_name || s.address_name, lat: +s.y, lng: +s.x, url: s.place_url, cat: code });
      // 45곳이 넘으면 구역을 넷으로 나눠 다시 검색
      if (page === 1 && d.meta.total_count > 45 && depth < 2) {
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        for (const box of [[x1, y1, mx, my], [mx, y1, x2, my], [x1, my, mx, y2], [mx, my, x2, y2]]) await search(code, box, depth + 1);
        return;
      }
      if (d.meta.is_end) return;
    }
  }
  try {
    const box = [lng - 0.0025, lat - 0.002, lng + 0.0025, lat + 0.002];
    for (const code of CATS) await search(code, box, 0);
    return json({ stores: [...found.values()] });
  } catch (e) {
    return json({ error: String(e.message).replaceAll(env.KAKAO_REST_KEY, '***') }, 502);
  }
}
