'use client';

import { useEffect, useMemo, useState } from 'react';
import { format, subDays } from 'date-fns';
import { useUser } from '@/context/UserContext';
import { useDayLog } from '@/hooks/useDayLog';
import { MOOD_OPTIONS, SYMPTOM_OPTIONS } from '@/components/SymptomLogger';
import { PHASES, DEFAULT_CYCLE_LENGTH, DEMO_LAST_PERIOD } from '@/lib/constants';
import { energyByPhase, topMoods, topSymptoms } from '@/lib/trends';
import { DayLog } from '@/types';

const RANGE_DAYS = 90;
const MIN_LOGS = 3;

function BarRow({
  label,
  value,
  max,
  color,
  suffix,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
  suffix: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-28 shrink-0 text-xs text-luna-text-muted truncate">{label}</span>
      <div
        className="flex-1 h-2 rounded-full bg-luna-fill overflow-hidden"
        role="img"
        aria-label={`${label}: ${suffix}`}
      >
        <div
          className="h-full rounded-full"
          style={{ width: `${Math.max(4, (value / max) * 100)}%`, backgroundColor: color }}
        />
      </div>
      <span className="w-12 shrink-0 text-right text-xs text-luna-text-dim">{suffix}</span>
    </div>
  );
}

export default function TrendCharts() {
  const { user } = useUser();
  const { fetchLogsForRange } = useDayLog(user?.id);
  const [logs, setLogs] = useState<DayLog[] | null>(null);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    const end = new Date();
    fetchLogsForRange(format(subDays(end, RANGE_DAYS), 'yyyy-MM-dd'), format(end, 'yyyy-MM-dd'))
      .then((result) => {
        if (!cancelled) setLogs(result);
      })
      .catch(() => {
        if (!cancelled) setLogs([]);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id, fetchLogsForRange]);

  const lastPeriodStart = user?.lastPeriodStart ?? DEMO_LAST_PERIOD;
  const cycleLength = user?.averageCycleLength ?? DEFAULT_CYCLE_LENGTH;

  const stats = useMemo(() => {
    if (!logs) return null;
    return {
      phases: energyByPhase(logs, lastPeriodStart, cycleLength),
      symptoms: topSymptoms(logs),
      moods: topMoods(logs),
    };
  }, [logs, lastPeriodStart, cycleLength]);

  if (!user || !logs || !stats) return null;

  if (logs.length < MIN_LOGS) {
    return (
      <section className="glass rounded-3xl p-5" aria-labelledby="trends-title">
        <h3 id="trends-title" className="text-sm font-semibold text-luna-text">
          📈 Tus tendencias
        </h3>
        <p className="text-sm text-luna-text-muted mt-2">
          Registra al menos {MIN_LOGS} días y aquí verás cómo cambian tu energía, tus síntomas y tu
          ánimo a lo largo del ciclo.
        </p>
      </section>
    );
  }

  const symptomLabel = (v: string) => SYMPTOM_OPTIONS.find((o) => o.value === v);
  const moodLabel = (v: string) => MOOD_OPTIONS.find((o) => o.value === v);

  return (
    <section className="glass rounded-3xl p-5 space-y-6" aria-labelledby="trends-title">
      <div>
        <h3 id="trends-title" className="text-sm font-semibold text-luna-text">
          📈 Tus tendencias
        </h3>
        <p className="text-xs text-luna-text-dim mt-1">
          Últimos {RANGE_DAYS} días · {logs.length} registros
        </p>
      </div>

      <div className="space-y-2.5">
        <h4 className="text-xs font-medium text-luna-text-muted">Energía media por fase (1–5)</h4>
        {stats.phases.map((p) =>
          p.average === null ? (
            <div key={p.phase} className="flex items-center gap-3">
              <span className="w-28 shrink-0 text-xs text-luna-text-muted">
                {PHASES[p.phase].emoji} {PHASES[p.phase].name.replace('Luna ', '')}
              </span>
              <span className="text-xs text-luna-text-dim">Sin datos</span>
            </div>
          ) : (
            <BarRow
              key={p.phase}
              label={`${PHASES[p.phase].emoji} ${PHASES[p.phase].name.replace('Luna ', '')}`}
              value={p.average}
              max={5}
              color={PHASES[p.phase].color}
              suffix={p.average.toFixed(1)}
            />
          ),
        )}
      </div>

      {stats.symptoms.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-xs font-medium text-luna-text-muted">Síntomas más frecuentes</h4>
          {stats.symptoms.map((s) => (
            <BarRow
              key={s.value}
              label={`${symptomLabel(s.value)?.icon ?? ''} ${symptomLabel(s.value)?.label ?? s.value}`}
              value={s.count}
              max={stats.symptoms[0].count}
              color="#9b6bb4"
              suffix={`${s.count} d`}
            />
          ))}
        </div>
      )}

      {stats.moods.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-xs font-medium text-luna-text-muted">Estados de ánimo</h4>
          {stats.moods.map((m) => (
            <BarRow
              key={m.value}
              label={`${moodLabel(m.value)?.icon ?? ''} ${moodLabel(m.value)?.label ?? m.value}`}
              value={m.count}
              max={stats.moods[0].count}
              color="#6ba8e8"
              suffix={`${m.count} d`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
