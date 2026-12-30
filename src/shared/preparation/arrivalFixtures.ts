import type { places } from '../planning/state';
import type { VisualLearningAsset } from './fixtures';

export type DestinationEntrance = { name: string; landmark: string };
export type ParkingEntrance = {
  direction: string;
  steps: { title: string; note: string; asset: VisualLearningAsset }[];
};
export type ParkingLocation = {
  zone: string;
  name: string;
  floors: string;
  type: string;
  walkingMeters: number;
  hours: string;
  fee: string;
  restriction: string;
  entrance: ParkingEntrance;
};
export type DestinationPreview = {
  name: string;
  address: string;
  image: VisualLearningAsset;
  entrances: DestinationEntrance[];
  notes: string[];
  parking: ParkingLocation[];
};

const zones = [
  ['P1', 'อาคารหลัก', 'B1–B3', 'อาคารใต้ดิน', 80, 'ขวา'],
  ['P2', 'โซนพลาซ่า', 'B1–B2', 'อาคารใต้ดิน', 150, 'ซ้าย'],
  ['P3', 'โซนศูนย์อาหาร', 'B2', 'อาคารใต้ดิน', 220, 'ซ้าย'],
] as const;

export function destinationPreview(place: typeof places[number]): DestinationPreview {
  return {
    name: place[0],
    address: place[1],
    image: 'building',
    entrances: [
      { name: 'ทางเข้าหลัก', landmark: 'ประตูกระจกข้างต้นไม้' },
      { name: 'ทางเข้าด้านข้าง', landmark: 'ป้าย P ข้างทางลาด' },
    ],
    notes: ['ดูป้ายทางเข้าและจุดรับส่งก่อนถึง', 'ตรวจสอบป้ายจริงและข้อจำกัดรถก่อนจอด'],
    parking: zones.map(([zone, name, floors, type, walkingMeters, direction]) => ({
      zone, name, floors, type, walkingMeters,
      hours: '06:00–22:00',
      fee: '2 ชม.แรก ฟรี · ต่อไป ฿30/ชม.',
      restriction: 'รถสูงไม่เกิน 2 ม.',
      entrance: {
        direction,
        steps: [
          { title: 'เตรียมชิด' + direction, note: 'สังเกตป้าย P ก่อนถึงทางเข้า', asset: 'bridge' },
          { title: 'เลี้ยว' + direction + 'เข้าที่จอด', note: 'จุดสังเกตคือไม้กั้นสีแดง', asset: 'gate' },
          { title: 'ตามป้าย ' + zone, note: name + ' ชั้น ' + floors, asset: 'garage' },
          { title: 'จอดรถและขึ้นลิฟต์', note: 'จำชั้นและหมายเลขเสา', asset: 'lift' },
        ],
      },
    })),
  };
}
