import type { AlbumPhoto } from '../types/album';

export const SAMPLE_PHOTOS: AlbumPhoto[] = [
  {
    id: 'sample-1',
    imageUrl: '/src/assets/images/sample_coastal_morning_1795739452841.jpg',
    title: '새벽빛이 머무는 동해의 바위 해변',
    description:
      '해가 떠오르기 직전, 짙은 안개가 바다와 하늘의 경계를 지우던 시간. 잔잔한 파도 소리만이 검은 현무암 사이를 채우고 있었습니다.',
    fitMode: 'cover',
    fileName: 'coastal-morning.jpg',
    createdAt: 1700000001000,
  },
  {
    id: 'sample-2',
    imageUrl: '/src/assets/images/sample_sunlit_atelier_1795739453395.jpg',
    title: '오후 네 시의 작업실 창가',
    description:
      '길게 드리워진 창틀 그림자가 원목 테이블 위를 천천히 건너갑니다. 펼쳐 둔 노트와 흙빛 도자기 화병에 머문 고요한 오후의 기록.',
    fitMode: 'cover',
    fileName: 'sunlit-atelier.jpg',
    createdAt: 1700000002000,
  },
  {
    id: 'sample-3',
    imageUrl: '/src/assets/images/sample_forest_path_1795739453819.jpg',
    title: '비 갠 뒤 대나무 숲 돌계단',
    description:
      '새벽비가 지나간 자리마다 짙은 이끼 향기가 올라오던 숲길. 젖은 돌계단 위로 맑은 아침 안개가 조용히 내려앉았습니다.',
    fitMode: 'cover',
    fileName: 'forest-path.jpg',
    createdAt: 1700000003000,
  },
  {
    id: 'sample-4',
    imageUrl: '/src/assets/images/sample_mountain_ridge_1795739453769.jpg',
    title: '운해 너머 겹쳐진 능선들',
    description:
      '계곡을 따라 피어오른 안개 위로 여러 겹의 산줄기가 수묵화처럼 번져 나갑니다. 하루가 저물어 가는 가장 평온한 순간.',
    fitMode: 'cover',
    fileName: 'mountain-ridge.jpg',
    createdAt: 1700000004000,
  },
];
