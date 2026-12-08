'use client';

import { useState } from 'react';
import { estimate, parseAgreedPrice, type LockGrade, type Period, type Service, type VehicleYear, type Zone } from '@/lib/pricing/retter';

type Line = { title: string; description: string; price: string };
const germanTitles: Record<Service, string> = {
  shut: 'Öffnung einer zugefallenen Tür',
  aluminium: 'Öffnung einer zugefallenen Aluminiumtür',
  locked: 'Öffnung einer abgeschlossenen Tür',
  car: 'Fahrzeugöffnung',
  manual: '',
};
const carMakes = ['Audi', 'BMW', 'Citroën', 'Dacia', 'Fiat', 'Ford', 'Honda', 'Hyundai', 'Jeep', 'Kia', 'Land Rover', 'Mazda', 'Mercedes-Benz', 'MINI', 'Mitsubishi', 'Nissan', 'Opel', 'Peugeot', 'Renault', 'SEAT', 'Škoda', 'Smart', 'Suzuki', 'Toyota', 'Volkswagen', 'Volvo'];
const control = 'mt-1 block w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900';

export default function OrderPriceCalculator({ locale, onApply, defaultOpen = false }: { locale: string; onApply: (line: Line) => void; defaultOpen?: boolean }) {
  const de = locale === 'de';
  const [service, setService] = useState<Service>('shut');
  const [zone, setZone] = useState<Zone>('southwest');
  const [period, setPeriod] = useState<Period>('day');
  const [year, setYear] = useState<VehicleYear>('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [grade, setGrade] = useState<LockGrade>('');
  const [replacement, setReplacement] = useState(false);
  const [agreed, setAgreed] = useState('');
  const [manualTitle, setManualTitle] = useState('');
  const [applied, setApplied] = useState(false);
  const quote = estimate(service, zone, period, year, grade, replacement);
  const agreedAmount = parseAgreedPrice(agreed);
  const amount = agreedAmount ?? (!agreed.trim() && quote && !quote.isMinimum ? quote.total : null);
  const selectedTitle = service === 'manual' ? manualTitle.trim() : germanTitles[service];
  const canApply = selectedTitle.length > 0 && amount !== null;
  const fmt = (n: number) => new Intl.NumberFormat(de ? 'de-DE' : 'ru-RU', { style: 'currency', currency: 'EUR' }).format(n);
  const update = () => { setAgreed(''); setApplied(false); };

  return (
    <details open={defaultOpen || undefined} id="price-calculator" className="scroll-mt-24 rounded-xl border border-blue-200 bg-blue-50/60 p-4 dark:border-blue-900 dark:bg-blue-950/25">
      <summary className="cursor-pointer font-semibold text-blue-900 dark:text-blue-200">{de ? 'RETTER-Preisrechner' : 'Калькулятор RETTER'}</summary>
      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <label className="sm:col-span-2">{de ? 'Leistung' : 'Услуга'}
          <select className={control} value={service} onChange={(e) => { setService(e.target.value as Service); update(); }}>
            <option value="shut">{de ? 'Tür zugefallen' : 'Дверь захлопнулась'}</option>
            <option value="aluminium">{de ? 'Aluminiumtür zugefallen' : 'Алюминиевая дверь захлопнулась'}</option>
            <option value="locked">{de ? 'Tür abgeschlossen' : 'Дверь заперта на ключ'}</option>
            <option value="car">{de ? 'Fahrzeugöffnung' : 'Открытие автомобиля'}</option>
            <option value="manual">{de ? 'Andere Leistung / Preis manuell' : 'Другая услуга / цена вручную'}</option>
          </select>
        </label>
        {service === 'manual' ? (
          <label className="sm:col-span-2">{de ? 'Leistung für die Rechnung' : 'Название услуги для счёта'}
            <input className={control} maxLength={120} value={manualTitle} onChange={(e) => { setManualTitle(e.target.value); setApplied(false); }} />
          </label>
        ) : <>
          <label>{de ? 'Einsatzgebiet' : 'Зона выезда'}
            <select className={control} value={zone} onChange={(e) => { setZone(e.target.value as Zone); update(); }}>
              <option value="southwest">{de ? 'Berlin-Südwest' : 'Юго-запад Берлина'}</option>
              <option value="brandenburg">Teltow / Kleinmachnow / Stahnsdorf</option>
              <option value="berlin">{de ? 'Übriges Berlin' : 'Остальной Берлин'}</option>
            </select>
          </label>
          <label>{de ? 'Einsatzzeit' : 'Время выезда'}
            <select className={control} value={period} onChange={(e) => { setPeriod(e.target.value as Period); update(); }}>
              <option value="day">{de ? 'Mo–Sa, 08–20 Uhr' : 'Пн–сб, 08:00–20:00'}</option>
              <option value="night">{de ? 'Mo–Sa, 20–08 Uhr' : 'Пн–сб, 20:00–08:00'}</option>
              <option value="holidayDay">{de ? 'Sonn-/Feiertag, 08–20 Uhr' : 'Воскресенье/праздник, 08:00–20:00'}</option>
              <option value="holidayNight">{de ? 'Sonn-/Feiertag, 20–08 Uhr' : 'Воскресенье/праздник, 20:00–08:00'}</option>
            </select>
          </label>
        </>}
        {service === 'locked' && <>
          <label>{de ? 'Schlossklasse' : 'Класс замка'}
            <select className={control} value={grade} onChange={(e) => { setGrade(e.target.value as LockGrade); update(); }}>
              <option value="">{de ? 'Nicht angegeben (Grundpreis)' : 'Не указан (базовый тариф)'}</option>
              {['0', 'A', 'B', 'C', 'D'].map((g) => <option key={g}>{g}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2 self-end pb-2">
            <input type="checkbox" checked={replacement} onChange={(e) => { setReplacement(e.target.checked); update(); }} />
            {de ? 'Standardzylinder mit 3 Schlüsseln (+45 €)' : 'Стандартный цилиндр с 3 ключами (+45 €)'}
          </label>
        </>}
        {service === 'car' && <>
          <label>{de ? 'Baujahr' : 'Год выпуска'}
            <select className={control} value={year} onChange={(e) => { setYear(e.target.value as VehicleYear); update(); }}>
              <option value="">{de ? 'Unbekannt / nicht gewählt' : 'Неизвестен / не выбран'}</option>
              <option value="older">{de ? 'Bis einschließlich 2012' : 'До 2012 включительно'}</option>
              <option value="newer">{de ? 'Ab 2013' : 'С 2013 года'}</option>
            </select>
          </label>
          <label>{de ? 'Marke (optional)' : 'Марка (необязательно)'}
            <select className={control} value={make} onChange={(e) => { setMake(e.target.value); setApplied(false); }}>
              <option value="">{de ? 'Nicht angegeben' : 'Не указана'}</option>
              {carMakes.map((brand) => <option key={brand}>{brand}</option>)}
              <option value="other">{de ? 'Andere' : 'Другая'}</option>
            </select>
          </label>
          <label className="sm:col-span-2">{de ? 'Modell (optional)' : 'Модель (необязательно)'}
            <input className={control} maxLength={60} value={model} onChange={(e) => { setModel(e.target.value); setApplied(false); }} />
          </label>
        </>}
        {quote && <div aria-live="polite" className="sm:col-span-2 rounded-lg bg-white p-3 dark:bg-neutral-900">
          <strong>{quote.isMinimum ? (de ? 'Richtpreis ab ' : 'Ориентир от ') : (de ? 'Tarif ' : 'Тариф ')}{fmt(quote.total)}</strong>
          <p className="mt-1 text-xs text-neutral-500">
            {de ? 'Leistung' : 'Работа'}: {fmt(quote.base)}
            {quote.travel > 0 && ` · ${service === 'locked' ? (de ? 'Anfahrt' : 'Выезд') : (de ? 'Anfahrt zusätzlich' : 'Доплата за выезд')}: ${fmt(quote.travel)}`}
            {quote.surcharge > 0 && ` · ${de ? 'Zeit-Zuschlag' : 'Доплата за время'}: ${fmt(quote.surcharge)}`}
            {quote.cylinder > 0 && ` · ${de ? 'Zylinder' : 'Цилиндр'}: ${fmt(quote.cylinder)}`}
          </p>
        </div>}
        <label className="sm:col-span-2">{de ? 'Vereinbarter Endpreis (€)' : 'Согласованная итоговая цена (€)'}
          <input className={control} inputMode="decimal" maxLength={9} value={agreed} onChange={(e) => { setAgreed(e.target.value); setApplied(false); }} placeholder={quote && !quote.isMinimum ? String(quote.total) : '0,00'} />
        </label>
        <p className="text-xs text-neutral-600 sm:col-span-2 dark:text-neutral-300">
          {de ? 'Bei Ab-Preisen den vereinbarten Betrag eingeben. Die Rechnung erstellen Sie anschließend im gespeicherten Auftrag.' : 'Для цен «от» укажи согласованную сумму. Счёт можно выписать после сохранения заказа.'}
        </p>
        <button type="button" disabled={!canApply || applied} className="min-h-11 rounded-lg bg-blue-700 px-4 font-semibold text-white disabled:opacity-50 sm:col-span-2"
          onClick={() => {
            if (!canApply || amount === null) return;
            const carDetails = [make && make !== 'other' ? make : '', model.trim(), year === 'older' ? 'Baujahr bis 2012' : year === 'newer' ? 'Baujahr ab 2013' : ''].filter(Boolean).join(' · ');
            const lockDetails = [grade ? `Klasse ${grade}` : '', replacement ? 'Inkl. Standardzylinder mit 3 Schlüsseln' : ''].filter(Boolean).join(' · ');
            onApply({ title: selectedTitle, price: amount.toFixed(2), description: service === 'car' ? carDetails : service === 'locked' ? lockDetails : '' });
            setApplied(true);
          }}>
          {de ? 'Als Position übernehmen' : 'Добавить позицию в заказ'}
        </button>
        {applied && <p role="status" className="text-xs text-green-700 dark:text-green-400 sm:col-span-2">{de ? 'Position übernommen. Kunden und Betrag vor dem Speichern prüfen.' : 'Позиция добавлена. Перед сохранением проверь клиента и сумму.'}</p>}
      </div>
    </details>
  );
}
