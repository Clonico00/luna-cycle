/**
 * @module SymptomLogger
 *
 * Short daily log: how you feel (pick one) and whether anything hurts.
 *
 * It only edits the moods and symptoms it shows. Everything else already
 * saved for the day (flow, energy, notes and any other mood or symptom) is
 * passed through untouched, so simplifying the screen never erases data.
 */

'use client';

import { useState } from 'react';
import { Mood, Symptom, FlowIntensity, EnergyLevel } from '@/types';

export interface SymptomLoggerProps {
  onSave: (data: {
    flow: FlowIntensity;
    moods: Mood[];
    symptoms: Symptom[];
    energy: EnergyLevel;
    notes: string;
  }) => void;
  initialData?: {
    flow?: FlowIntensity;
    moods?: Mood[];
    symptoms?: Symptom[];
    energy?: EnergyLevel;
    notes?: string;
  };
}

export const MOOD_OPTIONS: { value: Mood; label: string }[] = [
  { value: 'happy', label: 'Bien' },
  { value: 'calm', label: 'Tranquila' },
  { value: 'sensitive', label: 'Sensible' },
  { value: 'tired', label: 'Cansada' },
  { value: 'sad', label: 'Mal' },
];

export const SYMPTOM_OPTIONS: { value: Symptom; label: string }[] = [
  { value: 'cramps', label: 'Cólicos' },
  { value: 'headache', label: 'Cabeza' },
  { value: 'back-pain', label: 'Espalda' },
];

const SHOWN_MOODS = new Set<Mood>(MOOD_OPTIONS.map((o) => o.value));
const SHOWN_SYMPTOMS = new Set<Symptom>(SYMPTOM_OPTIONS.map((o) => o.value));

function Row({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className="w-full h-12 flex items-center justify-between border-t border-luna-line text-base text-luna-text"
    >
      {label}
      <span
        aria-hidden="true"
        className={`w-3.5 h-3.5 rounded-full border ${
          selected ? 'bg-phase-ovulation border-phase-ovulation' : 'border-luna-text-muted'
        }`}
      />
    </button>
  );
}

export default function SymptomLogger({ onSave, initialData }: SymptomLoggerProps) {
  const [mood, setMood] = useState<Mood | null>(
    () => initialData?.moods?.find((m) => SHOWN_MOODS.has(m)) ?? null,
  );
  const [pains, setPains] = useState<Symptom[]>(
    () => initialData?.symptoms?.filter((s) => SHOWN_SYMPTOMS.has(s)) ?? [],
  );
  const [saved, setSaved] = useState(false);

  const togglePain = (symptom: Symptom) =>
    setPains((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom],
    );

  const handleSave = () => {
    onSave({
      flow: initialData?.flow ?? 'none',
      moods: [
        ...(initialData?.moods ?? []).filter((m) => !SHOWN_MOODS.has(m)),
        ...(mood ? [mood] : []),
      ],
      symptoms: [...(initialData?.symptoms ?? []).filter((s) => !SHOWN_SYMPTOMS.has(s)), ...pains],
      energy: initialData?.energy ?? 3,
      notes: initialData?.notes ?? '',
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      <section aria-labelledby="mood-title">
        <h2 id="mood-title" className="font-serif font-light text-[32px] leading-tight mb-5">
          ¿Cómo te sientes?
        </h2>
        <div className="flex flex-col">
          {MOOD_OPTIONS.map((o) => (
            <Row
              key={o.value}
              label={o.label}
              selected={mood === o.value}
              onClick={() => setMood(mood === o.value ? null : o.value)}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="pain-title" className="mt-7">
        <h2
          id="pain-title"
          className="text-xs font-medium uppercase tracking-[0.14em] text-luna-text-muted mb-2"
        >
          Dolor
        </h2>
        <div className="flex flex-col">
          {SYMPTOM_OPTIONS.map((o) => (
            <Row
              key={o.value}
              label={o.label}
              selected={pains.includes(o.value)}
              onClick={() => togglePain(o.value)}
            />
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={handleSave}
        className="mt-8 w-full h-[54px] rounded-lg bg-luna-primary text-luna-on-primary text-[15px] font-medium"
      >
        {saved ? 'Guardado' : 'Guardar'}
      </button>
      <p role="status" className="sr-only">
        {saved ? 'Registro guardado' : ''}
      </p>
    </div>
  );
}
