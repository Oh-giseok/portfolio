// 프로젝트 화면 캡처. 첫 장은 메인 Projects 타일과 상세 맨 위에, 나머지는 상세의 추가 화면에 쓴다.
// 2026-12-23에 배포 사이트(포트폴리오는 로컬 개발 서버)를 1262×704로 캡처했다.
// 포트폴리오 캡처 3장은 화면을 바꾼 뒤 2026-12-29에 다시 찍었고, 메인은 직함을 바꾼 뒤 2026-12-31에 한 번 더 찍었다. 메인은 타일이 다 보이도록 1800×1004로 찍어 줄였다.
// Eatlog 고객 홈·매장 CRM, Story 메인은 로그인한 화면을 본인이 캡처해 준 것을 16:9로 맞췄고, Story 스토리 줄의 얼굴 사진과 피드 게시물을 올린 다른 사용자의 아이디·프로필 사진은 흐리게 처리했다.
// 퍼블리싱 실무는 패션플러스 기획전(fashionplus.co.kr/exhibition/23037)을 본인이 전체 캡처해 준 것에서 세 구간을 16:9로 잘랐다(2026-12-24).
// 패션플러스 메인(fashionplus.co.kr)은 1600×893 화면을 1262×704로 줄여 세 구간 캡처했다(2026-12-31). 화면이 좁으면 오른쪽이 잘리는 사이트라 넓게 찍었다.
// 모다아울렛은 메인(modaoutlet.com)을 1262×704로 세 구간 캡처했다(2026-12-31). 두 사이트 모두 첫 화면의 광고 팝업은 닫고 찍었다.
// 두 사이트 전체 UI를 맡았으므로 메인을 앞에 두고, 기획전은 그중 하나로 뒤에 둔다.
import publishingFpCategory from '../assets/projects/publishing-fp-category.jpg'
import publishingFpDeal from '../assets/projects/publishing-fp-deal.jpg'
import publishingFpMain from '../assets/projects/publishing-fp-main.jpg'
import publishingModaBrands from '../assets/projects/publishing-moda-brands.jpg'
import publishingModaMain from '../assets/projects/publishing-moda-main.jpg'
import publishingModaProducts from '../assets/projects/publishing-moda-products.jpg'
import eatliciousRecipeDetail from '../assets/projects/eatlicious-recipe-detail.jpg'
import eatliciousRecipes from '../assets/projects/eatlicious-recipes.jpg'
import eatliciousScreen from '../assets/projects/eatlicious-screen.jpg'
import eatlogCrm from '../assets/projects/eatlog-crm.jpg'
import eatlogHome from '../assets/projects/eatlog-home.jpg'
import eatlogScreen from '../assets/projects/eatlog-screen.jpg'
import gemCountry from '../assets/projects/gem-country.jpg'
import gemModels from '../assets/projects/gem-models.jpg'
import gemScenario from '../assets/projects/gem-scenario.jpg'
import gemScreen from '../assets/projects/gem-screen.jpg'
import portfolioAbout from '../assets/projects/portfolio-about.jpg'
import portfolioScreen from '../assets/projects/portfolio-screen.jpg'
import portfolioSkills from '../assets/projects/portfolio-skills.jpg'
import publishingBrands from '../assets/projects/publishing-brands.jpg'
import publishingCoupon from '../assets/projects/publishing-coupon.jpg'
import publishingLike from '../assets/projects/publishing-like.jpg'
import storyFeed from '../assets/projects/story-feed.jpg'
import storyScreen from '../assets/projects/story-screen.jpg'

/**
 * preview: false면 Projects 목록의 마우스 오버 미리보기에서는 빼고 상세에만 보여 준다.
 * zoom: 가운데에 좁은 모바일 화면만 있는 캡처를 목록 미리보기에서 위 가운데 기준으로 확대하는 배율.
 * site: 미리보기 주소창에 띄울 주소. 없으면 프로젝트의 첫 사이트 링크 주소를 쓴다(사이트 두 곳을 함께 소개하는 퍼블리싱 실무용).
 */
export type ProjectScreen = {
  src: string
  width: number
  height: number
  alt: string
  caption: string
  preview?: false
  zoom?: number
  site?: string
}

const SIZE = { width: 1262, height: 704 }

/** key는 projects.json의 slug */
export const projectScreens: Record<string, ProjectScreen[]> = {
  eatlog: [
    {
      src: eatlogHome,
      ...SIZE,
      alt: 'Eatlog 고객 홈 화면. 상단에 eatlog 로고와 음식점·메뉴 검색창, 지역(수원) 선택, "단골 매장 소식 놓치지 마세요" 배너, 다가오는 일정에 MBC 웨이팅 1번 카드가 있다.',
      caption: '고객 홈 (로그인 후)',
      zoom: 1.3,
    },
    {
      src: eatlogCrm,
      ...SIZE,
      alt: 'Eatlog 매장 CRM 대시보드. 왼쪽 메뉴(대시보드, 예약·좌석, 웨이팅, 고객 CRM, 이벤트·쿠폰, 불편 접수, 리뷰, 분석 리포트, 매장 설정, 직원 관리)와 테이블 현황, 웨이팅 현황, 오늘 방문, 오늘 예약 현황, 매출·방문 추이 카드가 있다.',
      caption: '매장 CRM 대시보드 · 화면은 팀원 담당(초기 레이아웃 참여), 오른쪽 아래 매장 AI 에이전트는 시세 판정·보고서 저장 버그(#4·#6·#7) 수정',
    },
    {
      src: eatlogScreen,
      ...SIZE,
      alt: 'Eatlog 배포 사이트 첫 화면. eatlog 로고, "당신의 다음 맛집은?" 제목, 카카오·네이버·구글 간편 로그인 버튼이 카드 안에 놓여 있다.',
      caption: '첫 화면 (간편 로그인)',
      preview: false,
    },
  ],
  story: [
    {
      src: storyFeed,
      ...SIZE,
      alt: 'Story 메인 피드 화면. 검색창, 스토리 줄(얼굴 사진은 흐리게 처리), 크리스마스 트리가 있는 식당 사진 게시물이 있다.',
      caption: '메인 피드 (로그인 후, 스토리 얼굴 사진은 흐리게 처리)',
      zoom: 1.3,
    },
    {
      src: storyScreen,
      ...SIZE,
      alt: 'Story 배포 사이트 첫 화면. 5story 로고 아래에 아이디·비밀번호 입력칸과 로그인 버튼이 있다.',
      caption: '첫 화면 (로그인)',
      preview: false,
    },
  ],
  gem: [
    {
      src: gemScreen,
      ...SIZE,
      alt: 'GEM 배포 사이트 메인 화면. 왼쪽 메뉴(메인, 국가별 분석, 품목별 수요, 생산 시나리오, 모델 비교)와 "GEM | 글로벌 수출 관리" 제목, 국가별 분석·품목별 수요·생산 시나리오 세 카드가 있다.',
      caption: '메인',
    },
    {
      src: gemCountry,
      ...SIZE,
      alt: 'GEM 국가별 분석 화면. 국가·품목·연도·분기 선택 칸 아래에 2024년 1분기 국가별 실제 수출액 막대그래프(중국, 미국, 일본 순)와 중국의 과거 수출 실적 그래프가 있다.',
      caption: '국가별 분석',
    },
    {
      src: gemScenario,
      ...SIZE,
      alt: 'GEM 생산 시나리오 화면. 국가·품목·목표 비중·기업 단가·시작 재고·안전재고율과 분기별 입고량·생산능력 입력칸, 시나리오 계산 버튼이 있다.',
      caption: '생산 시나리오',
    },
    {
      src: gemModels,
      ...SIZE,
      alt: 'GEM 모델 비교 화면. 세부지표(검증 WAPE)와 정렬을 고르는 칸 아래에 XGBoost, Extra Trees, Random Forest 설정별 검증 WAPE 막대그래프가 있다.',
      caption: '모델 비교',
    },
  ],
  eatlicious: [
    {
      src: eatliciousScreen,
      ...SIZE,
      alt: 'Eatlicious 배포 사이트 메인 화면. "냉장고를 열면 오늘의 메뉴가 보여요" 제목과 냉장고 사진으로 재료를 기록하는 버튼, 선반 네 칸에 식재료가 놓인 그림, 아래에 내 냉장고·먼저 먹기·추천 메뉴 개수가 있다.',
      caption: '메인',
    },
    {
      src: eatliciousRecipes,
      ...SIZE,
      alt: 'Eatlicious 레시피 찾기 화면. 내 냉장고 재료를 활용한 추천 아래에 채소 달걀말이(18분), 두부 달걀국(20분) 카드와 보유 재료 표시가 있다.',
      caption: '레시피 찾기',
    },
    {
      src: eatliciousRecipeDetail,
      ...SIZE,
      alt: 'Eatlicious 레시피 상세 창. 채소 달걀말이의 필요한 재료(달걀·당근·대파 보유 중, 소금 기본 양념)와 만드는 순서 네 단계가 있다.',
      caption: '레시피 상세',
    },
  ],
  'portfolio-site': [
    {
      src: portfolioScreen,
      ...SIZE,
      alt: '포트폴리오 메인 화면. 하늘색 배경 위에 "7년 동안 화면을 만들어 온 프론트엔드 개발자" 소개 타일과 Frontend-focused Full-stack Developer 표기, 퍼블리싱·Vue.js·React·TypeScript·FastAPI·AI 순서의 About 타일, 기술 이름이 흐르는 Skills 타일, 프로젝트 이름 목록과 화면 미리보기가 있는 Projects 타일이 2행으로 놓여 있다.',
      caption: '메인 화면',
    },
    {
      src: portfolioAbout,
      ...SIZE,
      alt: '포트폴리오 About 화면. 파란 배경에 "퍼블리싱으로 시작해, 화면 뒤까지 다루는 개발자" 제목과 소개 문장, 7년·3곳·+15%·30% 네 개 성과 카드, 걸어온 길 타임라인의 첫 항목(웹퍼블리셔 양성 과정)이 있다.',
      caption: 'About',
    },
    {
      src: portfolioSkills,
      ...SIZE,
      alt: '포트폴리오 Skills 화면. 소개 문장과 분야 필터 버튼(전체 60, 실무, 웹 분석, 프론트엔드, 백엔드, 배포 등) 아래에 HTML, CSS, Sass, JavaScript, jQuery, Vue.js, React 같은 기술 이름이 큰 글자로 이어져 있다.',
      caption: 'Skills',
    },
  ],
  publishing: [
    {
      src: publishingFpMain,
      ...SIZE,
      alt: '패션플러스 메인 화면. 맨 위 패밀리 세일 페스타 띠 배너, FASHION PLUS 로고와 검색창, 로그인·마이쇼핑·좋아요·장바구니 아이콘, 패밀리세일·베스트 랭킹·디자이너스·LIVE 등 메뉴 아래에 겨울 패딩을 입은 두 모델의 메인 배너가 있다.',
      caption: '패션플러스 메인',
      site: 'fashionplus.co.kr',
    },
    {
      src: publishingFpCategory,
      ...SIZE,
      alt: '패션플러스 메인의 카테고리 구간. 여성·남성·캐주얼·아웃도어·골프·스포츠 등 카테고리와 모다아울렛·트렌드관·뷰티관 같은 전문관이 동그란 아이콘으로 두 줄 놓여 있고, 아래에 스페셜 베네핏 제목과 배너가 있다.',
      caption: '패션플러스 카테고리·전문관',
      site: 'fashionplus.co.kr',
    },
    {
      src: publishingFpDeal,
      ...SIZE,
      alt: '패션플러스 메인의 오늘의딜 구간. 검은 배경에 "오늘의딜 한 눈에 보기" 제목과 더보기 링크, 브랜드·상품명·할인율·가격·구매 수가 적힌 상품 카드 네 개가 있다.',
      caption: '패션플러스 오늘의딜',
      site: 'fashionplus.co.kr',
    },
    {
      src: publishingCoupon,
      ...SIZE,
      alt: '패션플러스 패밀리세일 기획전의 쿠폰 혜택 구간. HAGO × FASHION PLUS 소개 띠 아래에 "패밀리세일 쿠폰 혜택" 제목과 30% 쿠폰, 중복 1천원 쿠폰 두 장이 있다.',
      caption: '패션플러스 기획전 · 쿠폰 혜택',
    },
    {
      src: publishingLike,
      ...SIZE,
      alt: '같은 기획전의 검은 배경 구간. "새로운 단골 맺고 쿠폰 받기" 제목, 나의 좋아요 브랜드 수와 좋아요 쿠폰 받기 버튼, 하트를 누를 수 있는 브랜드 목록이 있다.',
      caption: '패션플러스 기획전 · 브랜드 좋아요 쿠폰',
    },
    {
      src: publishingBrands,
      ...SIZE,
      alt: '같은 기획전의 브랜드 소개 구간. "family sale" 글씨와 "패밀리 브랜드를 소개합니다" 제목 아래에 마뗑킴·메종마레·트리밍버드 대표 이미지와 상품 목록이 있다.',
      caption: '패션플러스 기획전 · 패밀리 브랜드 소개',
    },
    {
      src: publishingModaMain,
      ...SIZE,
      alt: '모다아울렛 메인 화면. 모다아울렛 로고와 검색창, 로그인·마이페이지·장바구니·고객센터·지점안내 메뉴, 카테고리·베스트·특가존·이달의여성전·스포츠/레저·VIP 혜택·이벤트 메뉴 아래에 브랜드 기획전 배너 세 장이 나란히 있다.',
      caption: '모다아울렛 메인',
      site: 'modaoutlet.com',
    },
    {
      src: publishingModaBrands,
      ...SIZE,
      alt: '모다아울렛 메인의 브랜드 구간. 듀엘·에고이스트·JJ지고트 등 브랜드 스무 곳이 동그란 사진과 이름으로 두 줄 놓여 있고, 아래에 WOMEN·MEN·Outdoor·GOLF·SHOES VIP-SHOP 버튼과 MD 추천 기획전 제목이 있다.',
      caption: '모다아울렛 브랜드·VIP-SHOP',
      site: 'modaoutlet.com',
    },
    {
      src: publishingModaProducts,
      ...SIZE,
      alt: '모다아울렛 메인의 MD 추천 상품 구간. 상품 다섯 개가 사진, 브랜드, 상품명, 할인율과 가격, 무료배송·쿠폰 표시와 함께 한 줄로 놓여 있고 아래에 1/3 넘김 버튼이 있다.',
      caption: '모다아울렛 MD 추천 상품',
      site: 'modaoutlet.com',
    },
  ],
}
