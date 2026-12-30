export const vehicle = {
  name: 'Toyota Camry Hybrid',
  model: '2.5 Hybrid',
  year: 2014,
  fuel: 'เบนซิน',
  kmPerLitre: 12.2,
  bahtPerLitre: 35,
};

export type Vehicle = typeof vehicle;
export const fuelCost = (distance: number, car: Pick<Vehicle, 'kmPerLitre' | 'bahtPerLitre'> = vehicle) => distance / car.kmPerLitre * car.bahtPerLitre;

function validRate(value: string) {
  return /^\d+(\.\d{1,2})?$/.test(value) && Number(value) > 0 && Number(value) <= 999;
}

export function parseVehicle(fields: Record<keyof Vehicle, string>): Vehicle | undefined {
  const name = fields.name.trim();
  const model = fields.model.trim();
  const fuel = fields.fuel.trim();
  const year = Number(fields.year);
  const kmPerLitre = Number(fields.kmPerLitre);
  const bahtPerLitre = Number(fields.bahtPerLitre);
  if (!name || !model || !fuel || !/^\d{4}$/.test(fields.year) || year < 1886) return;
  if (!validRate(fields.kmPerLitre) || !validRate(fields.bahtPerLitre)) return;
  return { name, model, fuel, year, kmPerLitre, bahtPerLitre };
}
