# 부산 한 바퀴 RPG

카카오 장소 검색 결과로 만든 3D 마을을 걸어 다니는 웹 게임입니다.

## 설정
1. Cloudflare → 프로젝트 → Settings → Variables and Secrets에 `KAKAO_REST_KEY`(Secret, 카카오 REST API 키) 등록
2. `public/index.html`의 `KAKAO_KEY`에 카카오 JavaScript 키 입력 (미니맵, 전체 지도, 로드뷰용. 비워 두면 간이 레이더 표시)
3. 카카오디벨로퍼스에서 카카오맵 사용 설정 ON, 사이트 도메인 등록
4. 이전에 쓰던 `DATA_GO_KR_KEY`는 삭제해도 됩니다.

## 조작
이동 WASD·방향키·조이스틱 / 달리기 Shift·버튼 / 말 걸기·가게 E·버튼 / 차 타고 내리기 F / 브레이크 Space / 배달 버튼 / 주먹 G / 시점 드래그, 휠·두 손가락

## 알아둘 점
- 가게 이름·업종·위치는 카카오 장소 검색 결과입니다. 건물 모양과 길은 게임용으로 만든 것이며 실제와 다릅니다.
- 3D 엔진은 Three.js r128(cdnjs)을 씁니다. 데이터 API가 아닌 그래픽 라이브러리입니다.
