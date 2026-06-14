import { useEffect, useMemo, useRef, useState } from "react";
import CardSwiper from "./components/CardSwiper";

const COMPANY_LOCATION = {
  name: "회사 기준 위치",
  address: "서울 중구 칠패로 37",
  lat: 37.5594218,
  lng: 126.9735536
};

const LOCATION_PRESETS = [
  COMPANY_LOCATION,
  { name: "서울역", address: "서울역", lat: 37.554722, lng: 126.970833 },
  { name: "시청역", address: "시청역", lat: 37.565704, lng: 126.976862 }
];

const TAGS = ["한식", "중식", "일식", "양식", "국밥", "냉면", "분식", "카페", "회식", "혼밥", "빠른식사", "가성비"];
const BATCH_SIZE = 5;
const MAX_BATCHES = 5;
const RATING_STEPS = [4, 3.5, 3];
const PRICE_MIN = 7000;
const PRICE_MAX = 45000;
const PRICE_PRESETS = [
  { label: "전체", value: [PRICE_MIN, PRICE_MAX] },
  { label: "1만원 이하", value: [PRICE_MIN, 10000] },
  { label: "2만원 이하", value: [9000, 20000] },
  { label: "여유 있게", value: [15000, PRICE_MAX] }
];
const CANDIDATE_SEED = 17;

const RESTAURANTS = [
  {
    menu: "해담채정식",
    place: "해담채 시청점",
    price: 25000,
    lat: 37.5594218,
    lng: 126.9735536,
    rating: null,
    ratingSource: "TripInfo 인기점수 3,991점",
    hiddenGem: true,
    hiddenReason: "리뷰에서 '역대급 맛집', 프라이빗 룸, 모임 추천 언급",
    tags: ["한식", "회식"],
    tone: "clear",
    image: "https://haedamche.com/wp-content/uploads/2025/05/해담채스페셜-보정-1024x683.jpg",
    imageSource: "해담채 공식 이미지",
    sourceUrl: "https://haedamche.com/",
    map: "https://map.naver.com/p/search/%ED%95%B4%EB%8B%B4%EC%B1%84%20%EC%8B%9C%EC%B2%AD%EC%A0%90",
    reasonBase: "칠패로 37 건물 안 후보라 이동 부담이 거의 없어요."
  },
  {
    menu: "프렌치 런치",
    place: "콘피에르",
    price: 38000,
    lat: 37.5594218,
    lng: 126.9758154,
    rating: 4.7,
    ratingSource: "TripAdvisor 4.7",
    tags: ["양식", "회식"],
    tone: "clear",
    image: "https://cdn.imweb.me/thumbnail/20251017/09e4f6bc4d8a7.jpg",
    imageSource: "콘피에르 공식 웹사이트",
    sourceUrl: "https://www.confier.kr/",
    map: "https://map.naver.com/p/search/%EC%BD%98%ED%94%BC%EC%97%90%EB%A5%B4",
    reasonBase: "TripAdvisor 기준 서울로7017 근처 0.2km, 평점 4.7 후보예요."
  },
  {
    menu: "폭탄피자와 파스타",
    place: "더플레이스",
    price: 18000,
    lat: 37.5594218,
    lng: 126.9746845,
    rating: 4.1,
    ratingSource: "TripAdvisor 4.1",
    tags: ["양식", "빠른식사"],
    tone: "warm",
    image: "https://www.menupan.com/restaurant/restimg/009/zzmenuimg/r10738923_z.jpg",
    imageSource: "메뉴판 이미지",
    sourceUrl: "https://www.menupan.com/restaurant/onepage.asp?acode=R107389",
    map: "https://map.naver.com/p/search/%EB%8D%94%ED%94%8C%EB%A0%88%EC%9D%B4%EC%8A%A4%20%EC%84%9C%EC%9A%B8%EC%97%AD",
    reasonBase: "평점 4점 이상이고 매우 가까운 이탈리안 후보예요."
  },
  {
    menu: "평양냉면",
    place: "서령",
    price: 16000,
    lat: 37.5594218,
    lng: 126.9769463,
    rating: 5.0,
    ratingSource: "TripAdvisor 5.0",
    tags: ["냉면", "한식", "혼밥"],
    tone: "stone",
    image: "https://img.siksinhot.com/place/1714611484779257.jpg?w=536&h=255&c=Y",
    imageSource: "식신 이미지",
    sourceUrl: "https://www.siksinhot.com/P/1173875",
    map: "https://map.naver.com/p/search/%EC%84%9C%EB%A0%B9%20%EB%82%A8%EB%8C%80%EB%AC%B8",
    reasonBase: "평점 5.0에 냉면·불고기 맛집으로 언급된 후보예요."
  },
  {
    menu: "손만두",
    place: "가메골 손만두",
    price: 9000,
    lat: 37.5594218,
    lng: 126.9780772,
    rating: 4.2,
    ratingSource: "TripAdvisor 4.2 / 식신 4.2",
    tags: ["분식", "중식", "빠른식사", "가성비"],
    tone: "gold",
    image: "https://img.siksinhot.com/place/1567668942576266.jpg?w=536&h=255&c=Y",
    imageSource: "식신 이미지",
    sourceUrl: "https://www.siksinhot.com/toplists/best/051513_Seoul",
    map: "https://map.naver.com/p/search/%EA%B0%80%EB%A9%94%EA%B3%A8%EC%86%90%EB%A7%8C%EB%91%90",
    reasonBase: "평점 4점 이상이고 남대문 손만두 대표 후보예요."
  },
  {
    menu: "갈치조림",
    place: "희락갈치",
    price: 12000,
    lat: 37.5594218,
    lng: 126.977625,
    rating: 3.9,
    ratingSource: "식신 3.9",
    hiddenGem: true,
    hiddenReason: "남대문 갈치조림 골목의 오래된 가게, 줄 서는 집 언급",
    tags: ["한식", "가성비"],
    tone: "red",
    image: "https://img.siksinhot.com/place/1464866258419034.png?w=536&h=255&c=Y",
    imageSource: "식신 이미지",
    sourceUrl: "https://www.siksinhot.com/toplists/best/051513_Seoul",
    map: "https://map.naver.com/p/search/%ED%9D%AC%EB%9D%BD%EA%B0%88%EC%B9%98",
    reasonBase: "평점은 4 미만이지만 노포·줄서는 집 근거가 있어 별도 표시했어요."
  },
  {
    menu: "회 정식",
    place: "막내회집",
    price: 30000,
    lat: 37.5594218,
    lng: 126.9777381,
    rating: 4.2,
    ratingSource: "식신 4.2",
    tags: ["일식", "회식"],
    tone: "clear",
    image: "https://img.siksinhot.com/place/1454306318604451.JPG?w=536&h=255&c=Y",
    imageSource: "식신 이미지",
    sourceUrl: "https://www.siksinhot.com/toplists/best/051513_Seoul",
    map: "https://map.naver.com/p/search/%EB%A7%89%EB%82%B4%ED%9A%8C%EC%A7%91",
    reasonBase: "식신 평점 4.2, 남대문시장 회 후보예요."
  },
  {
    menu: "평양냉면과 빈대떡",
    place: "부원면옥",
    price: 13000,
    lat: 37.5594218,
    lng: 126.9786427,
    rating: 4.1,
    ratingSource: "식신 4.1",
    tags: ["냉면", "한식", "혼밥"],
    tone: "stone",
    image: "https://img.siksinhot.com/place/1603159093232135.jpg?w=536&h=255&c=Y",
    imageSource: "식신 이미지",
    sourceUrl: "https://www.siksinhot.com/toplists/best/051513_Seoul",
    map: "https://map.naver.com/p/search/%EB%B6%80%EC%9B%90%EB%A9%B4%EC%98%A5",
    reasonBase: "식신 평점 4.1, 40년 넘게 이어온 냉면집 후보예요."
  },
  {
    menu: "족발 정식",
    place: "만족오향족발 시청점",
    price: 18000,
    lat: 37.5594218,
    lng: 126.9826015,
    rating: 4.3,
    ratingSource: "TripAdvisor 4.3",
    tags: ["한식", "회식"],
    tone: "warm",
    image: "https://cdn.imweb.me/upload/S20220406cc4c561193376/bd3419c652324.jpg",
    imageSource: "만족오향족발 공식 이미지",
    sourceUrl: "https://www.manjok.net/",
    map: "https://map.naver.com/p/search/%EB%A7%8C%EC%A1%B1%EC%98%A4%ED%96%A5%EC%A1%B1%EB%B0%9C%20%EC%8B%9C%EC%B2%AD%EC%A0%90",
    reasonBase: "평점 4.3이고 1km 안쪽에서 든든하게 먹기 좋아요."
  },
  {
    menu: "한정식",
    place: "한가람",
    price: 22000,
    lat: 37.5594218,
    lng: 126.9837324,
    rating: 4.7,
    ratingSource: "TripAdvisor 4.7",
    tags: ["한식", "회식"],
    tone: "green",
    image: "https://cdn-optimized.imweb.me/upload/S2019123183bace6ff3652/925f316073df3.jpg?w=800",
    imageSource: "한가람 공식 이미지",
    sourceUrl: "https://www.hangaramfood.co.kr/",
    map: "https://map.naver.com/p/search/%ED%95%9C%EA%B0%80%EB%9E%8C%20%EC%8B%9C%EC%B2%AD",
    reasonBase: "TripAdvisor 4.7, 한정식·약선 후보예요."
  },
  {
    menu: "닭곰탕",
    place: "닭진미강원집",
    price: 10000,
    lat: 37.5594218,
    lng: 126.9784165,
    rating: 3.8,
    ratingSource: "식신 3.8",
    hiddenGem: true,
    hiddenReason: "60여 년 전통, 닭곰탕 인기 메뉴로 소개",
    tags: ["국밥", "한식", "혼밥", "빠른식사"],
    tone: "gold",
    image: "https://img.siksinhot.com/place/1530173173106004.JPG?w=536&h=255&c=Y",
    imageSource: "식신 이미지",
    sourceUrl: "https://www.siksinhot.com/toplists/best/051513_Seoul",
    map: "https://map.naver.com/p/search/%EB%8B%AD%EC%A7%84%EB%AF%B8%EA%B0%95%EC%9B%90%EC%A7%91",
    reasonBase: "평점은 4 미만이지만 오래된 현지형 닭곰탕 후보라 표시했어요."
  },
  {
    menu: "돼지국밥",
    place: "돈수백",
    price: 11000,
    lat: 37.5594218,
    lng: 126.9961679,
    rating: 5.0,
    ratingSource: "식신 5.0",
    tags: ["국밥", "한식", "혼밥", "가성비"],
    tone: "stone",
    image: "https://img.siksinhot.com/place/1691552224250898.jpg?w=536&h=255&c=Y",
    imageSource: "식신 이미지",
    sourceUrl: "https://www.siksinhot.com/toplists/best/051513_Seoul",
    map: "https://map.naver.com/p/search/%EB%8F%88%EC%88%98%EB%B0%B1%20%EC%84%9C%EC%9A%B8%EC%97%AD",
    reasonBase: "식신 5.0, 2km 이상까지 넓혔을 때 고려할 돼지국밥 후보예요."
  },
  {
    menu: "꼬리곰탕",
    place: "은호식당",
    price: 18000,
    lat: 37.5594218,
    lng: 126.9783035,
    rating: 3.9,
    ratingSource: "서울관광/TripAdvisor 리뷰 기반",
    hiddenGem: true,
    hiddenReason: "서울관광 공식 소개와 남대문 노포 꼬리곰탕 리뷰 근거",
    tags: ["국밥", "한식", "혼밥"],
    tone: "stone",
    image: "https://korean.visitseoul.net/comm/getImage?srvcId=MEDIA&parentSn=6296&fileTy=MEDIA&fileNo=2&thumbTy=L",
    imageSource: "서울관광 공식 음식 이미지",
    sourceUrl: "https://korean.visitseoul.net/restaurants/%EC%9D%80%ED%98%B8%EC%8B%9D%EB%8B%B9-K/KOP013061",
    map: "https://map.naver.com/p/search/%EC%9D%80%ED%98%B8%EC%8B%9D%EB%8B%B9",
    reasonBase: "남대문시장 꼬리곰탕 노포로 오래된 점심 후보예요."
  },
  {
    menu: "콩국수",
    place: "진주회관",
    price: 15000,
    lat: 37.5594218,
    lng: 126.9779648,
    rating: 4.0,
    ratingSource: "TripAdvisor 4.0",
    tags: ["한식", "혼밥", "빠른식사"],
    tone: "clear",
    image: "https://korean.visitseoul.net/comm/getImage?srvcId=MEDIA&parentSn=76454&fileTy=MEDIA&fileNo=1&thumbTy=L",
    imageSource: "서울관광 공식 음식 이미지",
    sourceUrl: "https://korean.visitseoul.net/restaurants/%EC%A7%84%EC%A3%BC%ED%9A%8C%EA%B4%80-K/KOP012654",
    map: "https://map.naver.com/p/search/%EC%A7%84%EC%A3%BC%ED%9A%8C%EA%B4%80%20%EC%8B%9C%EC%B2%AD",
    reasonBase: "시청권 콩국수 대표 후보로 가볍게 먹기 좋아요."
  },
  {
    menu: "존슨탕과 소시지구이",
    place: "바다식당",
    price: 12000,
    lat: 37.5594218,
    lng: 126.976381,
    rating: 3.6,
    ratingSource: "TripAdvisor 3.6",
    tags: ["한식", "가성비", "회식"],
    tone: "red",
    image: "https://korean.visitseoul.net/comm/getImage?srvcId=MEDIA&parentSn=78067&fileTy=MEDIA&fileNo=1&thumbTy=L",
    imageSource: "서울관광 공식 음식 이미지",
    sourceUrl: "https://korean.visitseoul.net/area/%EB%B0%94%EB%8B%A4%EC%8B%9D%EB%8B%B9/KOP006096",
    map: "https://map.naver.com/p/search/%EB%B0%94%EB%8B%A4%EC%8B%9D%EB%8B%B9%20%EC%8B%9C%EC%B2%AD",
    reasonBase: "평점 완화 시 들어올 수 있는 시청권 존슨탕 후보예요."
  },
  {
    menu: "칼국수",
    place: "유림면",
    price: 10000,
    lat: 37.5594218,
    lng: 126.979659,
    rating: 4.0,
    ratingSource: "TripAdvisor 4.0",
    tags: ["한식", "분식", "빠른식사", "가성비"],
    tone: "gold",
    image: "http://m.menupan.com/restaurant/restimg/001/zzmenuimg/h1193914_z.jpg",
    imageSource: "메뉴판 이미지",
    sourceUrl: "https://m.menupan.com/restaurant/onepage.asp?acode=H119391",
    map: "https://map.naver.com/p/search/%EC%9C%A0%EB%A6%BC%EB%A9%B4",
    reasonBase: "면 메뉴가 당길 때 빠르게 고를 수 있는 후보예요."
  },
  {
    menu: "북어국",
    place: "무교동북어국집",
    price: 10000,
    lat: 37.5594218,
    lng: 126.9826015,
    rating: 4.4,
    ratingSource: "TripAdvisor 4.4",
    tags: ["국밥", "한식", "혼밥", "빠른식사", "가성비"],
    tone: "clear",
    image: "https://www.menupan.com/restaurant/restimg/002/zzmenuimg/h1209423_z.jpg",
    imageSource: "메뉴판 이미지",
    sourceUrl: "https://www.tripadvisor.com/Restaurants-g294197-Seoul.html",
    map: "https://map.naver.com/p/search/%EB%AC%B4%EA%B5%90%EB%8F%99%EB%B6%81%EC%96%B4%EA%B5%AD%EC%A7%91",
    reasonBase: "TripAdvisor 기준 서울 대표 북어국 후보예요."
  },
  {
    menu: "숯불구이",
    place: "다올숯불갈비",
    price: 19000,
    lat: 37.5594218,
    lng: 126.9814694,
    rating: 4.9,
    ratingSource: "TripAdvisor 4.9",
    tags: ["한식", "회식"],
    tone: "warm",
    image: "https://www.menupan.com/restaurant/restimg/004/zzmenuimg/h1195844_z.jpg",
    imageSource: "메뉴판 이미지",
    sourceUrl: "https://www.tripadvisor.com/RestaurantsNear-g294197-d12459260-Seoullo_7017-Seoul.html",
    map: "https://map.naver.com/p/search/%EB%8B%A4%EC%98%AC%EC%88%AF%EB%B6%88%EA%B0%88%EB%B9%84",
    reasonBase: "평점이 높은 고기 점심 후보예요."
  },
  {
    menu: "브런치 세트",
    place: "모모카페",
    price: 28000,
    lat: 37.5594218,
    lng: 126.969032,
    rating: 4.5,
    ratingSource: "TripAdvisor 4.5",
    tags: ["카페", "양식", "회식"],
    tone: "green",
    image: "https://www.menupan.com/restaurant/restimg/009/zzmenuimg/h1197597_z.jpg",
    imageSource: "메뉴판 이미지",
    sourceUrl: "https://www.tripadvisor.com/RestaurantsNear-g294197-d9579744-Seoul-Seoul.html",
    map: "https://map.naver.com/p/search/%EB%AA%A8%EB%AA%A8%EC%B9%B4%ED%8E%98%20%EC%84%9C%EC%9A%B8%EC%97%AD",
    reasonBase: "서울역 쪽에서 카페형 점심이 필요할 때 맞는 후보예요."
  },
  {
    menu: "서가앤쿡 한상",
    place: "서가앤쿡 타임스퀘어",
    price: 18000,
    lat: 37.5594218,
    lng: 126.9645048,
    rating: 4.0,
    ratingSource: "TripAdvisor 4.0",
    tags: ["양식", "회식", "가성비"],
    tone: "warm",
    image: "https://www.menupan.com/restaurant/restimg/005/zzmenuimg/c10288547_z.jpg",
    imageSource: "메뉴판 이미지",
    sourceUrl: "https://www.tripadvisor.com/RestaurantsNear-g294197-d9579744-Seoul-Seoul.html",
    map: "https://map.naver.com/p/search/%EC%84%9C%EA%B0%80%EC%95%A4%EC%BF%A1%20%EC%84%9C%EC%9A%B8%EC%97%AD",
    reasonBase: "양식이 당길 때 반경을 넓히면 고려할 수 있는 후보예요."
  }
];

const FALLBACK_HISTORY = [
  { date: "6.12 금", menu: "해담채정식", place: "해담채 시청점" },
  { date: "6.11 목", menu: "손만두", place: "가메골 손만두" },
  { date: "6.10 수", menu: "평양냉면", place: "서령" }
];

function App() {
  const [location, setLocation] = useState(COMPANY_LOCATION);
  const [locationInput, setLocationInput] = useState(COMPANY_LOCATION.address);
  const [customLocationLabel, setCustomLocationLabel] = useState("");
  const [radius, setRadius] = useState(1);
  const [priceRange, setPriceRange] = useState([PRICE_MIN, PRICE_MAX]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [pickedKey, setPickedKey] = useState("");
  const [roulettePick, setRoulettePick] = useState(null);
  const [batchCount, setBatchCount] = useState(1);
  const [stackResetTick, setStackResetTick] = useState(0);
  const [history, setHistory] = useState(loadHistory);
  const candidateAreaRef = useRef(null);

  const restaurants = useMemo(
    () =>
      RESTAURANTS.map((restaurant) => ({
        ...restaurant,
        distance: getDistanceKm(location, restaurant)
      })),
    [location]
  );

  const recommendation = useMemo(
    () =>
      buildCandidateBatches({
        restaurants,
        batchCount,
        radius,
        priceRange,
        selectedTags,
        history,
        drawSeed: CANDIDATE_SEED
      }),
    [restaurants, batchCount, radius, priceRange, selectedTags, history]
  );
  const currentBatch = recommendation.batches[recommendation.batches.length - 1] || { items: [] };

  useEffect(() => {
    setBatchCount(1);
    setStackResetTick((tick) => tick + 1);
    setPickedKey("");
    setRoulettePick(null);
  }, [location, customLocationLabel, radius, priceRange, selectedTags]);

  const handleDraw = () => {
    const currentCandidates = currentBatch.items;
    if (!currentCandidates.length) return;
    setIsDrawing(true);
    setPickedKey("");
    window.setTimeout(() => {
      const previousKey = roulettePick ? getKey(roulettePick) : "";
      let pickIndex = Math.floor(Math.random() * currentCandidates.length);
      if (currentCandidates.length > 1 && getKey(currentCandidates[pickIndex]) === previousKey) {
        pickIndex = (pickIndex + 1) % currentCandidates.length;
      }
      const picked = currentCandidates[pickIndex] || currentCandidates[0];
      setPickedKey(getKey(picked));
      setRoulettePick(picked);
      setIsDrawing(false);
    }, 1450);
  };

  const handlePick = (item) => {
    const key = getKey(item);
    const now = new Date();
    const record = {
      date: `${now.getMonth() + 1}.${String(now.getDate()).padStart(2, "0")} 오늘`,
      menu: item.menu,
      place: item.place
    };
    const nextHistory = [
      record,
      ...history.filter((entry) => entry.menu !== item.menu || entry.place !== item.place)
    ].slice(0, 7);
    setPickedKey(key);
    setHistory(nextHistory);
    localStorage.setItem("lunchpick-history-react", JSON.stringify(nextHistory));
  };

  const handleLocationPreset = (preset) => {
    setLocation(preset);
    setLocationInput(preset.address);
    setCustomLocationLabel("");
  };

  const handleLocationInput = (value) => {
    setLocationInput(value);
    setCustomLocationLabel(value.trim());
  };

  const handleMore = () => {
    if (!recommendation.canAddMore) return;
    setBatchCount((count) => Math.min(count + 1, MAX_BATCHES));
    setPickedKey("");
    setRoulettePick(null);
    window.setTimeout(() => {
      candidateAreaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  return (
    <div className="app">
      <TopNav locationLabel={customLocationLabel || location.name.replace("회사 기준 위치", "칠패로 37")} />
      <main className="decision-screen">
        <section className="decision-panel">
          <HeroTile onDraw={handleDraw} isDrawing={isDrawing} roulettePick={roulettePick} />
          <FilterTile
            location={location}
            locationInput={locationInput}
            customLocationLabel={customLocationLabel}
            onLocationPreset={handleLocationPreset}
            onLocationInput={handleLocationInput}
            radius={radius}
            setRadius={setRadius}
            priceRange={priceRange}
            setPriceRange={setPriceRange}
            selectedTags={selectedTags}
            setSelectedTags={setSelectedTags}
            resultCount={recommendation.baseCount}
          />
        </section>
        <CandidateShowcase
          areaRef={candidateAreaRef}
          batch={currentBatch}
          canAddMore={recommendation.canAddMore}
          statusMessage={recommendation.statusMessage}
          radius={radius}
          priceRange={priceRange}
          pickedKey={pickedKey}
          onPick={handlePick}
          isDrawing={isDrawing}
          onMore={handleMore}
          stackResetTick={stackResetTick}
          selectedTags={selectedTags}
        />
      </main>
      <FloatingOrderButton onDraw={handleDraw} isDrawing={isDrawing} />
    </div>
  );
}

function TopNav({ locationLabel }) {
  return (
    <>
      <nav className="global-nav" aria-label="Global">
        <span className="nav-mark" aria-hidden="true">LP</span>
        <a href="#filters">필터</a>
        <a href="#candidates">후보</a>
      </nav>
      <div className="sub-nav">
        <strong>점심픽</strong>
        <span>{locationLabel} 기준</span>
      </div>
    </>
  );
}

function HeroTile({ onDraw, isDrawing, roulettePick }) {
  return (
    <section className="hero-tile">
      <div className="tile-copy">
        <h1>점심픽</h1>
        <p className="lead">반경 · 가격 · 태그</p>
        <div className="hero-actions">
          <button className="button-primary" type="button" onClick={onDraw} disabled={isDrawing}>
            {isDrawing ? "도는 중" : "룰렛"}
          </button>
        </div>
      </div>
      <div className={`hero-plate roulette ${isDrawing ? "is-drawing" : ""}`} aria-hidden="true">
        <div className="roulette-pointer" />
        <div className="roulette-wheel">
          <span>만두</span>
          <span>냉면</span>
          <span>갈치</span>
          <span>정식</span>
          <span>족발</span>
          <span>국밥</span>
        </div>
        <div className="roulette-center">Pick</div>
      </div>
      {roulettePick && (
        <div className="hero-result" aria-live="polite">
          <div className="hero-result-photo" aria-hidden="true">
            <img
              src={roulettePick.image}
              alt=""
              loading="eager"
              referrerPolicy="no-referrer"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          </div>
          <div className="hero-result-copy">
            <span>룰렛 선택</span>
            <strong>{roulettePick.menu}</strong>
            <em>{roulettePick.place}</em>
            <div className="hero-result-specs">
              <b>{formatPrice(roulettePick.price)}</b>
              <b>{formatRadius(roulettePick.distance)}</b>
              <b>{formatRating(roulettePick)}</b>
            </div>
            <p>{buildReason(roulettePick)}</p>
            <div className="hero-result-actions">
              <a href={roulettePick.map} target="_blank" rel="noreferrer">네이버지도</a>
              <a href={roulettePick.sourceUrl} target="_blank" rel="noreferrer">출처</a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function FilterTile({
  location,
  locationInput,
  customLocationLabel,
  onLocationPreset,
  onLocationInput,
  radius,
  setRadius,
  priceRange,
  setPriceRange,
  selectedTags,
  setSelectedTags,
  resultCount
}) {
  const toggleTag = (tag) => {
    setSelectedTags((current) =>
      current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]
    );
  };

  return (
    <section className="filter-tile" id="filters">
      <div className="utility-grid">
        <LocationControl
          location={location}
          locationInput={locationInput}
          customLocationLabel={customLocationLabel}
          onLocationPreset={onLocationPreset}
          onLocationInput={onLocationInput}
        />
        <RadiusControl radius={radius} setRadius={setRadius} resultCount={resultCount} />
        <PriceRangeSlider value={priceRange} onChange={setPriceRange} />
        <div className="utility-card tag-card">
          <div className="card-label">오늘 느낌</div>
          <div className="tag-row">
            {TAGS.map((tag) => (
              <button
                className="option-pill"
                key={tag}
                type="button"
                aria-pressed={selectedTags.includes(tag)}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function LocationControl({
  location,
  locationInput,
  customLocationLabel,
  onLocationPreset,
  onLocationInput
}) {
  return (
    <div className="utility-card location-card">
      <div className="card-label">현재 위치</div>
      <input
        className="location-input"
        value={locationInput}
        onChange={(event) => onLocationInput(event.target.value)}
        placeholder="현재 위치 입력"
      />
      <div className="preset-row location-presets">
        {LOCATION_PRESETS.map((preset) => (
          <button
            className="option-pill"
            key={preset.address}
            type="button"
            aria-pressed={!customLocationLabel && location.address === preset.address}
            onClick={() => onLocationPreset(preset)}
          >
            {preset.name.replace("회사 기준 위치", "칠패로37")}
          </button>
        ))}
      </div>
      {customLocationLabel && (
        <p className="location-note">
          거리 계산은 선택된 기준 좌표({location.address}) 기준
        </p>
      )}
    </div>
  );
}

function RadiusControl({ radius, setRadius, resultCount }) {
  return (
    <div className="utility-card">
      <div className="card-label">반경</div>
      <div className="big-value">{formatRadiusWithWalk(radius)}</div>
      <p className="quiet-copy">조건 일치 후보 {resultCount}개</p>
      <label className="range-label" htmlFor="radiusRange">
        반경 드래그
      </label>
      <input
        id="radiusRange"
        className="single-range"
        type="range"
        min="0.1"
        max="3"
        step="0.1"
        value={radius}
        onInput={(event) => setRadius(Number(event.target.value))}
        onChange={(event) => setRadius(Number(event.target.value))}
      />
      <div className="radius-marks" aria-hidden="true">
        <span>0.1</span>
        <span>1</span>
        <span>2</span>
        <span>3km</span>
      </div>
    </div>
  );
}

function PriceRangeSlider({ value, onChange }) {
  const [minPrice, maxPrice] = value;
  const updateMin = (next) => {
    onChange([Math.min(next, maxPrice - 1000), maxPrice]);
  };
  const updateMax = (next) => {
    onChange([minPrice, Math.max(next, minPrice + 1000)]);
  };

  return (
    <div className="utility-card">
      <div className="card-label">가격대</div>
      <div className="big-value">
        {formatPrice(minPrice)} - {formatPrice(maxPrice)}
      </div>
      <p className="quiet-copy">양쪽 핸들로 최소/최대 가격을 잡아요.</p>
      <div className="preset-row price-presets">
        {PRICE_PRESETS.map((preset) => (
          <button
            className="option-pill"
            key={preset.label}
            type="button"
            aria-pressed={minPrice === preset.value[0] && maxPrice === preset.value[1]}
            onClick={() => onChange(preset.value)}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <div className="range-stack" aria-label="가격 범위">
        <label>
          <span>최소 가격</span>
          <input
            aria-label="최소 가격"
            type="range"
            min={PRICE_MIN}
            max={PRICE_MAX - 1000}
            step="1000"
            value={minPrice}
            onInput={(event) => updateMin(Number(event.target.value))}
            onChange={(event) => updateMin(Number(event.target.value))}
          />
        </label>
        <label>
          <span>최대 가격</span>
          <input
            aria-label="최대 가격"
            type="range"
            min={PRICE_MIN + 1000}
            max={PRICE_MAX}
            step="1000"
            value={maxPrice}
            onInput={(event) => updateMax(Number(event.target.value))}
            onChange={(event) => updateMax(Number(event.target.value))}
          />
        </label>
      </div>
    </div>
  );
}

function CandidateShowcase({
  areaRef,
  batch,
  canAddMore,
  statusMessage,
  radius,
  priceRange,
  pickedKey,
  onPick,
  isDrawing,
  onMore,
  stackResetTick,
  selectedTags
}) {
  const candidates = batch.items;
  const batchKey = candidates.map((item) => getKey(item)).join("|") || "empty";

  return (
    <section className="candidate-tile" id="candidates" ref={areaRef}>
      <div className="candidate-head">
        <div>
          <strong>후보 {candidates.length}개</strong>
          <span>{formatRadius(radius)} · {formatPrice(priceRange[0])}-{formatPrice(priceRange[1])}</span>
        </div>
        <div className="candidate-tools">
          {statusMessage && <em>{statusMessage}</em>}
          <button type="button" onClick={onMore} disabled={!canAddMore}>
            {canAddMore ? "새 후보 5개" : "더 없음"}
          </button>
        </div>
      </div>
      <div className="candidate-batches">
        <div className="candidate-batch" key={batchKey}>
          <CardSwiper
            className={isDrawing ? "is-drawing" : ""}
            items={candidates}
            getKey={getKey}
            resetSignal={stackResetTick}
            renderCard={(item) => (
              <CandidateTile
                item={item}
                picked={pickedKey === getKey(item)}
                selectedTags={selectedTags}
                onPick={() => onPick(item)}
              />
            )}
          />
        </div>
      </div>
    </section>
  );
}

function CandidateTile({ item, picked, onPick, selectedTags }) {
  const tagMatchCount = item.tags.filter((tag) => selectedTags.includes(tag)).length;

  return (
    <article className={`candidate-card tone-${item.tone} ${picked ? "is-picked" : ""}`}>
      <div className="product-plate" aria-hidden="true">
        <img
          src={item.image}
          alt=""
          loading="eager"
          referrerPolicy="no-referrer"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      </div>
      <div className="candidate-copy">
        <div className="badge-row">
          {picked && <span className="selected-badge">오늘 선택</span>}
          {item.isFallback && <span className="fallback-badge">대체 후보</span>}
          {item.relaxedFloor && <span className="relaxed-badge">완화 {item.relaxedFloor.toFixed(1)}+</span>}
          {tagMatchCount > 0 && <span className="taste-badge">오늘 느낌 {tagMatchCount}</span>}
          {item.hiddenGem && <span className="local-badge">숨은/현지인 근거</span>}
        </div>
        <h3>{item.menu}</h3>
        <p className="place">{item.place}</p>
        <div className="spec-row">
          <span>{formatPrice(item.price)}</span>
          <span>{formatRadius(item.distance)}</span>
          <span>{formatRating(item)}</span>
        </div>
        <ul className="tag-list" aria-label="태그">
          {item.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <p className="reason">{buildReason(item)}</p>
        <p className="source-line">
          {item.ratingSource}
          {item.hiddenGem ? ` · ${item.hiddenReason}` : ""}
          {" · "}
          <a href={item.sourceUrl} target="_blank" rel="noreferrer">
            출처
          </a>
          {" · "}
          <a href={item.map} target="_blank" rel="noreferrer">
            네이버지도
          </a>
        </p>
        <div className="card-actions">
          <a href={item.map} target="_blank" rel="noreferrer">
            지도 보기
          </a>
          <button type="button" onClick={onPick}>
            {picked ? "결정 완료" : "오늘은 이거"}
          </button>
        </div>
      </div>
    </article>
  );
}

function HistoryTile({ history }) {
  return (
    <section className="tile history-tile" id="history">
      <div className="section-heading">
        <p className="eyebrow">Recently picked</p>
        <h2>최근 고른 메뉴.</h2>
      </div>
      <div className="history-list">
        {history.slice(0, 7).map((item, index) => (
          <article className="history-item" key={`${item.date}-${item.menu}-${index}`}>
            <span>{item.date}</span>
            <strong>{item.menu}</strong>
            <p>{item.place}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function ConsiderationsTile() {
  const items = [
    {
      title: "영업시간과 브레이크타임",
      body: "평점이 좋아도 점심 브레이크가 있으면 실패해요. 지도 보기에서 영업 중 여부를 마지막에 확인하세요."
    },
    {
      title: "대기와 회전율",
      body: "혼자 판단하는 앱이면 맛보다 '지금 바로 먹을 수 있는지'가 점심 만족도를 크게 좌우해요."
    },
    {
      title: "혼밥 난이도",
      body: "룸/코스/대형 매장 후보는 혼밥에는 과할 수 있어요. 카드의 가격과 메뉴 성격을 같이 보세요."
    },
    {
      title: "사진 최신성",
      body: "플랫폼 이미지는 대표성은 있지만 최신 메뉴와 다를 수 있어요. 실제 방문 전 메뉴 사진을 한 번 더 확인하는 게 좋아요."
    }
  ];

  return (
    <section className="tile consider-tile" id="consider">
      <div className="section-heading">
        <p className="eyebrow">Before you go</p>
        <h2>가기 전에 볼 것.</h2>
      </div>
      <div className="consider-grid">
        {items.map((item) => (
          <article className="consider-card" key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function buildCandidateBatches({
  restaurants,
  batchCount,
  radius,
  priceRange,
  selectedTags,
  history,
  drawSeed
}) {
  const batches = [];
  const shownKeys = new Set();

  for (let index = 0; index < batchCount; index += 1) {
    const batch = buildCandidateBatch({
      restaurants,
      radius,
      priceRange,
      selectedTags,
      history,
      drawSeed: drawSeed + index * 31,
      shownKeys
    });
    if (!batch.items.length) break;
    batch.items.forEach((item) => shownKeys.add(getKey(item)));
    batches.push(batch);
  }

  const nextBatch = buildCandidateBatch({
    restaurants,
    radius,
    priceRange,
    selectedTags,
    history,
    drawSeed: drawSeed + batchCount * 31,
    shownKeys
  });

  const baseCount = getBasePool(restaurants, radius, priceRange).length;
  const canAddMore = batchCount < MAX_BATCHES && nextBatch.items.length > 0;
  const reachedLimit = batchCount >= MAX_BATCHES;
  const statusMessage = reachedLimit
    ? "조건을 넓혀보세요"
    : !canAddMore && batches.length
      ? ""
      : "";

  return {
    batches,
    baseCount,
    canAddMore,
    statusMessage
  };
}

function buildCandidateBatch({
  restaurants,
  radius,
  priceRange,
  selectedTags,
  history,
  drawSeed,
  shownKeys
}) {
  const [minPrice, maxPrice] = priceRange;
  const basePool = restaurants.filter((item) => {
    return item.distance <= radius && item.price >= minPrice && item.price <= maxPrice;
  });
  const selected = [];

  RATING_STEPS.forEach((floor, floorIndex) => {
    if (selected.length >= BATCH_SIZE) return;

    const floorItems = basePool
      .filter((item) => !shownKeys.has(getKey(item)))
      .filter((item) => !selected.some((picked) => getKey(picked) === getKey(item)))
      .filter((item) => isEligibleAtFloor(item, floor))
      .map((item) => ({
        ...item,
        relaxedFloor:
          floorIndex > 0 && typeof item.rating === "number" && item.rating < 4 && !item.hiddenGem
            ? floor
            : null
      }));

    selected.push(
      ...rankCandidates(floorItems, history, selectedTags, drawSeed + floorIndex * 13).slice(
        0,
        BATCH_SIZE - selected.length
      )
    );
  });

  return { items: selected };
}

function FloatingOrderButton({ onDraw, isDrawing }) {
  return (
    <button
      className="frap-button"
      type="button"
      onClick={onDraw}
      aria-label="점심 룰렛 다시 돌리기"
      disabled={isDrawing}
    >
      ↻
    </button>
  );
}

function getBasePool(restaurants, radius, priceRange) {
  const [minPrice, maxPrice] = priceRange;
  return restaurants.filter(
    (item) => item.distance <= radius && item.price >= minPrice && item.price <= maxPrice
  );
}

function rankCandidates(items, history, selectedTags, seed) {
  const recentNames = new Set(history.slice(0, 3).flatMap((item) => [item.menu, item.place]));
  return items
    .map((item, index) => {
      const tagMatches = item.tags.filter((tag) => selectedTags.includes(tag)).length;
      const normalizedRating = typeof item.rating === "number" ? item.rating : 3.8;
      let score = seededNoise(seed, index) * 0.05;
      score += tagMatches * 12;
      if (selectedTags.length && tagMatches === 0) score -= 3.5;
      score += item.hiddenGem ? 1.2 : 0;
      score += normalizedRating * 0.32;
      score += (3 - Math.min(item.distance, 3)) * 0.14;
      if (typeof item.rating !== "number" && tagMatches > 0) score += 2.2;
      if (recentNames.has(item.menu) || recentNames.has(item.place)) score -= 1.2;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}

function buildReason(item) {
  return `${item.reasonBase} 현재 기준 ${formatRadius(item.distance)} 거리예요.`;
}

function isEligibleAtFloor(item, floor) {
  return item.hiddenGem || (typeof item.rating === "number" && item.rating >= floor);
}

function getDistanceKm(origin, point) {
  const earthRadius = 6371;
  const dLat = toRad(point.lat - origin.lat);
  const dLng = toRad(point.lng - origin.lng);
  const lat1 = toRad(origin.lat);
  const lat2 = toRad(point.lat);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function toRad(value) {
  return (value * Math.PI) / 180;
}

function seededNoise(seed, index) {
  const x = Math.sin(seed * 999 + index * 77.7) * 10000;
  return x - Math.floor(x);
}

function loadHistory() {
  try {
    const stored = JSON.parse(localStorage.getItem("lunchpick-history-react"));
    return Array.isArray(stored) && stored.length ? stored : FALLBACK_HISTORY;
  } catch {
    return FALLBACK_HISTORY;
  }
}

function getKey(item) {
  return `${item.menu}-${item.place}`;
}

function formatPrice(price) {
  return `${price.toLocaleString("ko-KR")}원`;
}

function formatRating(item) {
  if (typeof item.rating === "number") return `평점 ${item.rating.toFixed(1)}`;
  return "평점 대체선정";
}

function formatRadius(radius) {
  return `${Number(radius).toFixed(radius % 1 === 0 ? 0 : 1)}km`;
}

function formatRadiusWithWalk(radius) {
  return `${formatRadius(radius)} (도보 ${Math.max(1, Math.round(Number(radius) * 20))}분)`;
}

export default App;
