/**
 * @module CycleBar
 *
 * One thin bar per day of the cycle: period days in clay, days already lived
 * in sage, today taller and dark, the rest in hairline grey.
 */

export interface CycleBarProps {
  cycleLength: number;
  periodLength: number;
  currentDay: number;
}

export default function CycleBar({ cycleLength, periodLength, currentDay }: CycleBarProps) {
  return (
    <div>
      <div
        className="flex items-end gap-[3px] h-9"
        role="img"
        aria-label={`Día ${currentDay} de ${cycleLength} del ciclo`}
      >
        {Array.from({ length: cycleLength }, (_, i) => {
          const day = i + 1;
          const isToday = day === currentDay;
          const color = isToday
            ? 'bg-luna-text'
            : day <= periodLength
              ? 'bg-phase-menstrual'
              : day < currentDay
                ? 'bg-phase-ovulation'
                : 'bg-luna-line';
          return (
            <span
              key={day}
              className={`flex-1 rounded-[2px] ${color} ${isToday ? 'h-9' : 'h-6'}`}
            />
          );
        })}
      </div>
      <div className="flex justify-between mt-2 text-xs text-luna-text-muted" aria-hidden="true">
        <span>Periodo</span>
        <span>Hoy</span>
        <span>Próximo</span>
      </div>
    </div>
  );
}
