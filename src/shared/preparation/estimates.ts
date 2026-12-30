import { fuelCost, type Vehicle } from '../settings/vehicle';
import type { DrivingPreparation } from './fixtures';

type Route = DrivingPreparation['route'];
export type PreparationBuffer = { preparation: number; parking: number };
export type DeparturePlan = PreparationBuffer & {
  target: number;
  mode: 'arrival' | 'departure';
  checked: string[];
};
export type DepartureTimeEstimate = { departure: number; arrival: number; driving: number };

export const checklist = [
  'ตรวจสอบน้ำมันเชื้อเพลิง', 'ตรวจสภาพรถ (ยาง / เบรก / ไฟ)',
  'เตรียมเส้นทางสำรอง', 'เตรียมของจำเป็น', 'ตรวจสอบสภาพอากาศ',
];

export const initialPlan: DeparturePlan = {
  target: Date.parse('2026-12-29T09:00:00+07:00'), mode: 'arrival',
  preparation: 5, parking: 0, checked: [],
};

export function departureTime(plan: DeparturePlan, driving: number): DepartureTimeEstimate {
  const duration = (driving + plan.preparation + plan.parking) * 60000;
  const departure = plan.mode === 'arrival' ? plan.target - duration : plan.target;
  return { departure, arrival: departure + duration, driving };
}

// Thailand uses UTC+7 year round. Use UTC getters after shifting the instant.
export function bangkok(instant: number) {
  const date = new Date(instant + 7 * 3600000);
  const pad = (n: number) => String(n).padStart(2, '0');
  const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  return {
    date: [date.getUTCDate(), months[date.getUTCMonth()], date.getUTCFullYear() + 543].join(' '),
    time: pad(date.getUTCHours()) + ':' + pad(date.getUTCMinutes()),
  };
}

export type CostBreakdown = { fuel: number; toll: number; parking: number; other: number };
export type TripCostEstimate = CostBreakdown & { distance: number; litres: number; total: number };
export type CostInputs = { efficiency: string; price: string; toll: string; parking: string; other: string };

export function estimateCost(route: Route, inputs: CostInputs, roundTrip: boolean): TripCostEstimate | undefined {
  if (Object.values(inputs).some(value => !/^\d{1,7}(\.\d{1,2})?$/.test(value))) return;
  const kmPerLitre = Number(inputs.efficiency);
  const bahtPerLitre = Number(inputs.price);
  if (!kmPerLitre || !bahtPerLitre) return;
  const trips = roundTrip ? 2 : 1;
  const distance = route.distance * trips;
  const litres = distance / kmPerLitre;
  const fuel = fuelCost(distance, { kmPerLitre, bahtPerLitre });
  const toll = Number(inputs.toll) * trips;
  const parking = Number(inputs.parking);
  const other = Number(inputs.other);
  return { distance, litres, fuel, toll, parking, other, total: fuel + toll + parking + other };
}

export function costInputs(car: Vehicle, route: Route): CostInputs {
  return {
    efficiency: String(car.kmPerLitre), price: String(car.bahtPerLitre),
    toll: String(route.toll), parking: '0', other: '0',
  };
}
