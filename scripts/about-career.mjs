// Public display copy only. One row per engagement, even when it covered several roles.
// Columns: stable ID, host or project, subject, role and confirmed dates, additional filters.
export const careerSections = [
  {
    id: 'corp', label: '기업', records: [
      ['lecture-samsung-mulsan', '삼성물산', 'AI 에이전트 응용과정', '주강사 · 2026.08.10–2026.10.20 회차별 참여', 'training ax'],
      ['lecture-lg-ax-camp', 'LG', '그룹 임원진 AX CAMP', '보조강사 · 2026.03.01, 03.06', 'training ax'],
      ['lecture-bobsnu-ai-workshop', '밥스누(BOBSNU)', 'AI 업무 실습 — R&D·재무회계·고객상담·영업', '강사 · 2026.11.27', 'training ax'],
      ['lecture-ecobit-ai-practical', '에코비트', 'AI 활용 실무 교육', '강사 · 2025.12.02', 'training ax'],
      ['lecture-samsung-smartbizexpo-2025', '삼성전자 · 중소벤처기업부', '스마트비즈엑스포 · AI와 비즈니스 전환', '강연 · 2025.10.22–24', 'training ax'],
      ['lecture-sk-innovation-genai-camp-2', 'SK이노베이션', '생성 AI 개발캠프 2기', '코치', 'training ax'],
      ['lecture-skt-genai-camp', 'SK텔레콤', '생성 AI CAMP', '코치', 'training ax'],
      ['lecture-hyundai-autoever-chatgpt-python', '현대오토에버', 'ChatGPT를 이용한 Python 교육', '강사', 'training ax'],
      ['lecture-fertiline-corporate-training', '퍼틸레인', '기업 교육', '강사', 'training'],
      ['lecture-skt-adot-judge', 'SK텔레콤', 'A.dot 얼리어닷터', '심사위원'],
      ['consulting-expertbrand-association', '엑스퍼트브랜딩협회', '검색 증강 생성(RAG) 시스템 구축과 AX·브랜드 컨설팅', '컨설턴트 · 2026.04', 'ax']
    ]
  },
  {
    id: 'education', label: '학교·교육기관', records: [
      ['university-grow-marketing', '조선대학교', '창업역량 강화 프로그램 GROW · AI로 만드는 마케팅 콘텐츠', '강사 · 2026.12.08', 'training content'],
      ['edu-kocca-nca3-facilitator', '한국콘텐츠진흥원 NCA 3기', '이머시브 공간 실습과 프로젝트 수업, AI 콘텐츠 제작 멘토링', '담임 퍼실리테이터 · 출강 2025.09–2026.11 · 93일 548시간', 'training content'],
      ['edu-kocca-nca2-art-tech', '한국콘텐츠진흥원 NCA 2기', '이머시브 공간 심화 실습과 프로젝트 수업, 전공 특강', '강사 · 출강 2025.01–08 · 37일 216시간', 'training content'],
      ['edu-hanyang-women-ai-agent', '한양여자대학교', 'AI 에이전트 활용 — 대화에서 실행으로', '온라인 강의 6차시 · 2026.10', 'training ax'],
      ['edu-hanyang-women-ai-shortform', '한양여자대학교', 'AI 숏폼 제작 비교과 프로그램', '강사 · 2026.05', 'training content'],
      ['edu-hanyang-women-genai', '한양여자대학교', '생성형 AI 도입과 교과 설계', '컨설턴트 · 특강 강사', 'training ax'],
      ['edu-hanyang-women-ai-design', '한양여자대학교', 'AI 디자인 특강', '강사', 'training content'],
      ['edu-jeonghwa-student-ai-design-online', '정화예술대학교', 'AI를 이용한 디자인', '온라인 강사 · 2025.04', 'training content'],
      ['edu-jeonghwa-faculty-workshop', '정화예술대학교', '교수 포럼 생성형 AI 워크숍', '강사', 'training'],
      ['edu-daejeon-univ-ai-pr', '대전대·서울대·연세대 등 5개 대학', 'AI 마케팅 콘텐츠 특강', '강사', 'training content'],
      ['edu-sbs-ant-media-art', 'SBS A&T', '기술융합 미디어아트 과정', 'AI·Python 강사 · 2024.12', 'training content']
    ]
  },
  {
    id: 'institution', label: '공공기관·문화기관', records: [
      ['edu-sorijeum-media-art-2026', '서울시립청소년음악센터 소리지음', '〈문화예술로〉 청소년 미디어아트 교육과 《소리를 보다》 전시', '강사 · 전시 디렉터 · 2026.08–10', 'training content'],
      ['role-incheon-citizen-professor', '인천광역시', '계양평생학습관 시민교수 특강', '인천 시민교수 · 2026.09.11', 'training'],
      ['public-gwangju-ai-special-committee-advisor', '광주광역시의회', '인공지능 실증도시 특별위원회 정책자문단', '정책자문위원 · 2025.12–2026.05'],
      ['public-hoengseong-chatgpt', '횡성군청', '전 직원 대상 ChatGPT 활용 교육', '강사 · 2025.10–11', 'training ax'],
      ['public-ministry-environment-sns-advisor', '환경부', 'SNS 운영 자문', '자문위원', 'content'],
      ['public-gangwon-ai-avengers', '강원도청', 'AI 어벤저스 발대식 특강', '강사 · 2025.05.27', 'training'],
      ['public-komir-ai-special-lecture', '한국광해광업공단', '원주시 공공기관 감사 회의 AI 활용 특강', '강사 · 2025.05.12', 'training ax'],
      ['public-supreme-prosecutors-chatgpt-python', '대검찰청', 'ChatGPT를 이용한 Python 교육', '강사', 'training ax'],
      ['public-incheon-customs-chatgpt-python', '인천세관', 'ChatGPT를 이용한 Python 교육', '강사', 'training ax'],
      ['public-gyeonggi-hrd-ai-avengers', '경기도인재개발원', 'AI 어벤저스 캠프 1·2기', '강사', 'training'],
      ['public-gyeonggi-agritech-chatbot', '경기도농업기술원', '나만의 업무비서 챗봇 만들기', '강사', 'training ax'],
      ['public-korea-post-sns-ai', '우정사업본부', 'SNS 콘텐츠 제작을 위한 AI 활용 교육', '강사', 'training content'],
      ['culture-bifan-univ', '부천국제판타스틱영화제 BIFAN', '환상영화학교 UNIV 과정', '강사 · 멘토', 'training content'],
      ['culture-gwangju-icca-ai-immersive', '광주정보문화산업진흥원', 'AI와 실감 콘텐츠', '강사', 'training content'],
      ['culture-gwangju-film-ai-video', '광주영상진흥원', 'AI 영상 콘텐츠 제작', '강사', 'training content'],
      ['culture-guro-ai-arts', '구로문화재단', 'AI로 만나는 문화예술', '강사', 'training content']
    ]
  },
  {
    id: 'community', label: '특강·커뮤니티', records: [
      ['parent-learning-map', '학부모 재능기부 특강', '우리 아이 공부지도 · AI와 함께 준비하는 새 학년', '강사 · 2026.12.22', 'training'],
      ['sports-founder-workshop', '대전 스포츠 창업자 워크숍', '고객 문의를 분류하고 답변을 작성하는 AI 에이전트 만들기', '강사 · 2026.12.05', 'training ax'],
      ['role-career-transfer-conference-speaker', '커리어전환 컨퍼런스', '꿈도 환승이 되나요', '연사 · 2026.06.20', 'training'],
      ['role-human-intelligence-conference-speaker', 'AI 시대의 인간지능 컨퍼런스', 'AI 시대의 인간지능', '연사 · 2026.01.24', 'training'],
      ['community-google-snu-parent-ai', 'Google.org AI Opportunity Fund · 서울대 AI연구소 · 서울시교육청', '학부모 AI 교육', '강사 · 2025.10–11', 'training'],
      ['community-google-career-jump', 'Google.org AI Opportunity Fund', '커리어 점프 · 취업 준비생을 위한 AI 교육', '강사', 'training'],
      ['role-google-ai-opportunity-fund-apac', 'Google.org AI Opportunity Fund', 'Asia-Pacific', '트레이너'],
      ['community-gpters-bootcamp-study-10-23', '지피터스', 'AI 부트캠프와 스터디 10–23기', '파트너 · 스터디장 · 운영진', 'training'],
      ['edu-eventnet-rfp-draft', '이벤트넷', '제안요청서 분석부터 제안서 초안 작성까지', '강사', 'training ax'],
      ['community-likelion-ai-designer', '멋쟁이사자처럼', 'AI 디자이너 과정', '강사', 'training content'],
      ['community-crowdworks-ai-designer', '크라우드웍스', 'AI 디자이너 과정', '강사', 'training content'],
      ['community-aity-ecommerce-intro', 'AITY', '이커머스 입문 과정', '강사', 'training'],
      ['community-aity-genai-expert', 'AITY', '생성형 AI 전문가 과정', '강사', 'training']
    ]
  },
  {
    id: 'content', label: '전시·콘텐츠', records: [
      ['exhibition-seoulcon-2026', 'SEOULCON 2026 (AICon at DDP)', '〈만석〉, 〈그늘의 해상도〉, 〈길의 버릇〉', '작가 · 2026.12.31'],
      ['project-acc-xmusic-festival-2026', '국립아시아문화전당', 'ACC XMusic Festival 2026 공식 영상과 옥외 미디어월 광고', '기획·제작 · 2026.09'],
      ['exhibition-p61-berlin', 'P61 Gallery · 베를린', '오픈콜 참여작 〈손의 잔향〉과 〈혼돈의 호흡〉', '작가 · 2026.04 개막'],
      ['project-sangsang-yurang', '스페이스458 · 서울', '그룹전 《깔,깔,깔》 출품작 〈상상유랑〉', '작가 · 2025.08.27–09.02'],
      ['project-b39-space-operation', '부천아트벙커B39', '공간 운영과 전시·공연 프로그램 기획', '노리단 2019–2020 · 부천문화재단 2021–2022'],
      ['career-prectxe-2019-2020', 'PRECTXE', '부천아트벙커B39 미디어아트 쇼케이스', '기획·총괄 제작 · 2019–2020'],
      ['career-jandari-festa-2012-2018', '잔다리페스타', '글로벌 쇼케이스 기획과 운영', '기획실장 · 디렉터 · 2012.10–2018.10'],
      ['project-louis-vuitton-bts-2021fw', 'Louis Vuitton × BTS', '2021 F/W 컬렉션 온라인 패션쇼', '공간·로케이션 운영'],
      ['project-kill-boksoon-location', 'Netflix', '영화 〈길복순〉', '공간·로케이션 운영'],
      ['project-ai-media-art-experience', '체험형 콘텐츠', 'AI와 미디어아트를 결합한 관객 참여 프로그램', '기획·제작'],
      ['culture-gimpo-pyeongtaek-video-production', '김포시 · 평택시', '지역 영상 제작 프로젝트', '제작 참여'],
      ['project-healthcare-brand-ces-brand-film', '헬스케어 브랜드', 'CES 브랜드 필름', '제작']
    ]
  },
  {
    id: 'ax', label: 'AX·개발', records: [
      ['career-dexa-founder-director-current', 'DEXA', '미디어아트 제작, AI 교육과 업무 자동화', 'Founder & Director · 2025.01–현재', 'content'],
      ['project-anamorphic-sim', 'Anamorphic Sim', '아나모픽 미디어아트 시뮬레이터', '기획·개발 · 2026', 'content'],
      ['project-ringsplat-360-gaussian-splat', 'Ringsplat', '360도 공간을 다루는 가우시안 스플래팅 도구', '기획·개발 · 2026', 'content'],
      ['project-curved-projection-tool', '곡면 프로젝션 도구', '곡면에 맞춰 영상을 투사하는 도구', '기획·개발 · 2026', 'content'],
      ['project-akm-agent-knowledge-management', 'AKM', 'AI 에이전트를 위한 지식 관리 시스템', '기획·설계·개발 · 2026'],
      ['project-osmu-ai-news-content-automation', 'AI 뉴스 콘텐츠 제작', '기사 하나를 여러 형식의 콘텐츠로 만드는 자동화 실습', '강의 기획·교안 제작 · 2026.06–07', 'content'],
      ['career-dinomad-dx-lab-2022-2024', '디노마드', 'AI 공간디자인실과 기업부설 DX연구소', '실장 · 수석연구원 · 2022.10–2024.10'],
      ['project-rfp-proposal-ai-solution', '제안서 작성 도구', '제안요청서를 분석해 제안서 초안을 만드는 AI 도구', '기획·개발'],
      ['project-press-release-aar-automation', '문서 자동화', '보도자료와 행사 결과 보고서 작성 자동화', '기획·개발'],
      ['project-cv-crowd-monitoring', '컴퓨터 비전', '군중 모니터링 시스템', '기획·개발'],
      ['project-ai-experience-programs', 'AI 체험 프로그램', '참가자가 직접 AI를 사용하는 현장 프로그램', '기획·운영']
    ]
  }
];
