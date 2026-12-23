# IQ 테스트

간단 검사(27문항, 약 15분)와 정밀 검사(42문항, 약 25분)로 나뉜 적응형 IQ 테스트 웹사이트입니다. 행렬 추론, 도형 유추, 다른 하나 찾기, 수열 추론, 전개도 접기 다섯 유형으로 추론 능력을 재고, 결과를 점수 구간별 동물 캐릭터와 함께 보여 줍니다.

- 사이트: https://sonsojung1221-crypto.github.io/SD-sonsojung/iq-test/
- 배포용 파일: [`../iq-test`](../iq-test)
- 이 폴더: 배포용 파일을 만드는 원본

## 폴더 구성

| 파일 | 하는 일 |
| --- | --- |
| `engine.js` | 문제 생성, 적응형 출제(3모수 IRT, EAP), 채점 |
| `ui.js` | 화면, 진행, 결과 보고서, 공유 링크, 결과 저장 |
| `characters.js` | 점수 구간별 동물 그림 7종 |
| `template.html` | 페이지 뼈대와 스타일(밝은 흑백 / 어두운 화면) |
| `build.js` | 위 파일을 합쳐 `index.html`, `admin.html`, `_worker.js` 생성 |
| `og/worker.src.js` | Cloudflare Pages 워커: 카톡 미리보기, 결과 저장, 개발자 페이지 API |
| `og/admin.src.html` | 개발자 페이지(`/admin`) |
| `og/card.html`, `og/make.py` | 카톡 미리보기 그림(`og.png`, `og/40.png`~`og/160.png`) 생성 |

## 다시 만들기

```bash
cd iq-test-src
OUT=../iq-test node build.js          # index.html, admin.html, _worker.js
python3 og/make.py ../iq-test         # 미리보기 그림 (playwright 필요)
```

## 호스팅별로 되는 기능

| 기능 | GitHub Pages | Cloudflare Pages |
| --- | --- | --- |
| 검사, 결과 보고서, 공유 링크 | 됨 | 됨 |
| 흑백·어두운 화면 전환, 내 지난 결과 | 됨 | 됨 |
| 점수와 동물이 뜨는 카톡 미리보기 | 첫 화면 그림만 | 됨 |
| 결과 저장, 개발자 페이지 | 안 됨 | 됨 |

GitHub Pages에서는 결과를 서버에 저장하지 않으므로, 페이지의 저장 안내 문구도 자동으로 숨겨집니다.

## Cloudflare Pages에 연결하기

1. Cloudflare 대시보드 → Workers & Pages → 만들기 → Pages → **Git에 연결**에서 이 저장소를 고릅니다.
2. 프로덕션 브랜치는 기본 브랜치, 빌드 명령은 비워 두고, 빌드 출력 디렉터리는 `iq-test`로 적습니다.
3. 프로젝트 설정 → 바인딩 → D1 데이터베이스 추가: 변수 이름 `DB`, 데이터베이스 `iq-test-results`.
4. 프로젝트 설정 → 변수 및 비밀: 이름 `ADMIN_KEY`, 유형 비밀(Secret), 값은 개발자 비밀번호.
5. 다시 배포한 뒤 `주소/admin`에서 그 비밀번호로 들어갑니다.

사이트 이름 칸에 `#비밀번호`를 쓰고 시작을 눌러도 개발자 페이지로 갑니다. GitHub Pages에서 푼 결과도 모으려면 `template.html`의 `iq-api` 메타 태그에 `https://이름.pages.dev`를 적고 다시 만듭니다.

이후에는 GitHub에 올릴 때마다 자동으로 다시 배포됩니다.

## 문제 유형

레이븐스 매트릭스식 행렬 문제와 여러 지능검사에서 널리 쓰는 도형 유추, 다른 하나 찾기, 수열, 전개도 형식을 참고했습니다. 실제 검사 문항을 옮긴 것은 아니고, 같은 형식의 문제를 볼 때마다 새로 만듭니다.

참고용 온라인 검사이며 의료·임상 진단을 대신하지 않습니다.
