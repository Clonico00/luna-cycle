import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
      <span className="text-6xl mb-4">🌑</span>
      <h2 className="text-xl font-bold text-luna-text mb-2">Página no encontrada</h2>
      <p className="text-sm text-luna-text-muted mb-6 max-w-xs">
        Esta fase lunar no existe. Vuelve al ciclo principal.
      </p>
      <Link
        href="/"
        className="px-6 py-3 rounded-2xl text-sm font-semibold bg-linear-to-r from-phase-luteal to-phase-follicular text-white"
      >
        Volver al inicio 🌙
      </Link>
    </div>
  );
}
