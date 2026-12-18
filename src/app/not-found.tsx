import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
      <h2 className="font-serif font-light text-3xl text-luna-text mb-2">Página no encontrada</h2>
      <p className="text-sm text-luna-text-muted mb-6 max-w-xs">
        Esta página no existe. Vuelve al inicio.
      </p>
      <Link
        href="/"
        className="px-6 py-3 rounded-lg text-sm font-semibold bg-luna-primary text-luna-on-primary"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
