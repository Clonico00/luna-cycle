import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import {
  PARTNER_TIPS,
  buildSharedView,
  isPlausibleToken,
  type SharedCycleRow,
  type SharedView,
} from '@/lib/share';
import { APP_NAME } from '@/lib/brand';

// Always fresh, never indexed, never leak the link through the Referer header.
export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: `Compartido contigo — ${APP_NAME}`,
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

async function loadView(token: string): Promise<SharedView | null> {
  if (!isPlausibleToken(token)) return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return null;

  const supabase = createClient(url, anon, { auth: { persistSession: false } });
  const { data, error } = await supabase.rpc('get_shared_cycle', { p_token: token });
  if (error || !Array.isArray(data) || data.length === 0) return null;
  return buildSharedView(data[0] as SharedCycleRow);
}

export default async function SharedPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const view = await loadView(token);

  if (!view) {
    return (
      <div className="max-w-md mx-auto px-5 py-16 text-center">
        <div className="text-5xl mb-4" aria-hidden="true">
          🌙
        </div>
        <h1 className="text-xl font-bold text-luna-text">Este enlace ya no está activo</h1>
        <p className="text-sm text-luna-text-muted mt-2">
          Puede que se haya desactivado o que todavía no haya datos. Pide un enlace nuevo a quien te
          lo compartió.
        </p>
      </div>
    );
  }

  const { phase, firstName, cycleDay, daysUntilNextPeriod } = view;
  const guide = PARTNER_TIPS[phase.phase];

  return (
    <div className="max-w-md mx-auto px-5 pt-10 pb-12">
      <p className="text-xs uppercase tracking-wider text-luna-text-dim text-center">
        {APP_NAME} · compartido contigo
      </p>
      <h1 className="text-2xl font-bold text-luna-text text-center mt-2">
        Hoy, {firstName} está en {phase.name}
      </h1>

      <div
        className="rounded-3xl p-6 mt-6 text-white"
        style={{
          background: `linear-gradient(135deg, ${phase.gradientFrom}, ${phase.gradientTo})`,
        }}
      >
        <div className="flex items-center gap-3">
          <span className="text-5xl" aria-hidden="true">
            {phase.emoji}
          </span>
          <div>
            <p className="text-lg font-bold">{phase.name}</p>
            <p className="text-sm text-white/75">
              {phase.season} · día {cycleDay} del ciclo
            </p>
          </div>
        </div>
        <p className="text-sm text-white/85 mt-4 leading-relaxed">{guide.feeling}</p>
        <p className="text-xs text-white/70 mt-4">
          {daysUntilNextPeriod === 0
            ? 'Se espera que el periodo llegue hoy.'
            : `Próximo periodo previsto en ${daysUntilNextPeriod} ${
                daysUntilNextPeriod === 1 ? 'día' : 'días'
              }.`}
        </p>
      </div>

      <section className="glass rounded-3xl p-5 mt-5">
        <h2 className="text-sm font-semibold text-luna-text">Cómo acompañar a {firstName}</h2>
        <ul className="mt-3 space-y-2">
          {guide.tips.map((tip) => (
            <li key={tip} className="flex gap-2 text-sm text-luna-text-muted">
              <span aria-hidden="true" className="text-phase-ovulation">
                ✦
              </span>
              {tip}
            </li>
          ))}
        </ul>
      </section>

      <p className="text-xs text-luna-text-dim text-center mt-6 leading-relaxed">
        Es una estimación basada en la duración habitual del ciclo, no un dato médico. Solo ves la
        fase: ni síntomas, ni notas, ni registros.
      </p>
    </div>
  );
}
