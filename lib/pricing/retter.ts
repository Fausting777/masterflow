export type Service = 'shut' | 'aluminium' | 'locked' | 'car' | 'manual';
export type Zone = 'southwest' | 'brandenburg' | 'berlin';
export type Period = 'day' | 'night' | 'holidayDay' | 'holidayNight';
export type VehicleYear = '' | 'older' | 'newer';
export type LockGrade = '' | '0' | 'A' | 'B' | 'C' | 'D';

type Parts = { base: number; travel: number; surcharge: number; cylinder: number };
export type Quote = Parts & { total: number; isMinimum: boolean };

export function estimate(service: Service, zone: Zone, period: Period, year: VehicleYear, grade: LockGrade, replacement: boolean): Quote | null {
  const extra = { southwest: 0, brandenburg: 15, berlin: 30 }[zone];
  const surcharge = { day: 0, night: 60, holidayDay: 50, holidayNight: 110 }[period];
  if (service === 'manual' || (service === 'car' && !year)) return null;
  const base = {
    shut: 85,
    aluminium: 100,
    locked: 95 + (grade ? 20 * (['0', 'A', 'B', 'C', 'D'].indexOf(grade) + 1) : 0),
    car: year === 'newer' ? 190 : 140,
  }[service];
  const travel = extra + (service === 'locked' ? 35 : 0);
  const cylinder = service === 'locked' && replacement ? 45 : 0;
  return { base, travel, surcharge, cylinder, total: base + travel + surcharge + cylinder, isMinimum: service === 'locked' || service === 'car' };
}

export function parseAgreedPrice(raw: string): number | null {
  if (!/^\d{1,6}(?:[.,]\d{1,2})?$/.test(raw.trim())) return null;
  const amount = Number(raw.trim().replace(',', '.'));
  return amount > 0 ? amount : null;
}
