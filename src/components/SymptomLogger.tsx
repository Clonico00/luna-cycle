/**
 * @module SymptomLogger
 *
 * Multi-section form for daily symptom & mood logging.
 *
 * Sections:
 * 1. **Flow** — single-select intensity chips.
 * 2. **Mood** — multi-select emoji grid.
 * 3. **Symptoms** — multi-select chip list.
 * 4. **Energy** — 1–5 bar selector.
 * 5. **Notes** — free-text textarea.
 *
 * State is local; the parent provides `onSave` and optional `initialData`.
 */

'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

const FLOW_OPTIONS: { value: FlowIntensity; label: string; icon: string }[] = [
  { value: 'none', label: 'Nada', icon: '○' },
  { value: 'spotting', label: 'Manchado', icon: '◔' },
  { value: 'light', label: 'Ligero', icon: '◑' },
  { value: 'medium', label: 'Medio', icon: '◕' },
  { value: 'heavy', label: 'Abundante', icon: '●' },
];

const MOOD_OPTIONS: { value: Mood; label: string; icon: string }[] = [
  { value: 'happy', label: 'Feliz', icon: '😊' },
  { value: 'calm', label: 'Tranquila', icon: '😌' },
  { value: 'energetic', label: 'Energética', icon: '⚡' },
  { value: 'sensitive', label: 'Sensible', icon: '🥺' },
  { value: 'anxious', label: 'Ansiosa', icon: '😰' },
  { value: 'sad', label: 'Triste', icon: '😢' },
  { value: 'irritable', label: 'Irritable', icon: '😤' },
  { value: 'tired', label: 'Cansada', icon: '😴' },
];

const SYMPTOM_OPTIONS: { value: Symptom; label: string; icon: string }[] = [
  { value: 'cramps', label: 'Cólicos', icon: '🔥' },
  { value: 'headache', label: 'Dolor de cabeza', icon: '🤕' },
  { value: 'bloating', label: 'Hinchazón', icon: '🎈' },
  { value: 'breast-tenderness', label: 'Sensibilidad', icon: '💗' },
  { value: 'back-pain', label: 'Dolor lumbar', icon: '🦴' },
  { value: 'nausea', label: 'Náuseas', icon: '🤢' },
  { value: 'acne', label: 'Acné', icon: '✨' },
  { value: 'cravings', label: 'Antojos', icon: '🍫' },
  { value: 'insomnia', label: 'Insomnio', icon: '🌙' },
  { value: 'hot-flashes', label: 'Sofocos', icon: '🌡️' },
  { value: 'dizziness', label: 'Mareos', icon: '💫' },
  { value: 'mood-swings', label: 'Cambios de humor', icon: '🎭' },
];

export default function SymptomLogger({ onSave, initialData }: SymptomLoggerProps) {
  const [flow, setFlow] = useState<FlowIntensity>(initialData?.flow ?? 'none');
  const [moods, setMoods] = useState<Mood[]>(initialData?.moods ?? []);
  const [symptoms, setSymptoms] = useState<Symptom[]>(initialData?.symptoms ?? []);
  const [energy, setEnergy] = useState<EnergyLevel>(initialData?.energy ?? 3);
  const [notes, setNotes] = useState(initialData?.notes ?? '');
  const [saved, setSaved] = useState(false);

  // Sync state when initialData changes (e.g. after async fetch completes)
  useEffect(() => {
    if (initialData) {
      setFlow(initialData.flow ?? 'none');
      setMoods(initialData.moods ?? []);
      setSymptoms(initialData.symptoms ?? []);
      setEnergy(initialData.energy ?? 3);
      setNotes(initialData.notes ?? '');
    }
  }, [initialData]);

  const toggleMood = (mood: Mood) => {
    setMoods((prev) => (prev.includes(mood) ? prev.filter((m) => m !== mood) : [...prev, mood]));
  };

  const toggleSymptom = (symptom: Symptom) => {
    setSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom],
    );
  };

  const handleSave = () => {
    onSave({ flow, moods, symptoms, energy, notes });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Flow */}
      <section>
        <h3 className="text-sm font-semibold text-luna-text-muted uppercase tracking-wider mb-3">
          Flujo
        </h3>
        <div className="flex gap-2">
          {FLOW_OPTIONS.map((option) => (
            <motion.button
              key={option.value}
              onClick={() => setFlow(option.value)}
              className={`flex-1 flex flex-col items-center gap-1.5 py-3 px-2 rounded-2xl transition-all duration-200 ${
                flow === option.value
                  ? 'bg-phase-menstrual/20 border border-phase-menstrual/40'
                  : 'bg-luna-surface/50 border border-transparent hover:bg-luna-surface-light/50'
              }`}
              whileTap={{ scale: 0.95 }}
            >
              <span className={`text-lg ${flow === option.value ? 'text-phase-menstrual-light' : 'text-luna-text-dim'}`}>
                {option.icon}
              </span>
              <span className="text-[10px] text-luna-text-muted">{option.label}</span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Mood */}
      <section>
        <h3 className="text-sm font-semibold text-luna-text-muted uppercase tracking-wider mb-3">
          Estado de ánimo
        </h3>
        <div className="grid grid-cols-4 gap-2">
          {MOOD_OPTIONS.map((option) => {
            const isSelected = moods.includes(option.value);
            return (
              <motion.button
                key={option.value}
                onClick={() => toggleMood(option.value)}
                className={`flex flex-col items-center gap-1 py-3 px-2 rounded-2xl transition-all duration-200 ${
                  isSelected
                    ? 'bg-phase-follicular/20 border border-phase-follicular/40'
                    : 'bg-luna-surface/50 border border-transparent hover:bg-luna-surface-light/50'
                }`}
                whileTap={{ scale: 0.9 }}
              >
                <span className="text-2xl">{option.icon}</span>
                <span className="text-[10px] text-luna-text-muted">{option.label}</span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Symptoms */}
      <section>
        <h3 className="text-sm font-semibold text-luna-text-muted uppercase tracking-wider mb-3">
          Síntomas
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {SYMPTOM_OPTIONS.map((option) => {
            const isSelected = symptoms.includes(option.value);
            return (
              <motion.button
                key={option.value}
                onClick={() => toggleSymptom(option.value)}
                className={`flex items-center gap-2 py-2.5 px-3 rounded-2xl transition-all duration-200 text-left ${
                  isSelected
                    ? 'bg-phase-luteal/20 border border-phase-luteal/40'
                    : 'bg-luna-surface/50 border border-transparent hover:bg-luna-surface-light/50'
                }`}
                whileTap={{ scale: 0.95 }}
              >
                <span className="text-base">{option.icon}</span>
                <span className="text-[11px] text-luna-text-muted leading-tight">{option.label}</span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Energy */}
      <section>
        <h3 className="text-sm font-semibold text-luna-text-muted uppercase tracking-wider mb-3">
          Energía
        </h3>
        <div className="flex items-center gap-3">
          <span className="text-xs text-luna-text-dim">🔋</span>
          <div className="flex-1 flex gap-2">
            {([1, 2, 3, 4, 5] as EnergyLevel[]).map((level) => (
              <motion.button
                key={level}
                onClick={() => setEnergy(level)}
                className={`flex-1 h-10 rounded-xl transition-all duration-300 ${
                  level <= energy
                    ? 'bg-linear-to-t from-phase-ovulation-dark to-phase-ovulation'
                    : 'bg-luna-surface/50'
                }`}
                whileTap={{ scale: 0.9 }}
                style={{
                  opacity: level <= energy ? 0.4 + (level / 5) * 0.6 : 0.3,
                }}
              />
            ))}
          </div>
          <span className="text-xs text-luna-text-dim">⚡</span>
        </div>
      </section>

      {/* Notes */}
      <section>
        <h3 className="text-sm font-semibold text-luna-text-muted uppercase tracking-wider mb-3">
          Notas
        </h3>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="¿Cómo te sientes hoy? ✨"
          className="w-full bg-luna-surface/50 border border-luna-border rounded-2xl px-4 py-3 text-sm text-luna-text placeholder:text-luna-text-dim resize-none focus:outline-none focus:border-phase-luteal/50 transition-colors"
          rows={3}
        />
      </section>

      {/* Save button */}
      <motion.button
        onClick={handleSave}
        className="w-full py-4 rounded-2xl font-semibold text-sm transition-all duration-300 bg-linear-to-r from-phase-luteal to-phase-follicular text-white shadow-lg shadow-phase-luteal/20"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <AnimatePresence mode="wait">
          {saved ? (
            <motion.span
              key="saved"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              ✨ Guardado
            </motion.span>
          ) : (
            <motion.span
              key="save"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              Guardar registro
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
