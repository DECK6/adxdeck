# Works 공개 링크 반영

목록과 작품 페이지는 같은 공개 링크 목록을 읽습니다. 사이트는 채널에 글을 쓰거나 예약을 변경하지 않습니다. Worker에는 읽기 전용 GET·HEAD 경로 하나만 있습니다.

## 게시물 검증 자료

발행 계정에서 실제 게시물을 연 뒤 작품 ID, 최종 URL, 확인 시각, 확인 결과를 기록합니다. 형식은 아래와 같습니다. 한 파일에 한 건 또는 배열을 넣습니다. 공개 원문을 확인한 시각을 ISO 8601로 씁니다. `same`은 열린 게시물과 저장할 URL의 게시물 ID 일치, `author`는 DEXA 계정 일치, `title`은 작품명 일치, `video`는 확인한 영상 수입니다.

```json
{
  "id": "when-we-sang",
  "url": "https://www.instagram.com/dexaart/reel/DhjVWM-hmfS/",
  "checkedAt": "2026-12-30T02:00:00Z",
  "same": true,
  "author": true,
  "title": true,
  "video": 1
}
```

원문 수집은 로그인된 발행 환경에서만 합니다. 공개 저장소 바깥에 검증 자료와 별도 설정을 두고 루트에서 실행합니다. `PROOF`는 검증 결과 파일, `MANIFEST`는 공개해도 되는 작품별 서비스 ID만 담을 출력 파일, `WORKER_CONFIG`는 운영 설정 파일입니다. `--write` 없이 실행하면 카탈로그를 변경하지 않고 결과만 출력합니다. 잘못된 계정 경로, 다른 작품, 확인 전 시각, 기존 채널과의 충돌은 거부합니다.

```sh
node scripts/work-posts/import.mjs --write "$PROOF" > "$MANIFEST"
node blog/build.js
node scripts/sync-art-portfolio.mjs --check
node --test --test-concurrency=1 scripts/*.test.js scripts/*.test.mjs
node scripts/seo-readiness-check.js
git diff --check
```

변경된 작품과 출력 파일만 대조합니다. 검증이 끝나면 인증된 Wrangler로 공개 서비스 ID를 반영하고 읽어 봅니다. 최신 카탈로그에서 전체 목록을 만들고 기존 게시물의 누락 여부를 비교한 뒤 반영합니다. 사이트도 기존 배포 절차로 게시해 JavaScript 없이 같은 링크가 열리게 합니다.

```sh
wrangler kv key put published-native-v1 --binding POSTS --remote --config "$WORKER_CONFIG" --path "$MANIFEST"
wrangler kv key get published-native-v1 --binding POSTS --remote --config "$WORKER_CONFIG" --text
```

## 서비스 유지보수

- YouTube는 공식 공개 피드에서 채널과 게시 시각, 설명에 있는 작품 주소를 확인합니다. 과거 해시 주소와 새 상세 주소를 모두 인식합니다. 신규 업로드의 설명에는 해당 작품 주소만 넣습니다.
- 피드를 가져올 수 없으면 같은 채널의 공개 동영상 탭과 새 영상의 공개 플레이어를 대조합니다. 채널·영상 ID·게시 시각·재생 가능 여부가 일치하는 공개 영상만 연결합니다. 양쪽 모두 확인할 수 없으면 기존 주소를 유지하고 다음 요청에서 다시 확인합니다.
- 조회와 캐시 갱신은 요청이 들어올 때 일어납니다. 캐시 수명은 2분이며 링크가 비어 있는 화면을 열어 두면 약 2분마다 확인합니다. 공개 채널의 갱신 지연에 따라 더 걸릴 수 있습니다.
- `published-youtube-v1`에는 최근 피드에서 밀려난 작품의 연결도 남습니다. `published-native-v1`에는 확인된 나머지 서비스 ID가 들어갑니다. 각 작품의 카탈로그가 우선합니다. 공개를 철회할 때는 카탈로그와 해당 KV 기록을 모두 확인합니다.
- 운영 설정은 `wrangler.toml.example`을 바탕으로 실제 `main` 경로와 기존 `POSTS` 네임스페이스를 지정합니다. Worker가 바뀐 경우 `node --test scripts/public-work-posts.test.mjs` 후 `wrangler deploy --config "$WORKER_CONFIG"`를 실행합니다. 정적 사이트 배포는 Worker 코드를 교체하지 않습니다.
- 공개 응답에는 검증 시각, 캡션, 예약 목록, 접근 토큰이 들어가지 않습니다. 서비스가 응답하지 않더라도 이미 정적으로 게시한 링크와 작품은 그대로 열립니다.
