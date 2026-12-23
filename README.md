# 🌊 부산 한 바퀴 (busan-site)

🚶 캐릭터로 부산을 돌아다니며 **공공데이터의 실제 가게**를 만나는 3D 웹 게임입니다.

🔗 **접속 주소:** https://busan-site.busan-guide.workers.dev

---

## ✨ 주요 기능

- 🗺️ **3D 부산 지도**: 명소 25곳을 걸어 다니기
- 🏅 **도장 모으기**: 명소에 도착하면 도장 획득
- 🏘️ **동네 가게**: 16개 구·군 → 동 선택 → 가게 골목 걷기
- 🏪 **주변 가게 거리**: 명소 반경 500m의 가게 보기
- 🍲 **골목별 보기**: 국밥골목, 카페거리 등 업종별로 보기
- 🚪 **가게 들어가 보기**: 업종, 층, 주소 확인
- 🛍️ **서면시장**: 서면로 56의 가게 보기
- 🔗 **네이버 지도 연결**: 실제 모습과 영업 정보 확인

---

## 🎮 사용 방법

| 하고 싶은 것 | 방법 |
|---|---|
| 🚶 이동 | 방향키, `W` `A` `S` `D`, 화면 터치·클릭 |
| 🔍 부산 전체 보기 | 상단 **🗺️ 전체** |
| 📍 명소로 바로 가기 | 상단 **📍 명소 목록** |
| 🏘️ 원하는 동 가기 | 상단 **🏘️ 동네 가게** → 구·군 → 동 |
| 🏪 가게 보기 | 노란 표시에 닿기 |
| ➡️ 다음 가게 | 골목 오른쪽 끝으로 이동 |
| ↩️ 돌아가기 | 왼쪽 위 **← 부산 지도** |

> 💡 동네 가게에서 마지막 가게까지 가면 다음 동, 다음 구로 이어집니다.

---

## 📁 파일 구조

```
busan-site/
├── 📄 README.md
├── ⚙️ wrangler.jsonc        # Cloudflare Workers 설정
├── 🔀 worker.js             # /api/stores 와 정적 파일 연결
├── 📂 functions/api/
│   └── 🔌 stores.js         # 상가정보 API 호출
└── 📂 public/
    └── 🖥️ index.html        # 게임 화면 전체
```

---

## 🛠️ 세팅 방법

### 1️⃣ 인증키 발급
1. [공공데이터포털](https://www.data.go.kr) 회원가입
2. **소상공인시장진흥공단_상가(상권)정보_API** 활용신청
3. 마이페이지에서 **일반 인증키(Decoding)** 복사

### 2️⃣ Cloudflare 배포
1. **Workers & Pages → Create application**
2. GitHub 저장소 `busan-site` 연결
3. 빌드 설정

| 항목 | 값 |
|---|---|
| Production branch | `main` |
| Build command | 비워두기 |
| Deploy command | `npx wrangler deploy` |
| Root directory | `/` |

### 3️⃣ 인증키 등록 🔑
**busan-site → Settings → Runtime variables and secrets → Add variable**

| 항목 | 값 |
|---|---|
| Type | **Secret** |
| Name | `DATA_GO_KR_KEY` |
| Value | 발급받은 Decoding 키 |

> ⚠️ **Builds** 아래의 Variables and secrets에 넣으면 동작하지 않습니다.
> ⚠️ 인증키는 코드나 GitHub에 올리지 마세요.

### 4️⃣ 주소 바꾸기 (선택)
**Workers & Pages** 목록 화면 → 오른쪽 **Account details → Subdomain → ✏️**

> ⚠️ 기존 주소는 바로 끊기고, 새 주소는 몇 분 뒤에 열립니다.

### 5️⃣ 코드 수정 후 반영
GitHub에 파일을 올리고 **Commit changes** → 자동 배포 → 사이트에서 `Ctrl+F5`

---

## 🔌 API

| 요청 | 결과 |
|---|---|
| `/api/stores` | 🛍️ 서면시장 가게 |
| `/api/stores?gu=26230` | 📋 구·군의 행정동 목록 |
| `/api/stores?dong=동코드&page=1` | 🏘️ 동의 가게 |
| `/api/stores?lat=35.1578&lng=129.0594&page=1` | 📍 좌표 반경 500m 가게 |

- ⏱️ 정상 응답에는 24시간 캐시 헤더를 붙입니다.
- 📦 한 번에 최대 1,000곳씩 조회합니다.

---

## 🧱 기술

- ☁️ Cloudflare Workers + 정적 Assets
- 🟨 HTML, CSS, JavaScript (빌드 과정 없음)
- 🧊 Three.js r128 (3D 화면)
- 🎨 Canvas 2D (3D를 못 쓰는 환경의 대체 화면)
- 📊 공공데이터포털 상가(상권)정보 API
- 🤖 Claude와 함께 수정

---

## 📝 만든 과정

1. 🎨 캐릭터로 부산을 걷는 2D 게임 제작
2. 🚀 GitHub와 Cloudflare Workers 연결 배포
3. 🔑 인증키를 Runtime Secret에 등록해 API 연결
4. 🌐 계정 서브도메인을 `busan-guide`로 변경
5. 🏘️ 구·군, 동별 가게 조회 추가
6. 📍 명소 25곳의 주변 가게 거리 추가
7. 🍲 골목 표지판에서 업종별 가게 보기 연결
8. 🧊 가게 거리와 부산 지도를 3D로 전환
9. 👀 위에서 내려다보는 시점과 격자 골목으로 변경
10. 🪧 간판을 선명하게 하고 긴 이름은 줄바꿈 처리

---

## 🧯 문제 해결

| 증상 | 해결 |
|---|---|
| 🔑 "인증키가 설정되지 않았습니다" | Runtime variables에 `DATA_GO_KR_KEY` 등록 |
| 🔒 `ERR_SSL_VERSION_OR_CIPHER_MISMATCH` | 주소 변경 직후라면 잠시 기다리기 |
| 🖼️ 화면이 예전 그대로 | 배포 상태 확인 후 `Ctrl+F5` |
| 🟩 3D가 안 나옴 | 브라우저 그래픽 가속(WebGL), 네트워크 차단 확인 |
| 🚫 배포 후 접속 안 됨 | `wrangler.jsonc`에 `"workers_dev": true` 추가 |

---

## ⚠️ 알아둘 점

- 🏗️ 골목, 건물, 가게 배치는 **실제와 다릅니다.**
- 📍 명소 좌표는 대략적인 값입니다.
- 🚪 가게 내부는 상상으로 꾸민 화면입니다.
- 🕒 API에는 메뉴, 사진, 영업시간이 없습니다.
- 🍜 국밥·카페 보기는 상호와 업종 이름으로 고른 결과라 실제 골목 경계와 다를 수 있습니다.
