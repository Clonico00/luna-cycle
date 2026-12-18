'use client';

import Link from 'next/link';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Luna Cycle error:', error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
      <h2 className="text-xl font-bold text-luna-text mb-2">Algo salió mal</h2>
      <p className="text-sm text-luna-text-muted mb-6 max-w-xs">
        Ha ocurrido un error inesperado. Puedes intentar de nuevo o volver al inicio.
      </p>
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-luna-primary text-luna-on-primary"
        >
          Intentar de nuevo
        </button>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-lg text-sm text-luna-text-muted border border-luna-border"
        >
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}
