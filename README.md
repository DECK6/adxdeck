# ADX Work Lab - Multi-Page Website

## DEXA 홈과 작품 목록 관리

[한국어 홈](https://dexa.art/)과 [영문 홈](https://dexa.art/en/)은 대표 영상으로 시작합니다. Works와 Exhibitions에 이어 Dev Lab, 최근 글 세 편, About, Contact를 보여 줍니다. [작품 포트폴리오](https://dexa.art/works/)에서 작품을 고르면 한국어 `/works/작품ID/` 또는 영어 `/works/작품ID/en/`가 열립니다. 예전 `/works/#work=작품ID`와 `/works/?lang=en#work=작품ID`는 브라우저에서 새 주소로 이동합니다. 공유 서비스는 # 뒤의 값을 받지 못하므로 새 글에는 작품 페이지의 ‘링크 복사’로 얻은 주소를 사용합니다.

- `works/works.js`에서 대표작, 공개 영상 순서와 한영 설명을 관리합니다. `preview`에는 첫 화면에서 반복할 짧은 무음 파일의 경로를 넣습니다. 값이 없으면 포스터를 표시합니다.
- `projects.json`에서 전시, 개발 프로젝트와 교육 내용을 관리합니다. 전시에는 고유한 `slug`를 지정합니다. 별도 공연 플레이어를 쓰는 〈숨결〉은 기존 한영 `url`을 유지합니다. Dev Lab은 DEXA Dome Lab, Anamorphic Sim, Ringsplat을 먼저 보여 주고 전체 목록을 펼칠 수 있습니다.
- 영상의 `social` 배열에는 공개가 확인된 작품별 게시물 주소를 YouTube, Instagram, LinkedIn, Threads 순으로 넣습니다. 전시는 `links`의 `url`과 `label`을 사용합니다. 한 채널에 영상이 두 편이면 `label`에 각 영상의 제목을 적어 구분합니다. 계정 홈, 예약 주소, 추적 매개변수는 넣지 않습니다. 공개 게시물이 없는 작품은 해당 항목을 생략합니다.
- `node blog/build.js`로 작품 목록, 한영 상세 페이지, 포스터별 공유 정보, 사이트맵, 두 홈과 [블로그](blog/BLOG-GUIDE.md)를 함께 생성합니다. 한국어 홈의 `SHARED_NAV`와 `SHARED_FOOTER`를 바꾸면 블로그 목록과 개별 글에도 반영됩니다. 생성된 작품과 최근 글 영역은 원본에서 수정합니다.

### 작가 소개 및 강의 이력

한영 홈과 블로그의 About 메뉴는 [육대근 프로필](https://dexa.art/about-deck.html)로 연결됩니다. 영문 홈에서는 [영문 작가 소개](https://dexa.art/about-deck.html?lang=en)가 먼저 표시됩니다. 강의 이력은 두 경로 모두 한국어로 제공합니다.

- 작가 소개와 작업에 관한 질문은 `works/works.js`의 `artist`에서 한영 문구를 함께 수정합니다. 커버, 주요 활동, 학력과 자격은 `about-deck.html`에서 수정합니다.
- `scripts/about-career.mjs`에는 공개할 수 있는 활동만 기록합니다. 각 행은 고유 ID, 기관 또는 프로젝트, 주제, 역할과 확인된 시기, 추가 필터 순입니다. 같은 활동에 여러 역할이 있으면 한 행에 적습니다. 강의·코칭을 진행한 항목에는 `training`을 붙입니다. 필터 숫자는 조건에 맞는 항목 수이며 여러 분야에 걸친 활동은 각 필터에 나타납니다.
- `node blog/build.js`가 소개와 이력, 필터 숫자를 생성합니다. `PROFILE_` 표시 안의 내용은 생성할 때 덮어씁니다. 커밋 전에 원본과 함께 생성된 `about-deck.html`도 확인합니다.

### 공개 게시물 반영

`works/posts.js`는 링크가 비어 있는 영상의 경우에만 읽기 전용 [게시물 목록](https://dexa-works-posts.dexa-art.workers.dev/v1/films.json)을 조회합니다. 화면을 다시 열거나 화면이 보이는 동안 약 2분마다 확인합니다. 이미 출력한 링크를 유지하고 누락된 채널만 채웁니다. 예약 시간, 비공개 영상 ID, 계정 인증 정보는 사이트에 넣지 않습니다.

- YouTube 설명에는 해당 작품의 전체 주소를 한 줄에 하나 넣습니다. 예시는 `https://dexa.art/works/when-we-sang/en/`입니다. [공식 채널 피드](https://www.youtube.com/feeds/videos.xml?channel_id=UCql4ECTCGjDx5jFG65SIyZg)에 실제로 공개된 뒤 채널, 게시 시각과 단일 작품 주소가 일치하면 표시합니다. 피드 갱신과 캐시로 지연될 수 있습니다. 최초 확인한 주소는 KV에 보존합니다.
- Instagram, LinkedIn, Threads는 발행자가 공개된 원문에서 작성 계정, 게시물 고유 주소, 해당 작품명, 첨부 영상을 확인합니다. [검증 자료 가져오기](scripts/work-posts/README.md)를 실행하면 확인한 주소가 게시물 목록과 다음 정적 빌드에 반영됩니다. 예약 화면과 임시 주소는 근거로 사용하지 않습니다.

### 검사

저장소 루트에서 생성 결과를 확인합니다. 사이트맵 검사가 블로그 파일을 다시 쓰므로 전체 테스트는 파일별로 순서대로 실행합니다.

```sh
node scripts/sync-art-portfolio.mjs --check
node scripts/seo-readiness-check.js
node --test --test-concurrency=1 scripts/*.test.js scripts/*.test.mjs
```

Playwright와 WebKit이 있는 환경에서 로컬 사이트 주소를 지정해 홈과 영화 재생을 확인할 수 있습니다. 홈 검사는 문의 폼 요청을 브라우저에서 가로채며, 영상 검사는 공개된 실제 영상에 접근합니다.

```sh
ART_SITE_URL=http://127.0.0.1:4383 node scripts/check-art-home.mjs
ART_SITE_URL=http://127.0.0.1:4383 node scripts/check-art-video-playback.mjs
```

## 이전 ADX Work Lab 사이트 기록

ADX Work Lab 웹사이트가 단일 페이지에서 다중 페이지 구조로 성공적으로 재구성되었습니다. 이 재구성을 통해 비즈니스 정보와 개인 정보를 명확하게 분리하여 더 나은 사용자 경험을 제공합니다.

## 웹사이트 구조

### 1. 메인 페이지 (index.html)
**ADX Work Lab 비즈니스 정보 중심**

- **Home 섹션**: 전문가 그룹으로서의 브랜드 소개 및 핵심 메시지
- **About 섹션**: 
  - ADX Work Lab의 비전과 미션
  - 기술 전문성 (AI 교육 95%, 창의적 솔루션 90%, 컨설팅 경험 85%)
  - 전문 분야 (AI 비주얼 콘텐츠 제작, AI 미디어아트 제작, AI 체험프로그램 제작)
  - 핵심 가치 (혁신, 협력, 품질)
- **Projects 섹션**: 
  - 주요 프로젝트 포트폴리오
  - 워크숍 참여자 후기 (간략 버전)
- **Contact 섹션**: 문의 양식 및 연락처 정보

### 2. About DECK 페이지 (about-deck.html)
**육대근 개인 정보 및 전문성 상세**

- **Hero 섹션**: AI 전문가 그룹 리더로서의 개인 브랜딩 및 소개
- **Education & Certifications 섹션**: 
  - 학력 (서강대 MBA, 예술경영학사 등)
  - 자격증 (DX 컨설턴트, AI PD 1급 전국최우수, Microsoft 인증, Vanderbilt 대학교 인증)
- **Career Philosophy 섹션**: 전문가로서의 철학과 접근법
- **Detailed Testimonials 섹션**: 
  - 30여 기업/기관 참여자들의 상세 후기
  - 통계 정보 (30+ 협력기관, 500+ 교육 참여자, 100% 만족도)

## 기술 스택

- **HTML5**: 시맨틱 마크업
- **Tailwind CSS**: 유틸리티 퍼스트 CSS 프레임워크
- **JavaScript**: 동적 기능 구현
- **CSS3**: 커스텀 애니메이션 및 스타일링

## 주요 기능

### 1. 반응형 디자인
- 데스크톱, 태블릿, 모바일 모든 기기에서 최적화된 경험
- 모바일 전용 네비게이션 메뉴

### 2. 인터랙티브 요소
- **파티클 애니메이션**: 마우스 움직임에 반응하는 배경 효과
- **타이핑 효과**: 메인 타이틀의 동적 텍스트 애니메이션
- **스킬 바 애니메이션**: 전문성 수준을 시각적으로 표현
- **부드러운 스크롤**: 섹션 간 자연스러운 이동

### 3. 네비게이션 시스템
- 페이지 간 연결된 네비게이션
- 현재 활성 페이지 하이라이트
- 앵커 링크를 통한 섹션 내 이동

### 4. 연락 기능
- **Web3Forms 기반 문의 시스템**: 전문적인 이메일 알림 서비스
- **실시간 폼 검증**: 이메일 및 전화번호 유효성 검사
- **사용자 친화적 UX**: 로딩 상태, 성공/오류 메시지, 자동 숨김
- **스팸 방지**: Honeypot 필드를 통한 봇 차단

## 파일 구조

```
adxdeck/
├── index.html          # 메인 페이지 (비즈니스 정보)
├── about-deck.html     # About DECK 페이지 (개인 정보)
├── styles.css          # 통합 스타일시트
├── script.js           # JavaScript 기능들
└── README.md           # 프로젝트 문서
```

## 디자인 시스템

### 색상 팔레트
- **Primary**: #00a2ff (블루)
- **Secondary**: #3d5afe (보라-블루)
- **Background**: #0a1525 (다크 네이비)
- **Text**: #ffffff (화이트)
- **Accent**: #00eaff (시안)

### 타이포그래피
- **Primary Font**: Montserrat (영문)
- **Secondary Font**: Noto Sans KR (한글)
- **Font Weights**: 300, 400, 500, 600, 700, 800

## 성능 최적화

- CSS 및 JavaScript 파일 분리로 캐싱 효율성 증대
- 이미지 최적화 및 CDN 활용
- 최소한의 외부 의존성으로 빠른 로딩 속도

## 브라우저 호환성

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+
- Internet Explorer 11 (제한적 지원)

## 배포 및 호스팅

웹사이트는 정적 파일로 구성되어 있어 다음과 같은 호스팅 서비스에서 쉽게 배포할 수 있습니다:

- GitHub Pages
- Netlify
- Vercel
- AWS S3
- 기타 정적 웹 호스팅 서비스

## Web3Forms 설정 가이드

### 1. Web3Forms 계정 생성
1. https://web3forms.com 방문
2. "Get Started for FREE" 클릭
3. 이메일로 가입 (GitHub 또는 Google 로그인 가능)

### 2. Access Key 발급
1. 대시보드에서 "Create New Form" 클릭
2. 폼 이름 입력: "ADX Work Lab Contact Form"
3. 이메일 주소 입력 (문의를 받을 이메일)
4. Access Key 복사

### 3. 코드에 Access Key 적용
`index.html` 파일에서 다음 라인을 찾아 수정:
```html
<input type="hidden" name="access_key" value="YOUR_ACCESS_KEY_HERE">
```
`YOUR_ACCESS_KEY_HERE`를 실제 Access Key로 교체

### 4. 추가 설정 (선택사항)
- **사용자 정의 응답 페이지**: Web3Forms 대시보드에서 설정
- **이메일 템플릿 커스터마이징**: 수신 이메일 형식 변경
- **자동 응답 메시지**: 문의자에게 자동 답변 설정
- **Webhook 연동**: 외부 시스템과 연동

### 5. 테스트
1. 웹사이트에서 테스트 문의 발송
2. 설정한 이메일 주소로 알림 수신 확인
3. 폼 제출 후 성공 메시지 표시 확인

## 향후 개선 계획

1. **SEO 최적화**: 메타 태그 및 구조화된 데이터 추가
2. **성능 향상**: 이미지 지연 로딩 및 코드 분할
3. **접근성 개선**: ARIA 레이블 및 키보드 네비게이션 강화
4. **다국어 지원**: 영문 버전 추가
5. **CMS 연동**: 콘텐츠 관리 시스템 통합


---

---

## Rebranding & Overhaul (2025-12-05)

### Session Summary
This session successfully transformed the website into a high-end **AI Media Art & Video Content Agency** platform. The design was pivoted to a sophisticated **Monochrome (Black & White)** theme, and the content was completely rewritten to reflect a visionary, avant-garde identity.

### Work Walkthrough

#### 1. Design Overhaul (Monochrome Theme)
-   **Color Palette**: Switched to a strict Black & White theme (`#000000` background, `#ffffff` text) for a "Gallery" aesthetic.
-   **Visuals**: Replaced colorful gradients with subtle dark radial gradients and noise texture.
-   **Typography**: Enhanced readability with high-contrast white text and minimalist fonts.
-   **Branding**: Standardized name to **ADX Worklab**.

#### 2. Content & Interaction Upgrade
-   **Hero Interaction**: Implemented a **"Neural Network" simulation** using HTML5 Canvas. Particles connect dynamically and interact with mouse movement.
-   **Video Gallery**: Added a global **Video Modal**. Project cards now feature a "Play" button and open a video player (YouTube/MP4) on click.
-   **Technology Section**: Added a new section detailing the tech stack: Generative AI, Real-time 3D, WebGL, Motion.

#### 3. Content Overhaul (Visionary Identity)
-   **Copywriting**: Rewrote Hero and About sections with a high-end, philosophical tone (e.g., "Redefining Reality with Neural Imagination").
-   **Portfolio**: Replaced generic placeholders with 3 premier case studies:
    -   *LUMINOUS DATA* (Media Facade)
    -   *SYNAPTIC FLOW* (Interactive Installation)
    -   *FUTURE SCAPE* (AI Brand Film)
-   **Services**: Redefined specialized services: "Spatial Experience", "Neural Cinema", "R&D Lab".

### Progress Status
-   [x] **Rebranding**: "AI Media Art Agency" identity established.
-   [x] **Design**: Monochrome theme applied and verified.
-   [x] **Features**: Interactive Hero and Video Modal implemented.
-   [x] **Content**: All copy and portfolio items updated to high-end tone.

---

© 2025 ADX Worklab. All rights reserved. 